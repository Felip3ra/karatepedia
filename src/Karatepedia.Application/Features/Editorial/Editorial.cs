using FluentValidation;
using Karatepedia.Application.Abstractions;
using Karatepedia.Domain.Common;
using Karatepedia.Domain.Editorial;
using Mediator;

namespace Karatepedia.Application.Features.Editorial;

// ---------- DTOs ----------

public sealed record ReviewItemDto(
    ContentType Type,
    Guid Id,
    string Title,
    string Url,
    ReviewStatus Status,
    int CitationCount,
    string? ReviewedBy,
    EditorialEventDto? LastEvent);

public sealed record EditorialEventDto(
    Guid Id,
    ContentType Type,
    Guid ContentId,
    string ContentTitle,
    EditorialAction Action,
    ReviewStatus ResultingStatus,
    string UserName,
    DateTimeOffset At,
    string? Comment);

public sealed record StatusCountDto(ContentType Type, ReviewStatus Status, int Count);

public sealed record EditorialOverviewDto(IReadOnlyList<StatusCountDto> Counts, IReadOnlyList<EditorialEventDto> RecentEvents);

/// <summary>Conteúdo carregado para uma decisão editorial.</summary>
public sealed record EditableContent(ContentType Type, Guid Id, string Title, CitedContent Content);

/// <summary>Acesso ao conteúdo e ao histórico para o fluxo editorial.</summary>
public interface IEditorialStore
{
    Task<EditableContent?> FindAsync(ContentType type, Guid id, CancellationToken cancellationToken);

    /// <summary>Grava a mudança de status e o evento na mesma transação.</summary>
    Task SaveAsync(EditableContent content, EditorialEvent editorialEvent, CancellationToken cancellationToken);

    Task<ReviewItemDto?> GetAsync(ContentType type, Guid id, CancellationToken cancellationToken);

    Task<IReadOnlyList<ReviewItemDto>> ListAsync(ContentType? type, ReviewStatus? status, CancellationToken cancellationToken);

    Task<IReadOnlyList<EditorialEventDto>> HistoryAsync(ContentType? type, Guid? contentId, int take, CancellationToken cancellationToken);

    Task<IReadOnlyList<StatusCountDto>> CountsAsync(CancellationToken cancellationToken);
}

// ---------- Comando: decisão de revisão ----------

public enum ReviewDecision
{
    Approve = 1,
    RequestChanges,
    Submit,
}

/// <summary>Aprova, devolve para correção ou (re)envia um conteúdo para revisão.</summary>
public sealed record ReviewContentCommand(ContentType Type, Guid Id, ReviewDecision Decision, string? Comment = null)
    : ICommand<Result>, IRequireRole
{
    public IReadOnlyList<string> RequiredRoles => Decision == ReviewDecision.Submit
        ? Roles.Staff
        : [Roles.Reviewer, Roles.Admin];
}

internal sealed class ReviewContentValidator : AbstractValidator<ReviewContentCommand>
{
    public ReviewContentValidator()
    {
        RuleFor(c => c.Id).NotEmpty();
        RuleFor(c => c.Type).IsInEnum();
        RuleFor(c => c.Decision).IsInEnum();
        RuleFor(c => c.Comment)
            .NotEmpty().When(c => c.Decision == ReviewDecision.RequestChanges)
            .WithMessage("Explique o que precisa ser corrigido.");
        RuleFor(c => c.Comment).MaximumLength(1000);
    }
}

internal sealed class ReviewContentHandler(
    IEditorialStore store,
    ICurrentUser currentUser,
    IContentCache cache,
    TimeProvider clock) : ICommandHandler<ReviewContentCommand, Result>
{
    public async ValueTask<Result> Handle(ReviewContentCommand command, CancellationToken cancellationToken)
    {
        var user = await currentUser.GetAsync(cancellationToken);
        if (user is null)
        {
            return Result.Failure(EditorialErrors.Forbidden);
        }

        var content = await store.FindAsync(command.Type, command.Id, cancellationToken);
        if (content is null)
        {
            return Result.Failure(EditorialErrors.ContentNotFound(command.Type, command.Id));
        }

        var (transition, action) = command.Decision switch
        {
            ReviewDecision.Approve => (content.Content.MarkAsReviewed(user.Name), EditorialAction.Approved),
            ReviewDecision.RequestChanges => (content.Content.RequestChanges(), EditorialAction.ChangesRequested),
            _ => (content.Content.SubmitForReview(), EditorialAction.Submitted),
        };

        if (transition.IsFailure)
        {
            return transition;
        }

        var recorded = EditorialEvent.Record(
            content.Type, content.Id, content.Title, action, content.Content.ReviewStatus,
            user.Name, clock.GetUtcNow(), command.Comment);
        if (recorded.IsFailure)
        {
            return Result.Failure(recorded.Error);
        }

        await store.SaveAsync(content, recorded.Value, cancellationToken);
        cache.InvalidateAll();
        return Result.Success();
    }
}

// ---------- Consultas ----------

public sealed record GetEditorialOverviewQuery : IQuery<Result<EditorialOverviewDto>>, IRequireRole
{
    public IReadOnlyList<string> RequiredRoles => Roles.Staff;
}

internal sealed class GetEditorialOverviewHandler(IEditorialStore store) : IQueryHandler<GetEditorialOverviewQuery, Result<EditorialOverviewDto>>
{
    public async ValueTask<Result<EditorialOverviewDto>> Handle(GetEditorialOverviewQuery query, CancellationToken cancellationToken) =>
        new EditorialOverviewDto(
            await store.CountsAsync(cancellationToken),
            await store.HistoryAsync(null, null, 8, cancellationToken));
}

public sealed record ListReviewQueueQuery(ContentType? Type = null, ReviewStatus? Status = ReviewStatus.PendingReview)
    : IQuery<Result<IReadOnlyList<ReviewItemDto>>>, IRequireRole
{
    public IReadOnlyList<string> RequiredRoles => Roles.Staff;
}

internal sealed class ListReviewQueueHandler(IEditorialStore store) : IQueryHandler<ListReviewQueueQuery, Result<IReadOnlyList<ReviewItemDto>>>
{
    public async ValueTask<Result<IReadOnlyList<ReviewItemDto>>> Handle(ListReviewQueueQuery query, CancellationToken cancellationToken) =>
        Result.Success(await store.ListAsync(query.Type, query.Status, cancellationToken));
}

public sealed record ReviewItemDetailsDto(ReviewItemDto Item, IReadOnlyList<EditorialEventDto> History);

public sealed record GetReviewItemQuery(ContentType Type, Guid Id) : IQuery<Result<ReviewItemDetailsDto>>, IRequireRole
{
    public IReadOnlyList<string> RequiredRoles => Roles.Staff;
}

internal sealed class GetReviewItemHandler(IEditorialStore store) : IQueryHandler<GetReviewItemQuery, Result<ReviewItemDetailsDto>>
{
    public async ValueTask<Result<ReviewItemDetailsDto>> Handle(GetReviewItemQuery query, CancellationToken cancellationToken)
    {
        var item = await store.GetAsync(query.Type, query.Id, cancellationToken);
        if (item is null)
        {
            return EditorialErrors.ContentNotFound(query.Type, query.Id);
        }

        return new ReviewItemDetailsDto(item, await store.HistoryAsync(query.Type, query.Id, 100, cancellationToken));
    }
}

public sealed record ListEditorialHistoryQuery(ContentType? Type = null, Guid? ContentId = null, int Take = 100)
    : IQuery<Result<IReadOnlyList<EditorialEventDto>>>, IRequireRole
{
    public IReadOnlyList<string> RequiredRoles => Roles.Staff;
}

internal sealed class ListEditorialHistoryValidator : AbstractValidator<ListEditorialHistoryQuery>
{
    public ListEditorialHistoryValidator() => RuleFor(q => q.Take).InclusiveBetween(1, 500);
}

internal sealed class ListEditorialHistoryHandler(IEditorialStore store) : IQueryHandler<ListEditorialHistoryQuery, Result<IReadOnlyList<EditorialEventDto>>>
{
    public async ValueTask<Result<IReadOnlyList<EditorialEventDto>>> Handle(ListEditorialHistoryQuery query, CancellationToken cancellationToken) =>
        Result.Success(await store.HistoryAsync(query.Type, query.ContentId, query.Take, cancellationToken));
}
