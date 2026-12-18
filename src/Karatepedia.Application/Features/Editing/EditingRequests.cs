using System.Linq.Expressions;
using FluentValidation;
using Karatepedia.Application.Abstractions;
using Karatepedia.Application.Common;
using Karatepedia.Domain.Common;
using Karatepedia.Domain.Editorial;
using Karatepedia.Domain.Katas;
using Karatepedia.Domain.Masters;
using Karatepedia.Domain.Sources;
using Karatepedia.Domain.Styles;
using Karatepedia.Domain.Techniques;
using Mediator;

namespace Karatepedia.Application.Features.Editing;

internal static class TermMapping
{
    public static JapaneseTermDto ToForm(this JapaneseTerm term) => new(term.Kanji, term.Romaji, term.Translation);

    public static JapaneseTerm ToTerm(this JapaneseTermDto dto) => new(dto.Kanji, dto.Romaji, dto.Translation);
}

internal sealed class TermValidator : AbstractValidator<JapaneseTermDto>
{
    public TermValidator()
    {
        RuleFor(t => t.Romaji).NotEmpty().WithMessage("Informe o nome em romaji.").MaximumLength(120);
        RuleFor(t => t.Kanji).MaximumLength(60);
        RuleFor(t => t.Translation).MaximumLength(200);
    }
}

/// <summary>Regras comuns aos formulários de edição.</summary>
internal static class EditRules
{
    public static void Common<T>(
        AbstractValidator<T> validator,
        Expression<Func<T, string>> slug,
        Expression<Func<T, JapaneseTermDto>> name,
        Expression<Func<T, IEnumerable<CitationInput>>> citations,
        Expression<Func<T, string>> summary)
    {
        validator.RuleFor(slug).NotEmpty().MaximumLength(80);
        validator.RuleFor(name).NotNull().SetValidator(new TermValidator());
        validator.RuleFor(citations).NotEmpty().WithMessage("Cite pelo menos uma fonte.");
        validator.RuleForEach(citations).ChildRules(c =>
        {
            c.RuleFor(x => x.SourceId).NotEmpty().WithMessage("Escolha a fonte de cada citação.");
            c.RuleFor(x => x.Locator).MaximumLength(120);
        });
        validator.RuleFor(summary).NotEmpty().WithMessage("Descreva o que mudou: isso vai para o histórico e para o revisor.").MaximumLength(1000);
    }
}

/// <summary>Base dos handlers de edição: exige um usuário da equipe e abre a sessão.</summary>
internal abstract class EditCommandBase(IContentEditor editor, ICurrentUser currentUser, IContentCache cache, TimeProvider clock)
{
    protected async Task<Result> RunAsync(Func<IContentEditSession, EditContext, Task<Result>> work, CancellationToken cancellationToken)
    {
        var user = await currentUser.GetAsync(cancellationToken);
        if (user is null)
        {
            return Result.Failure(EditingErrors.NotSignedIn);
        }

        await using var session = await editor.OpenAsync(cancellationToken);
        return await work(session, new EditContext(user, cache, clock));
    }
}

// ================= Kata =================

public sealed record GetKataForEditQuery(string Slug) : IQuery<Result<KataEditDto>>, IRequireRole
{
    public IReadOnlyList<string> RequiredRoles => Roles.Staff;
}

internal sealed class GetKataForEditHandler(IContentEditor editor) : IQueryHandler<GetKataForEditQuery, Result<KataEditDto>>
{
    public async ValueTask<Result<KataEditDto>> Handle(GetKataForEditQuery query, CancellationToken cancellationToken)
    {
        await using var session = await editor.OpenAsync(cancellationToken);
        var kata = await session.FindKataAsync(Slug.From(query.Slug), cancellationToken);
        if (kata is null)
        {
            return EditingErrors.NotFound("Kata", query.Slug);
        }

        var techniques = await session.TechniquesAsync(cancellationToken);
        var slugById = techniques.ToDictionary(t => t.Id, t => t.Slug.Value);
        var options = techniques
            .OrderBy(t => t.Category).ThenBy(t => t.Name.Romaji, StringComparer.CurrentCulture)
            .Select(t => new TechniqueOptionDto(t.Slug.Value, $"{t.Name.Romaji} {t.Name.Kanji}".Trim(), t.Category == TechniqueCategory.Dachi))
            .ToList();
        var movements = kata.Movements
            .Select(m => new MovementInput(
                slugById.GetValueOrDefault(m.TechniqueId, string.Empty),
                slugById.GetValueOrDefault(m.StanceId, string.Empty),
                m.Side, m.Level, m.Facing, m.X, m.Y, m.IsKiai, m.Notes))
            .ToList();

        return new KataEditDto(
            kata.Slug.Value, await session.StyleNameAsync(kata.StyleId, cancellationToken), kata.Name.ToForm(), kata.Description,
            kata.EmbusenShape, kata.MovementCount, kata.ReviewStatus, movements, EditFlow.Citations(kata), options,
            await EditFlow.SourceOptionsAsync(session, cancellationToken),
            kata.Video is { } video ? new KataVideoInput(video.WatchUrl, video.Channel, video.Caption, video.IsVertical) : null);
    }
}

public sealed record SaveKataCommand(
    string Slug,
    JapaneseTermDto Name,
    string Description,
    string? EmbusenShape,
    int MovementCount,
    IReadOnlyList<MovementInput> Movements,
    IReadOnlyList<CitationInput> Citations,
    string ChangeSummary,
    KataVideoInput? Video = null) : ICommand<Result>, IRequireRole
{
    public IReadOnlyList<string> RequiredRoles => Roles.Staff;
}

internal sealed class SaveKataValidator : AbstractValidator<SaveKataCommand>
{
    public SaveKataValidator()
    {
        EditRules.Common(this, c => c.Slug, c => c.Name, c => c.Citations, c => c.ChangeSummary);
        RuleFor(c => c.Description).NotEmpty().WithMessage("Escreva a descrição da kata.").MaximumLength(2000);
        RuleFor(c => c.EmbusenShape).MaximumLength(40);
        RuleFor(c => c.MovementCount).InclusiveBetween(0, 200);
        When(c => c.Video is not null && !string.IsNullOrWhiteSpace(c.Video.Url), () =>
        {
            RuleFor(c => c.Video!.Url).MaximumLength(300);
            RuleFor(c => c.Video!.Channel).NotEmpty().WithMessage("Informe o canal que publicou o vídeo.").MaximumLength(120);
            RuleFor(c => c.Video!.Caption).NotEmpty().WithMessage("Descreva o que o vídeo mostra.").MaximumLength(300);
        });
        RuleFor(c => c.Movements).Must((c, m) => m.Count == 0 || m.Count == c.MovementCount)
            .WithMessage("O número de movimentos precisa bater com o passo a passo.");
        RuleForEach(c => c.Movements).ChildRules(m =>
        {
            m.RuleFor(x => x.Technique).NotEmpty().WithMessage("Escolha a técnica de cada movimento.");
            m.RuleFor(x => x.Stance).NotEmpty().WithMessage("Escolha a base de cada movimento.");
            m.RuleFor(x => x.Facing).IsInEnum();
            m.RuleFor(x => x.Side).IsInEnum();
            m.RuleFor(x => x.Level).IsInEnum();
            m.RuleFor(x => x.X).InclusiveBetween(-20, 20);
            m.RuleFor(x => x.Y).InclusiveBetween(-20, 20);
            m.RuleFor(x => x.Notes).MaximumLength(500);
        });
    }
}

internal sealed class SaveKataHandler(IContentEditor editor, ICurrentUser currentUser, IContentCache cache, TimeProvider clock)
    : EditCommandBase(editor, currentUser, cache, clock), ICommandHandler<SaveKataCommand, Result>
{
    public async ValueTask<Result> Handle(SaveKataCommand command, CancellationToken cancellationToken) =>
        await RunAsync(async (session, context) =>
        {
            var kata = await session.FindKataAsync(Slug.From(command.Slug), cancellationToken);
            if (kata is null)
            {
                return Result.Failure(EditingErrors.NotFound("Kata", command.Slug));
            }

            var movements = await BuildMovementsAsync(session, command.Movements, cancellationToken);
            if (movements.IsFailure)
            {
                return Result.Failure(movements.Error);
            }

            var edited = kata.Edit(command.Name.ToTerm(), command.Description, command.EmbusenShape, command.MovementCount);
            if (edited.IsFailure)
            {
                return edited;
            }

            var video = EditFlow.ApplyVideo(kata, command.Video);
            if (video.IsFailure)
            {
                return video;
            }

            if (movements.Value.Count == 0)
            {
                kata.ClearMovements();
            }
            else
            {
                var defined = kata.DefineMovements(movements.Value);
                if (defined.IsFailure)
                {
                    return defined;
                }
            }

            return await EditFlow.FinishAsync(session, context, ContentType.Kata, kata, kata.Name.Romaji, command.Citations, command.ChangeSummary, cancellationToken);
        }, cancellationToken);

    private static async Task<Result<IReadOnlyCollection<KataMovement>>> BuildMovementsAsync(
        IContentEditSession session, IReadOnlyList<MovementInput> inputs, CancellationToken cancellationToken)
    {
        var techniques = (await session.TechniquesAsync(cancellationToken)).ToDictionary(t => t.Slug.Value);
        var movements = new List<KataMovement>(inputs.Count);
        for (var i = 0; i < inputs.Count; i++)
        {
            var input = inputs[i];
            var number = i + 1;
            if (!techniques.TryGetValue(input.Technique, out var technique))
            {
                return Result.Failure<IReadOnlyCollection<KataMovement>>(EditingErrors.UnknownTechnique(number, input.Technique));
            }

            if (!techniques.TryGetValue(input.Stance, out var stance))
            {
                return Result.Failure<IReadOnlyCollection<KataMovement>>(EditingErrors.UnknownTechnique(number, input.Stance));
            }

            if (stance.Category != TechniqueCategory.Dachi)
            {
                return Result.Failure<IReadOnlyCollection<KataMovement>>(EditingErrors.NotAStance(number, input.Stance));
            }

            movements.Add(new KataMovement(
                number, technique.Id, stance.Id, input.Side, input.Level, input.Facing,
                Math.Round(input.X, 2), Math.Round(input.Y, 2), input.IsKiai,
                string.IsNullOrWhiteSpace(input.Notes) ? null : input.Notes.Trim()));
        }

        return Result.Success<IReadOnlyCollection<KataMovement>>(movements);
    }
}

// ================= Técnica =================

public sealed record GetTechniqueForEditQuery(string Slug) : IQuery<Result<TechniqueEditDto>>, IRequireRole
{
    public IReadOnlyList<string> RequiredRoles => Roles.Staff;
}

internal sealed class GetTechniqueForEditHandler(IContentEditor editor) : IQueryHandler<GetTechniqueForEditQuery, Result<TechniqueEditDto>>
{
    public async ValueTask<Result<TechniqueEditDto>> Handle(GetTechniqueForEditQuery query, CancellationToken cancellationToken)
    {
        await using var session = await editor.OpenAsync(cancellationToken);
        var t = await session.FindTechniqueAsync(Slug.From(query.Slug), cancellationToken);
        if (t is null)
        {
            return EditingErrors.NotFound("Técnica", query.Slug);
        }

        return new TechniqueEditDto(
            t.Slug.Value, t.Name.ToForm(), t.Category, t.Summary, t.ExecutionSteps, t.CommonErrors, t.ContactSurface, t.StyleNote,
            t.ReviewStatus, EditFlow.Citations(t), await EditFlow.SourceOptionsAsync(session, cancellationToken), PictureDto.From(t.Picture));
    }
}

public sealed record SaveTechniqueCommand(
    string Slug,
    JapaneseTermDto Name,
    TechniqueCategory Category,
    string Summary,
    IReadOnlyList<string> ExecutionSteps,
    IReadOnlyList<string> CommonErrors,
    string? ContactSurface,
    string? StyleNote,
    IReadOnlyList<CitationInput> Citations,
    string ChangeSummary,
    PictureDto? Picture = null) : ICommand<Result>, IRequireRole
{
    public IReadOnlyList<string> RequiredRoles => Roles.Staff;
}

internal sealed class SaveTechniqueValidator : AbstractValidator<SaveTechniqueCommand>
{
    public SaveTechniqueValidator()
    {
        EditRules.Common(this, c => c.Slug, c => c.Name, c => c.Citations, c => c.ChangeSummary);
        RuleFor(c => c.Category).IsInEnum();
        RuleFor(c => c.Summary).NotEmpty().WithMessage("Escreva o resumo da técnica.").MaximumLength(2000);
        RuleForEach(c => c.ExecutionSteps).MaximumLength(500);
        RuleForEach(c => c.CommonErrors).MaximumLength(500);
        RuleFor(c => c.ContactSurface).MaximumLength(120);
        RuleFor(c => c.StyleNote).MaximumLength(1000);
    }
}

internal sealed class SaveTechniqueHandler(IContentEditor editor, ICurrentUser currentUser, IContentCache cache, TimeProvider clock)
    : EditCommandBase(editor, currentUser, cache, clock), ICommandHandler<SaveTechniqueCommand, Result>
{
    public async ValueTask<Result> Handle(SaveTechniqueCommand command, CancellationToken cancellationToken) =>
        await RunAsync(async (session, context) =>
        {
            var technique = await session.FindTechniqueAsync(Slug.From(command.Slug), cancellationToken);
            if (technique is null)
            {
                return Result.Failure(EditingErrors.NotFound("Técnica", command.Slug));
            }

            var edited = technique.Edit(command.Name.ToTerm(), command.Category, command.Summary,
                command.ExecutionSteps, command.CommonErrors, command.ContactSurface, command.StyleNote);
            edited = edited.IsFailure ? edited : EditFlow.ApplyPicture(technique, command.Picture);
            return edited.IsFailure
                ? edited
                : await EditFlow.FinishAsync(session, context, ContentType.Technique, technique, technique.Name.Romaji, command.Citations, command.ChangeSummary, cancellationToken);
        }, cancellationToken);
}

// ================= Mestre =================

public sealed record GetMasterForEditQuery(string Slug) : IQuery<Result<MasterEditDto>>, IRequireRole
{
    public IReadOnlyList<string> RequiredRoles => Roles.Staff;
}

internal sealed class GetMasterForEditHandler(IContentEditor editor) : IQueryHandler<GetMasterForEditQuery, Result<MasterEditDto>>
{
    public async ValueTask<Result<MasterEditDto>> Handle(GetMasterForEditQuery query, CancellationToken cancellationToken)
    {
        await using var session = await editor.OpenAsync(cancellationToken);
        var m = await session.FindMasterAsync(Slug.From(query.Slug), cancellationToken);
        if (m is null)
        {
            return EditingErrors.NotFound("Mestre", query.Slug);
        }

        return new MasterEditDto(
            m.Slug.Value, m.Name.ToForm(), m.Era, m.Order, m.BirthYear, m.DeathYear, m.Birthplace, m.Role, m.Summary, m.DateNote,
            m.Teachers, m.Highlights, m.ReviewStatus, EditFlow.Citations(m), await EditFlow.SourceOptionsAsync(session, cancellationToken),
            PictureDto.From(m.Picture));
    }
}

public sealed record SaveMasterCommand(
    string Slug,
    JapaneseTermDto Name,
    MasterEra Era,
    int Order,
    int? BirthYear,
    int? DeathYear,
    string Birthplace,
    string Role,
    string Summary,
    string? DateNote,
    IReadOnlyList<string> Teachers,
    IReadOnlyList<string> Highlights,
    IReadOnlyList<CitationInput> Citations,
    string ChangeSummary,
    PictureDto? Picture = null) : ICommand<Result>, IRequireRole
{
    public IReadOnlyList<string> RequiredRoles => Roles.Staff;
}

internal sealed class SaveMasterValidator : AbstractValidator<SaveMasterCommand>
{
    public SaveMasterValidator()
    {
        EditRules.Common(this, c => c.Slug, c => c.Name, c => c.Citations, c => c.ChangeSummary);
        RuleFor(c => c.Era).IsInEnum();
        RuleFor(c => c.Order).InclusiveBetween(0, 1000);
        RuleFor(c => c.BirthYear).InclusiveBetween(1000, 2100).When(c => c.BirthYear is not null);
        RuleFor(c => c.DeathYear).InclusiveBetween(1000, 2100).When(c => c.DeathYear is not null);
        RuleFor(c => c.Birthplace).MaximumLength(200);
        RuleFor(c => c.Role).NotEmpty().WithMessage("Informe o papel do mestre.").MaximumLength(200);
        RuleFor(c => c.Summary).NotEmpty().WithMessage("Escreva o resumo do mestre.").MaximumLength(3000);
        RuleFor(c => c.DateNote).MaximumLength(500);
        RuleForEach(c => c.Teachers).MaximumLength(120);
        RuleForEach(c => c.Highlights).MaximumLength(500);
    }
}

internal sealed class SaveMasterHandler(IContentEditor editor, ICurrentUser currentUser, IContentCache cache, TimeProvider clock)
    : EditCommandBase(editor, currentUser, cache, clock), ICommandHandler<SaveMasterCommand, Result>
{
    public async ValueTask<Result> Handle(SaveMasterCommand command, CancellationToken cancellationToken) =>
        await RunAsync(async (session, context) =>
        {
            var master = await session.FindMasterAsync(Slug.From(command.Slug), cancellationToken);
            if (master is null)
            {
                return Result.Failure(EditingErrors.NotFound("Mestre", command.Slug));
            }

            var edited = master.Edit(command.Name.ToTerm(), command.Era, command.Order, command.BirthYear, command.DeathYear,
                command.Birthplace, command.Role, command.Summary, command.DateNote, command.Teachers, command.Highlights);
            edited = edited.IsFailure ? edited : EditFlow.ApplyPicture(master, command.Picture);
            return edited.IsFailure
                ? edited
                : await EditFlow.FinishAsync(session, context, ContentType.Master, master, master.Name.Romaji, command.Citations, command.ChangeSummary, cancellationToken);
        }, cancellationToken);
}

// ================= Estilo =================

public sealed record GetStyleForEditQuery(string Slug) : IQuery<Result<StyleEditDto>>, IRequireRole
{
    public IReadOnlyList<string> RequiredRoles => Roles.Staff;
}

internal sealed class GetStyleForEditHandler(IContentEditor editor) : IQueryHandler<GetStyleForEditQuery, Result<StyleEditDto>>
{
    public async ValueTask<Result<StyleEditDto>> Handle(GetStyleForEditQuery query, CancellationToken cancellationToken)
    {
        await using var session = await editor.OpenAsync(cancellationToken);
        var s = await session.FindStyleAsync(Slug.From(query.Slug), cancellationToken);
        if (s is null)
        {
            return EditingErrors.NotFound("Estilo", query.Slug);
        }

        var masters = (await session.MastersAsync(cancellationToken))
            .OrderBy(m => m.Name.Romaji, StringComparer.CurrentCulture)
            .Select(m => new PersonOptionDto(m.Slug.Value, m.Name.Romaji))
            .ToList();

        return new StyleEditDto(
            s.Slug.Value, s.Name.ToForm(), s.Founder, s.Description, s.Order, s.Lineage, s.Origin, s.FounderSlug, s.KataNote,
            s.Traits, s.ReviewStatus, EditFlow.Citations(s), await EditFlow.SourceOptionsAsync(session, cancellationToken), masters);
    }
}

public sealed record SaveStyleCommand(
    string Slug,
    JapaneseTermDto Name,
    string Founder,
    string Description,
    int Order,
    StyleLineage? Lineage,
    string? Origin,
    string? FounderSlug,
    string? KataNote,
    IReadOnlyList<string> Traits,
    IReadOnlyList<CitationInput> Citations,
    string ChangeSummary) : ICommand<Result>, IRequireRole
{
    public IReadOnlyList<string> RequiredRoles => Roles.Staff;
}

internal sealed class SaveStyleValidator : AbstractValidator<SaveStyleCommand>
{
    public SaveStyleValidator()
    {
        EditRules.Common(this, c => c.Slug, c => c.Name, c => c.Citations, c => c.ChangeSummary);
        RuleFor(c => c.Founder).NotEmpty().WithMessage("Informe o fundador.").MaximumLength(200);
        RuleFor(c => c.Description).NotEmpty().WithMessage("Escreva a descrição do estilo.").MaximumLength(3000);
        RuleFor(c => c.Order).InclusiveBetween(0, 1000);
        RuleFor(c => c.Lineage).IsInEnum().When(c => c.Lineage is not null);
        RuleFor(c => c.Origin).MaximumLength(200);
        RuleFor(c => c.FounderSlug).MaximumLength(80);
        RuleFor(c => c.KataNote).MaximumLength(500);
        RuleForEach(c => c.Traits).MaximumLength(500);
    }
}

internal sealed class SaveStyleHandler(IContentEditor editor, ICurrentUser currentUser, IContentCache cache, TimeProvider clock)
    : EditCommandBase(editor, currentUser, cache, clock), ICommandHandler<SaveStyleCommand, Result>
{
    public async ValueTask<Result> Handle(SaveStyleCommand command, CancellationToken cancellationToken) =>
        await RunAsync(async (session, context) =>
        {
            var style = await session.FindStyleAsync(Slug.From(command.Slug), cancellationToken);
            if (style is null)
            {
                return Result.Failure(EditingErrors.NotFound("Estilo", command.Slug));
            }

            if (command.FounderSlug is { Length: > 0 } founder &&
                (await session.MastersAsync(cancellationToken)).All(m => m.Slug.Value != founder))
            {
                return Result.Failure(EditingErrors.NotFound("Mestre", founder));
            }

            var edited = style.Edit(command.Name.ToTerm(), command.Founder, command.Description, command.Order, command.Lineage,
                command.Origin, command.FounderSlug, command.KataNote, command.Traits);
            return edited.IsFailure
                ? edited
                : await EditFlow.FinishAsync(session, context, ContentType.Style, style, style.Name.Romaji, command.Citations, command.ChangeSummary, cancellationToken);
        }, cancellationToken);
}

// ================= Fonte =================

/// <summary>Cria (Id nulo) ou edita uma fonte. Devolve o Id.</summary>
public sealed record SaveSourceCommand(
    Guid? Id,
    string Title,
    string Author,
    SourceKind Kind,
    SourceReliability Reliability,
    int? Year,
    string? Publisher,
    string? Url,
    string? Notes) : ICommand<Result<Guid>>, IRequireRole
{
    public IReadOnlyList<string> RequiredRoles => Roles.Staff;
}

internal sealed class SaveSourceValidator : AbstractValidator<SaveSourceCommand>
{
    public SaveSourceValidator()
    {
        RuleFor(c => c.Title).NotEmpty().WithMessage("Informe o título.").MaximumLength(300);
        RuleFor(c => c.Author).NotEmpty().WithMessage("Informe o autor ou a instituição.").MaximumLength(300);
        RuleFor(c => c.Kind).IsInEnum();
        RuleFor(c => c.Reliability).IsInEnum();
        RuleFor(c => c.Year).InclusiveBetween(1000, 2100).When(c => c.Year is not null);
        RuleFor(c => c.Publisher).MaximumLength(200);
        RuleFor(c => c.Url).MaximumLength(500)
            .Must(u => Uri.TryCreate(u, UriKind.Absolute, out var uri) && (uri.Scheme == Uri.UriSchemeHttps || uri.Scheme == Uri.UriSchemeHttp))
            .When(c => !string.IsNullOrWhiteSpace(c.Url))
            .WithMessage("Informe um endereço completo, começando com https://.");
        RuleFor(c => c.Notes).MaximumLength(1000);
    }
}

internal sealed class SaveSourceHandler(IContentEditor editor, ICurrentUser currentUser, IContentCache cache)
    : ICommandHandler<SaveSourceCommand, Result<Guid>>
{
    public async ValueTask<Result<Guid>> Handle(SaveSourceCommand command, CancellationToken cancellationToken)
    {
        if (await currentUser.GetAsync(cancellationToken) is null)
        {
            return EditingErrors.NotSignedIn;
        }

        await using var session = await editor.OpenAsync(cancellationToken);
        Source source;
        if (command.Id is { } id)
        {
            var found = await session.FindSourceAsync(id, cancellationToken);
            if (found is null)
            {
                return EditingErrors.NotFound("Fonte", id.ToString());
            }

            var edited = found.Edit(command.Title, command.Author, command.Kind, command.Reliability, command.Year, command.Publisher, command.Url, command.Notes);
            if (edited.IsFailure)
            {
                return edited.Error;
            }

            source = found;
        }
        else
        {
            source = new Source(Guid.NewGuid(), command.Title, command.Author, command.Kind, command.Reliability,
                command.Year, Clean(command.Publisher), Clean(command.Url), Clean(command.Notes));
            session.AddSource(source);
        }

        await session.SaveAsync(null, cancellationToken);
        cache.InvalidateAll();
        return source.Id;
    }

    private static string? Clean(string? value) => string.IsNullOrWhiteSpace(value) ? null : value.Trim();
}
