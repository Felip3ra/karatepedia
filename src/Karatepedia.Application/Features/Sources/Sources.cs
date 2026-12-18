using Karatepedia.Application.Abstractions;
using Karatepedia.Domain.Common;
using Karatepedia.Domain.Sources;
using Mediator;

namespace Karatepedia.Application.Features.Sources;

public sealed record SourceDto(
    Guid Id,
    string Title,
    string Author,
    SourceKind Kind,
    SourceReliability Reliability,
    int? Year,
    string? Publisher,
    string? Url,
    string? Notes);

public sealed record ListSourcesQuery : IQuery<Result<IReadOnlyList<SourceDto>>>, ICacheableQuery
{
    public string CacheKey => "sources:list";
}

internal sealed class ListSourcesHandler(ISourceReadRepository repository)
    : IQueryHandler<ListSourcesQuery, Result<IReadOnlyList<SourceDto>>>
{
    public async ValueTask<Result<IReadOnlyList<SourceDto>>> Handle(ListSourcesQuery query, CancellationToken cancellationToken) =>
        Result.Success(await repository.ListAsync(cancellationToken));
}
