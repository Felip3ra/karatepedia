using Karatepedia.Application.Abstractions;
using Karatepedia.Application.Common;
using Karatepedia.Domain.Common;
using Karatepedia.Domain.Philosophy;
using Mediator;

namespace Karatepedia.Application.Features.Philosophy;

public sealed record PreceptDto(
    PreceptSet Set,
    int Number,
    string Japanese,
    string Romaji,
    string Translation,
    string? Explanation,
    ReviewStatus ReviewStatus);

/// <summary>Um conjunto de preceitos com as fontes que o sustentam.</summary>
public sealed record PreceptSetDto(PreceptSet Set, IReadOnlyList<PreceptDto> Precepts, IReadOnlyList<CitationDto> Citations);

public sealed record ListPreceptsQuery(PreceptSet? Set = null) : IQuery<Result<IReadOnlyList<PreceptSetDto>>>, ICacheableQuery
{
    public string CacheKey => $"precepts:{Set?.ToString() ?? "all"}";
}

internal sealed class ListPreceptsHandler(IPhilosophyReadRepository repository)
    : IQueryHandler<ListPreceptsQuery, Result<IReadOnlyList<PreceptSetDto>>>
{
    public async ValueTask<Result<IReadOnlyList<PreceptSetDto>>> Handle(ListPreceptsQuery query, CancellationToken cancellationToken) =>
        Result.Success(await repository.ListAsync(query.Set, cancellationToken));
}
