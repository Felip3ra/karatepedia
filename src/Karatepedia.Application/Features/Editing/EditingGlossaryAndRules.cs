using FluentValidation;
using Karatepedia.Application.Abstractions;
using Karatepedia.Application.Common;
using Karatepedia.Domain.Common;
using Karatepedia.Domain.Competition;
using Karatepedia.Domain.Editorial;
using Karatepedia.Domain.Glossary;
using Mediator;

namespace Karatepedia.Application.Features.Editing;

// ================= Termo do glossário (inclui as armas naturais) =================

public sealed record GlossaryTermEditDto(
    string Slug,
    JapaneseTermDto Term,
    GlossaryCategory Category,
    string Definition,
    string? SeeAlso,
    ReviewStatus Status,
    IReadOnlyList<CitationInput> Citations,
    IReadOnlyList<SourceOptionDto> Sources);

public sealed record GetGlossaryTermForEditQuery(string Slug) : IQuery<Result<GlossaryTermEditDto>>, IRequireRole
{
    public IReadOnlyList<string> RequiredRoles => Roles.Staff;
}

internal sealed class GetGlossaryTermForEditHandler(IContentEditor editor)
    : IQueryHandler<GetGlossaryTermForEditQuery, Result<GlossaryTermEditDto>>
{
    public async ValueTask<Result<GlossaryTermEditDto>> Handle(GetGlossaryTermForEditQuery query, CancellationToken cancellationToken)
    {
        await using var session = await editor.OpenAsync(cancellationToken);
        var term = await session.FindGlossaryTermAsync(Slug.From(query.Slug), cancellationToken);
        if (term is null)
        {
            return EditingErrors.NotFound("Termo", query.Slug);
        }

        return new GlossaryTermEditDto(
            term.Slug.Value, term.Term.ToForm(), term.Category, term.Definition, term.SeeAlso, term.ReviewStatus,
            EditFlow.Citations(term), await EditFlow.SourceOptionsAsync(session, cancellationToken));
    }
}

public sealed record SaveGlossaryTermCommand(
    string Slug,
    JapaneseTermDto Term,
    string Definition,
    string? SeeAlso,
    IReadOnlyList<CitationInput> Citations,
    string ChangeSummary) : ICommand<Result>, IRequireRole
{
    public IReadOnlyList<string> RequiredRoles => Roles.Staff;
}

internal sealed class SaveGlossaryTermValidator : AbstractValidator<SaveGlossaryTermCommand>
{
    public SaveGlossaryTermValidator()
    {
        EditRules.Common(this, c => c.Slug, c => c.Term, c => c.Citations, c => c.ChangeSummary);
        RuleFor(c => c.Definition).NotEmpty().WithMessage("Escreva a definição do termo.").MaximumLength(2000);
        RuleFor(c => c.SeeAlso).MaximumLength(120);
    }
}

internal sealed class SaveGlossaryTermHandler(IContentEditor editor, ICurrentUser currentUser, IContentCache cache, TimeProvider clock)
    : EditCommandBase(editor, currentUser, cache, clock), ICommandHandler<SaveGlossaryTermCommand, Result>
{
    public async ValueTask<Result> Handle(SaveGlossaryTermCommand command, CancellationToken cancellationToken) =>
        await RunAsync(async (session, context) =>
        {
            var term = await session.FindGlossaryTermAsync(Slug.From(command.Slug), cancellationToken);
            if (term is null)
            {
                return Result.Failure(EditingErrors.NotFound("Termo", command.Slug));
            }

            var edited = term.Edit(command.Term.ToTerm(), command.Definition, command.SeeAlso);
            return edited.IsFailure
                ? edited
                : await EditFlow.FinishAsync(session, context, ContentType.Glossary, term, term.Term.Romaji, command.Citations, command.ChangeSummary, cancellationToken);
        }, cancellationToken);
}

// ================= Regra de competição =================

public sealed record CompetitionRuleEditDto(
    string Slug,
    RuleBook Book,
    RuleTopic Topic,
    string Title,
    string Summary,
    IReadOnlyList<string> Points,
    string? Note,
    ReviewStatus Status,
    IReadOnlyList<CitationInput> Citations,
    IReadOnlyList<SourceOptionDto> Sources);

public sealed record GetCompetitionRuleForEditQuery(string Slug) : IQuery<Result<CompetitionRuleEditDto>>, IRequireRole
{
    public IReadOnlyList<string> RequiredRoles => Roles.Staff;
}

internal sealed class GetCompetitionRuleForEditHandler(IContentEditor editor)
    : IQueryHandler<GetCompetitionRuleForEditQuery, Result<CompetitionRuleEditDto>>
{
    public async ValueTask<Result<CompetitionRuleEditDto>> Handle(GetCompetitionRuleForEditQuery query, CancellationToken cancellationToken)
    {
        await using var session = await editor.OpenAsync(cancellationToken);
        var rule = await session.FindCompetitionRuleAsync(Slug.From(query.Slug), cancellationToken);
        if (rule is null)
        {
            return EditingErrors.NotFound("Regra", query.Slug);
        }

        return new CompetitionRuleEditDto(
            rule.Slug.Value, rule.Book, rule.Topic, rule.Title, rule.Summary, rule.Points, rule.Note, rule.ReviewStatus,
            EditFlow.Citations(rule), await EditFlow.SourceOptionsAsync(session, cancellationToken));
    }
}

public sealed record SaveCompetitionRuleCommand(
    string Slug,
    string Title,
    string Summary,
    IReadOnlyList<string> Points,
    string? Note,
    IReadOnlyList<CitationInput> Citations,
    string ChangeSummary) : ICommand<Result>, IRequireRole
{
    public IReadOnlyList<string> RequiredRoles => Roles.Staff;
}

internal sealed class SaveCompetitionRuleValidator : AbstractValidator<SaveCompetitionRuleCommand>
{
    public SaveCompetitionRuleValidator()
    {
        RuleFor(c => c.Slug).NotEmpty().MaximumLength(80);
        RuleFor(c => c.Title).NotEmpty().WithMessage("Escreva o título da regra.").MaximumLength(160);
        RuleFor(c => c.Summary).NotEmpty().WithMessage("Escreva o resumo da regra.").MaximumLength(2000);
        RuleForEach(c => c.Points).MaximumLength(600);
        RuleFor(c => c.Note).MaximumLength(1000);
        RuleFor(c => c.Citations).NotEmpty().WithMessage("Cite pelo menos uma fonte.");
        RuleForEach(c => c.Citations).ChildRules(c =>
        {
            c.RuleFor(x => x.SourceId).NotEmpty().WithMessage("Escolha a fonte de cada citação.");
            c.RuleFor(x => x.Locator).MaximumLength(120);
        });
        RuleFor(c => c.ChangeSummary).NotEmpty().WithMessage("Descreva o que mudou: isso vai para o histórico e para o revisor.").MaximumLength(1000);
    }
}

internal sealed class SaveCompetitionRuleHandler(IContentEditor editor, ICurrentUser currentUser, IContentCache cache, TimeProvider clock)
    : EditCommandBase(editor, currentUser, cache, clock), ICommandHandler<SaveCompetitionRuleCommand, Result>
{
    public async ValueTask<Result> Handle(SaveCompetitionRuleCommand command, CancellationToken cancellationToken) =>
        await RunAsync(async (session, context) =>
        {
            var rule = await session.FindCompetitionRuleAsync(Slug.From(command.Slug), cancellationToken);
            if (rule is null)
            {
                return Result.Failure(EditingErrors.NotFound("Regra", command.Slug));
            }

            var edited = rule.Edit(command.Title, command.Summary, command.Points, command.Note);
            return edited.IsFailure
                ? edited
                : await EditFlow.FinishAsync(session, context, ContentType.Competition, rule, rule.Title, command.Citations, command.ChangeSummary, cancellationToken);
        }, cancellationToken);
}

// ================= Forma de kumite =================

public sealed record KumiteFormEditDto(
    string Slug,
    JapaneseTermDto Name,
    string Summary,
    IReadOnlyList<string> Points,
    string? Note,
    ReviewStatus Status,
    IReadOnlyList<CitationInput> Citations,
    IReadOnlyList<SourceOptionDto> Sources);

public sealed record GetKumiteFormForEditQuery(string Slug) : IQuery<Result<KumiteFormEditDto>>, IRequireRole
{
    public IReadOnlyList<string> RequiredRoles => Roles.Staff;
}

internal sealed class GetKumiteFormForEditHandler(IContentEditor editor)
    : IQueryHandler<GetKumiteFormForEditQuery, Result<KumiteFormEditDto>>
{
    public async ValueTask<Result<KumiteFormEditDto>> Handle(GetKumiteFormForEditQuery query, CancellationToken cancellationToken)
    {
        await using var session = await editor.OpenAsync(cancellationToken);
        var form = await session.FindKumiteFormAsync(Slug.From(query.Slug), cancellationToken);
        if (form is null)
        {
            return EditingErrors.NotFound("Kumite", query.Slug);
        }

        return new KumiteFormEditDto(
            form.Slug.Value, form.Name.ToForm(), form.Summary, form.Points, form.Note, form.ReviewStatus,
            EditFlow.Citations(form), await EditFlow.SourceOptionsAsync(session, cancellationToken));
    }
}

public sealed record SaveKumiteFormCommand(
    string Slug,
    JapaneseTermDto Name,
    string Summary,
    IReadOnlyList<string> Points,
    string? Note,
    IReadOnlyList<CitationInput> Citations,
    string ChangeSummary) : ICommand<Result>, IRequireRole
{
    public IReadOnlyList<string> RequiredRoles => Roles.Staff;
}

internal sealed class SaveKumiteFormValidator : AbstractValidator<SaveKumiteFormCommand>
{
    public SaveKumiteFormValidator()
    {
        EditRules.Common(this, c => c.Slug, c => c.Name, c => c.Citations, c => c.ChangeSummary);
        RuleFor(c => c.Summary).NotEmpty().WithMessage("Escreva o resumo da forma de kumite.").MaximumLength(2000);
        RuleForEach(c => c.Points).MaximumLength(600);
        RuleFor(c => c.Note).MaximumLength(1000);
    }
}

internal sealed class SaveKumiteFormHandler(IContentEditor editor, ICurrentUser currentUser, IContentCache cache, TimeProvider clock)
    : EditCommandBase(editor, currentUser, cache, clock), ICommandHandler<SaveKumiteFormCommand, Result>
{
    public async ValueTask<Result> Handle(SaveKumiteFormCommand command, CancellationToken cancellationToken) =>
        await RunAsync(async (session, context) =>
        {
            var form = await session.FindKumiteFormAsync(Slug.From(command.Slug), cancellationToken);
            if (form is null)
            {
                return Result.Failure(EditingErrors.NotFound("Kumite", command.Slug));
            }

            var edited = form.Edit(command.Name.ToTerm(), command.Summary, command.Points, command.Note);
            return edited.IsFailure
                ? edited
                : await EditFlow.FinishAsync(session, context, ContentType.Kumite, form, form.Name.Romaji, command.Citations, command.ChangeSummary, cancellationToken);
        }, cancellationToken);
}
