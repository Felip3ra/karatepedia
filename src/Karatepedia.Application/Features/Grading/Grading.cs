using Karatepedia.Application.Abstractions;
using Karatepedia.Application.Common;
using Karatepedia.Domain.Common;
using Mediator;

namespace Karatepedia.Application.Features.Grading;

/// <summary>Kata exigida num exame; Slug é nulo quando a kata ainda não tem verbete.</summary>
public sealed record KataRefDto(string? Slug, string Name);

public sealed record GradingRankDto(
    int Order,
    string Rank,
    bool IsDan,
    IReadOnlyList<KataRefDto> Katas,
    string? Kumite,
    string? Notes);

public sealed record GradingSyllabusDto(
    string Organization,
    IReadOnlyList<GradingRankDto> Ranks,
    ReviewStatus ReviewStatus,
    IReadOnlyList<CitationDto> Citations);

public sealed record ListGradingSyllabiQuery : IQuery<Result<IReadOnlyList<GradingSyllabusDto>>>, ICacheableQuery
{
    public string CacheKey => "grading:list";
}

internal sealed class ListGradingSyllabiHandler(IGradingReadRepository repository)
    : IQueryHandler<ListGradingSyllabiQuery, Result<IReadOnlyList<GradingSyllabusDto>>>
{
    public async ValueTask<Result<IReadOnlyList<GradingSyllabusDto>>> Handle(ListGradingSyllabiQuery query, CancellationToken cancellationToken) =>
        Result.Success(await repository.ListAsync(cancellationToken));
}
