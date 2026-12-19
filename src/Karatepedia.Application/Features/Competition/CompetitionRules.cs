using Karatepedia.Application.Abstractions;
using Karatepedia.Application.Common;
using Karatepedia.Domain.Common;
using Karatepedia.Domain.Competition;
using Mediator;

namespace Karatepedia.Application.Features.Competition;

public sealed record CompetitionRuleDto(
    string Slug,
    RuleBook Book,
    RuleTopic Topic,
    string Title,
    string Summary,
    IReadOnlyList<string> Points,
    string? Note,
    ReviewStatus ReviewStatus);

public sealed record RuleComparisonDto(string Aspect, string Wkf, string Jka);

/// <summary>As regras de um regulamento, com as fontes que as sustentam.</summary>
public sealed record RuleBookDto(RuleBook Book, IReadOnlyList<CompetitionRuleDto> Rules, IReadOnlyList<CitationDto> Citations);

public sealed record CompetitionRulesDto(
    IReadOnlyList<RuleBookDto> Books,
    IReadOnlyList<RuleComparisonDto> Comparison,
    IReadOnlyList<CitationDto> ComparisonCitations,
    ReviewStatus ReviewStatus);

public sealed record GetCompetitionRulesQuery : IQuery<Result<CompetitionRulesDto>>, ICacheableQuery
{
    public string CacheKey => "competition:rules";
}

internal sealed class GetCompetitionRulesHandler(ICompetitionReadRepository repository)
    : IQueryHandler<GetCompetitionRulesQuery, Result<CompetitionRulesDto>>
{
    public async ValueTask<Result<CompetitionRulesDto>> Handle(GetCompetitionRulesQuery query, CancellationToken cancellationToken) =>
        Result.Success(await repository.GetAsync(cancellationToken));
}
