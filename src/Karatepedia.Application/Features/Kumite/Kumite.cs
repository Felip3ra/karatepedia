using Karatepedia.Application.Abstractions;
using Karatepedia.Application.Common;
using Karatepedia.Domain.Common;
using Mediator;

namespace Karatepedia.Application.Features.Kumite;

public sealed record KumiteFormDto(
    string Slug,
    JapaneseTermDto Name,
    string Summary,
    IReadOnlyList<string> Points,
    string? Note,
    ReviewStatus ReviewStatus);

public sealed record KumiteRequirementDto(string Level, string FormSlug, IReadOnlyList<string> Attacks, string? Note);

public sealed record KumiteDto(
    IReadOnlyList<KumiteFormDto> Forms,
    IReadOnlyList<KumiteRequirementDto> Requirements,
    IReadOnlyList<CitationDto> Citations,
    ReviewStatus ReviewStatus);

public sealed record GetKumiteQuery : IQuery<Result<KumiteDto>>, ICacheableQuery
{
    public string CacheKey => "kumite:all";
}

internal sealed class GetKumiteHandler(IKumiteReadRepository repository) : IQueryHandler<GetKumiteQuery, Result<KumiteDto>>
{
    public async ValueTask<Result<KumiteDto>> Handle(GetKumiteQuery query, CancellationToken cancellationToken) =>
        Result.Success(await repository.GetAsync(cancellationToken));
}
