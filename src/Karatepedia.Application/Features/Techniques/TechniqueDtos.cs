using Karatepedia.Application.Common;
using Karatepedia.Domain.Common;
using Karatepedia.Domain.Techniques;

namespace Karatepedia.Application.Features.Techniques;

public sealed record TechniqueSummaryDto(
    string Slug,
    JapaneseTermDto Name,
    TechniqueCategory Category,
    string Summary,
    ReviewStatus ReviewStatus,
    string? ContactSurface = null);

public sealed record TechniqueUsageDto(string Slug, string Title, int Occurrences);

public sealed record TechniqueDetailsDto(
    string Slug,
    JapaneseTermDto Name,
    TechniqueCategory Category,
    string Summary,
    string? ContactSurface,
    string? StyleNote,
    IReadOnlyList<string> ExecutionSteps,
    IReadOnlyList<string> CommonErrors,
    ReviewStatus ReviewStatus,
    IReadOnlyList<CitationDto> Citations,
    IReadOnlyList<TechniqueUsageDto> UsedInKatas,
    IReadOnlyList<TechniqueUsageDto> UsedInKihon,
    PictureDto? Picture = null);
