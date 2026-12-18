using Karatepedia.Application.Abstractions;
using Karatepedia.Application.Common;
using Karatepedia.Domain.Common;
using Karatepedia.Domain.History;
using Mediator;

namespace Karatepedia.Application.Features.History;

public sealed record HistoryEventDto(
    Guid Id,
    int Year,
    string DateLabel,
    HistoryEra Era,
    string Title,
    string Description,
    PersonRefDto? Master,
    string? Note,
    ReviewStatus ReviewStatus,
    IReadOnlyList<CitationDto> Citations);

public sealed record ListHistoryQuery : IQuery<Result<IReadOnlyList<HistoryEventDto>>>, ICacheableQuery
{
    public string CacheKey => "history:list";
}

internal sealed class ListHistoryHandler(IHistoryReadRepository repository)
    : IQueryHandler<ListHistoryQuery, Result<IReadOnlyList<HistoryEventDto>>>
{
    public async ValueTask<Result<IReadOnlyList<HistoryEventDto>>> Handle(ListHistoryQuery query, CancellationToken cancellationToken) =>
        Result.Success(await repository.ListAsync(cancellationToken));
}
