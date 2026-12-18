using Karatepedia.Application.Abstractions;
using Karatepedia.Application.Common;
using Karatepedia.Domain.Common;
using Karatepedia.Domain.Kihon;
using Mediator;

namespace Karatepedia.Application.Features.Kihon;

public sealed record KihonStepDto(
    int Order,
    TechniqueRefDto Technique,
    TechniqueRefDto Stance,
    KihonMovement Movement,
    int Repetitions,
    string? Notes);

public sealed record KihonDrillDto(
    string Slug,
    string Title,
    string Description,
    string Level,
    int Order,
    ReviewStatus ReviewStatus,
    IReadOnlyList<KihonStepDto> Steps,
    IReadOnlyList<CitationDto> Citations);

public sealed record ListKihonDrillsQuery : IQuery<Result<IReadOnlyList<KihonDrillDto>>>, ICacheableQuery
{
    public string CacheKey => "kihon:list";
}

internal sealed class ListKihonDrillsHandler(IKihonReadRepository repository)
    : IQueryHandler<ListKihonDrillsQuery, Result<IReadOnlyList<KihonDrillDto>>>
{
    public async ValueTask<Result<IReadOnlyList<KihonDrillDto>>> Handle(ListKihonDrillsQuery query, CancellationToken cancellationToken) =>
        Result.Success(await repository.ListAsync(cancellationToken));
}
