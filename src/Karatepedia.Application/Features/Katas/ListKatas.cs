using Karatepedia.Application.Abstractions;
using Karatepedia.Domain.Common;
using Karatepedia.Domain.Katas;
using Mediator;

namespace Karatepedia.Application.Features.Katas;

public sealed record ListKatasQuery(KataGroup? Group = null) : IQuery<Result<IReadOnlyList<KataSummaryDto>>>, ICacheableQuery
{
    public string CacheKey => $"katas:list:{Group?.ToString() ?? "all"}";
}

internal sealed class ListKatasHandler(IKataReadRepository repository)
    : IQueryHandler<ListKatasQuery, Result<IReadOnlyList<KataSummaryDto>>>
{
    public async ValueTask<Result<IReadOnlyList<KataSummaryDto>>> Handle(ListKatasQuery query, CancellationToken cancellationToken)
    {
        var katas = await repository.ListAsync(query.Group, cancellationToken);
        return Result.Success(katas);
    }
}
