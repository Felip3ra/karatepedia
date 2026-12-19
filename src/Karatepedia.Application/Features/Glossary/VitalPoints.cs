using Karatepedia.Application.Abstractions;
using Karatepedia.Application.Common;
using Karatepedia.Domain.Common;
using Karatepedia.Domain.Glossary;
using Mediator;

namespace Karatepedia.Application.Features.Glossary;

/// <summary>Regiões do corpo, na ordem em que o manual da JKA percorre os pontos vitais.</summary>
public enum BodyRegion
{
    HeadAndNeck = 1,
    Trunk,
    Arms,
    Legs,
    Back,

    /// <summary>Ponto cadastrado pelo editor que ainda não tem região definida.</summary>
    Other,
}

public sealed record VitalPointGroupDto(BodyRegion Region, IReadOnlyList<GlossaryTermDto> Points);

public sealed record VitalPointsDto(IReadOnlyList<VitalPointGroupDto> Groups, IReadOnlyList<CitationDto> Citations);

public sealed record ListVitalPointsQuery : IQuery<Result<VitalPointsDto>>, ICacheableQuery
{
    public string CacheKey => "glossary:vital-points";
}

internal sealed class ListVitalPointsHandler(IGlossaryReadRepository glossary)
    : IQueryHandler<ListVitalPointsQuery, Result<VitalPointsDto>>
{
    private static readonly IReadOnlySet<GlossaryCategory> Category = new HashSet<GlossaryCategory> { GlossaryCategory.VitalPoints };

    public async ValueTask<Result<VitalPointsDto>> Handle(ListVitalPointsQuery query, CancellationToken cancellationToken)
    {
        var points = await glossary.ListAsync(Category, cancellationToken);
        return Result.Success(new VitalPointsDto(
            points.Terms
                .GroupBy(t => VitalPointRegions.Of(t.Slug))
                .OrderBy(g => g.Key)
                .Select(g => new VitalPointGroupDto(g.Key, g.ToList()))
                .ToList(),
            points.Citations));
    }
}

/// <summary>A região de cada ponto vital do seed. A localização é fixa; o texto de cada ponto é editável.</summary>
public static class VitalPointRegions
{
    private static readonly Dictionary<string, BodyRegion> Regions = new(StringComparer.Ordinal)
    {
        ["tento"] = BodyRegion.HeadAndNeck,
        ["uto"] = BodyRegion.HeadAndNeck,
        ["kasumi"] = BodyRegion.HeadAndNeck,
        ["seidon"] = BodyRegion.HeadAndNeck,
        ["gansei"] = BodyRegion.HeadAndNeck,
        ["jinchu"] = BodyRegion.HeadAndNeck,
        ["mikazuki"] = BodyRegion.HeadAndNeck,
        ["matsukaze"] = BodyRegion.HeadAndNeck,
        ["murasame"] = BodyRegion.HeadAndNeck,
        ["hichu"] = BodyRegion.HeadAndNeck,
        ["suigetsu"] = BodyRegion.Trunk,
        ["wakikage"] = BodyRegion.Trunk,
        ["ganka"] = BodyRegion.Trunk,
        ["denko"] = BodyRegion.Trunk,
        ["inazuma"] = BodyRegion.Trunk,
        ["myojo"] = BodyRegion.Trunk,
        ["kinteki"] = BodyRegion.Trunk,
        ["nai-shakutaku"] = BodyRegion.Arms,
        ["gai-shakutaku"] = BodyRegion.Arms,
        ["shuko"] = BodyRegion.Arms,
        ["yako"] = BodyRegion.Legs,
        ["fukuto"] = BodyRegion.Legs,
        ["kokotsu"] = BodyRegion.Legs,
        ["kori"] = BodyRegion.Legs,
        ["keichu"] = BodyRegion.Back,
        ["kassatsu"] = BodyRegion.Back,
        ["ko-denko"] = BodyRegion.Back,
        ["bitei"] = BodyRegion.Back,
    };

    public static IReadOnlyCollection<string> Known => Regions.Keys;

    public static BodyRegion Of(string slug) => Regions.GetValueOrDefault(slug, BodyRegion.Other);
}
