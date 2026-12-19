using Karatepedia.Application.Abstractions;
using Karatepedia.Application.Common;
using Karatepedia.Domain.Common;
using Karatepedia.Domain.Competition;
using Karatepedia.Domain.Editorial;
using Karatepedia.Domain.Glossary;
using Karatepedia.Domain.Katas;
using Karatepedia.Domain.Kumite;
using Karatepedia.Domain.Masters;
using Karatepedia.Domain.Sources;
using Karatepedia.Domain.Styles;
using Karatepedia.Domain.Techniques;

namespace Karatepedia.Application.Features.Editing;

// ---------- Acesso aos dados ----------

/// <summary>Abre uma sessão de edição: o conteúdo carregado nela é gravado no fim, numa só transação.</summary>
public interface IContentEditor
{
    Task<IContentEditSession> OpenAsync(CancellationToken cancellationToken);
}

public interface IContentEditSession : IAsyncDisposable
{
    Task<Kata?> FindKataAsync(Slug slug, CancellationToken cancellationToken);

    Task<string> StyleNameAsync(Guid styleId, CancellationToken cancellationToken);

    Task<Technique?> FindTechniqueAsync(Slug slug, CancellationToken cancellationToken);

    Task<Master?> FindMasterAsync(Slug slug, CancellationToken cancellationToken);

    Task<Style?> FindStyleAsync(Slug slug, CancellationToken cancellationToken);

    Task<Source?> FindSourceAsync(Guid id, CancellationToken cancellationToken);

    Task<GlossaryTerm?> FindGlossaryTermAsync(Slug slug, CancellationToken cancellationToken);

    Task<CompetitionRule?> FindCompetitionRuleAsync(Slug slug, CancellationToken cancellationToken);

    Task<KumiteForm?> FindKumiteFormAsync(Slug slug, CancellationToken cancellationToken);

    Task<IReadOnlyList<Technique>> TechniquesAsync(CancellationToken cancellationToken);

    Task<IReadOnlyList<Master>> MastersAsync(CancellationToken cancellationToken);

    Task<IReadOnlyList<Source>> SourcesAsync(CancellationToken cancellationToken);

    void AddSource(Source source);

    /// <summary>Grava as mudanças e, se houver, o registro no histórico editorial.</summary>
    Task SaveAsync(EditorialEvent? editorialEvent, CancellationToken cancellationToken);
}

// ---------- Dados dos formulários ----------

public sealed record CitationInput(Guid SourceId, string? Locator);

public sealed record SourceOptionDto(Guid Id, string Label);

public sealed record TechniqueOptionDto(string Slug, string Label, bool IsStance);

public sealed record PersonOptionDto(string Slug, string Name);

public sealed record MovementInput(
    string Technique,
    string Stance,
    BodySide Side,
    TargetLevel Level,
    Direction Facing,
    double X,
    double Y,
    bool IsKiai,
    string? Notes);

/// <summary>Vídeo da kata no formulário: link do YouTube, canal de origem, legenda e se é vertical (Shorts).</summary>
public sealed record KataVideoInput(string Url, string Channel, string Caption, bool IsVertical);

public sealed record KataEditDto(
    string Slug,
    string StyleName,
    JapaneseTermDto Name,
    string Description,
    string? EmbusenShape,
    int MovementCount,
    ReviewStatus Status,
    IReadOnlyList<MovementInput> Movements,
    IReadOnlyList<CitationInput> Citations,
    IReadOnlyList<TechniqueOptionDto> Techniques,
    IReadOnlyList<SourceOptionDto> Sources,
    KataVideoInput? Video = null);

public sealed record TechniqueEditDto(
    string Slug,
    JapaneseTermDto Name,
    TechniqueCategory Category,
    string Summary,
    IReadOnlyList<string> ExecutionSteps,
    IReadOnlyList<string> CommonErrors,
    string? ContactSurface,
    string? StyleNote,
    ReviewStatus Status,
    IReadOnlyList<CitationInput> Citations,
    IReadOnlyList<SourceOptionDto> Sources,
    PictureDto? Picture = null);

public sealed record MasterEditDto(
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
    ReviewStatus Status,
    IReadOnlyList<CitationInput> Citations,
    IReadOnlyList<SourceOptionDto> Sources,
    PictureDto? Picture = null);

public sealed record StyleEditDto(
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
    ReviewStatus Status,
    IReadOnlyList<CitationInput> Citations,
    IReadOnlyList<SourceOptionDto> Sources,
    IReadOnlyList<PersonOptionDto> Masters);

public static class EditingErrors
{
    public static readonly Error NotSignedIn =
        Error.Forbidden("Editing.NotSignedIn", "Entre com uma conta da equipe editorial.");

    public static Error NotFound(string what, string slug) =>
        Error.NotFound("Editing.NotFound", $"{what} '{slug}' não encontrado.");

    public static Error UnknownSource(Guid id) =>
        Error.Validation("Editing.UnknownSource", $"A fonte {id} não existe.");

    public static Error UnknownTechnique(int number, string slug) =>
        Error.Validation("Editing.UnknownTechnique", $"Movimento {number}: técnica '{slug}' não encontrada.");

    public static Error NotAStance(int number, string slug) =>
        Error.Validation("Editing.NotAStance", $"Movimento {number}: '{slug}' não é uma base (dachi).");
}

// ---------- Fluxo comum: citações, volta para revisão e histórico ----------

internal static class EditFlow
{
    /// <summary>Troca a foto (nulo remove). Só aceita arquivo da Commons com licença livre e crédito completo.</summary>
    public static Result ApplyPicture(CitedContent content, PictureDto? input)
    {
        if (input is null || string.IsNullOrWhiteSpace(input.Url))
        {
            content.ShowPicture(null);
            return Result.Success();
        }

        var picture = Picture.Create(input.Url, input.SourcePage, input.Author, input.License, input.LicenseUrl, input.Caption);
        if (picture.IsFailure)
        {
            return Result.Failure(picture.Error);
        }

        content.ShowPicture(picture.Value);
        return Result.Success();
    }

    /// <summary>
    /// Troca o vídeo da kata: nulo mantém o atual e link vazio remove. Só aceita YouTube, com canal e legenda.
    /// </summary>
    public static Result ApplyVideo(Kata kata, KataVideoInput? input)
    {
        if (input is null)
        {
            return Result.Success();
        }

        if (string.IsNullOrWhiteSpace(input.Url))
        {
            kata.ShowVideo(null);
            return Result.Success();
        }

        var video = KataVideo.Create(input.Url, input.Channel, input.Caption, input.IsVertical);
        if (video.IsFailure)
        {
            return Result.Failure(video.Error);
        }

        kata.ShowVideo(video.Value);
        return Result.Success();
    }

    public static IReadOnlyList<CitationInput> Citations(CitedContent content) =>
        content.Citations.Select(c => new CitationInput(c.SourceId, c.Locator)).ToList();

    public static async Task<IReadOnlyList<SourceOptionDto>> SourceOptionsAsync(IContentEditSession session, CancellationToken cancellationToken) =>
        (await session.SourcesAsync(cancellationToken))
            .OrderBy(s => s.Title, StringComparer.CurrentCulture)
            .Select(s => new SourceOptionDto(s.Id, s.Year is null ? $"{s.Title} ({s.Author})" : $"{s.Title} ({s.Author}, {s.Year})"))
            .ToList();

    /// <summary>
    /// Troca as citações, devolve o conteúdo para a fila de revisão, registra no histórico e grava.
    /// </summary>
    public static async Task<Result> FinishAsync(
        IContentEditSession session,
        EditContext context,
        ContentType type,
        CitedContent content,
        string title,
        IReadOnlyList<CitationInput> citations,
        string changeSummary,
        CancellationToken cancellationToken)
    {
        var sources = (await session.SourcesAsync(cancellationToken)).Select(s => s.Id).ToHashSet();
        var unknown = citations.FirstOrDefault(c => !sources.Contains(c.SourceId));
        if (unknown is not null)
        {
            return Result.Failure(EditingErrors.UnknownSource(unknown.SourceId));
        }

        var replaced = content.ReplaceCitations(citations.Select(c => new Citation(c.SourceId, c.Locator)));
        if (replaced.IsFailure)
        {
            return replaced;
        }

        var edited = content.MarkEdited();
        if (edited.IsFailure)
        {
            return edited;
        }

        var recorded = EditorialEvent.Record(
            type, content.Id, title, EditorialAction.Edited, content.ReviewStatus,
            context.User.Name, context.Clock.GetUtcNow(), changeSummary.Trim());
        if (recorded.IsFailure)
        {
            return Result.Failure(recorded.Error);
        }

        await session.SaveAsync(recorded.Value, cancellationToken);
        context.Cache.InvalidateAll();
        return Result.Success();
    }
}

/// <summary>Serviços que todo comando de edição usa.</summary>
internal sealed record EditContext(CurrentUserInfo User, IContentCache Cache, TimeProvider Clock);
