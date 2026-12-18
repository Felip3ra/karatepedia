using Karatepedia.Application.Common;
using Karatepedia.Domain.Common;
using Karatepedia.Domain.Katas;

namespace Karatepedia.Application.Features.Katas;

public sealed record KataSummaryDto(
    string Slug,
    string Romaji,
    string Kanji,
    string Meaning,
    KataGroup Group,
    int LearningOrder,
    int MovementCount,
    bool HasStepByStep,
    ReviewStatus ReviewStatus,
    string StyleSlug,
    string StyleName);

public sealed record KataMovementDto(
    int Number,
    TechniqueRefDto Technique,
    TechniqueRefDto Stance,
    BodySide Side,
    TargetLevel Level,
    Direction Facing,
    double X,
    double Y,
    bool IsKiai,
    string? Notes)
{
    /// <summary>
    /// A nota pede conferência: as fontes divergem ("Conferir: ...") ou o dado é uma proposta ("A conferir: ...").
    /// </summary>
    public bool NeedsCheck => Notes?.Contains("conferir", StringComparison.OrdinalIgnoreCase) == true;
}

public sealed record KataNavDto(string Slug, string Romaji);

public sealed record KataVideoDto(string WatchUrl, string EmbedUrl, string Channel, string Caption, bool IsVertical)
{
    public static KataVideoDto? From(Domain.Katas.KataVideo? video) =>
        video is null ? null : new(video.WatchUrl, video.EmbedUrl, video.Channel, video.Caption, video.IsVertical);
}

public sealed record KataDetailsDto(
    string Slug,
    JapaneseTermDto Name,
    string StyleName,
    KataGroup Group,
    int LearningOrder,
    int MovementCount,
    string Description,
    string? EmbusenShape,
    ReviewStatus ReviewStatus,
    IReadOnlyList<KataMovementDto> Movements,
    IReadOnlyList<CitationDto> Citations,
    KataNavDto? Previous,
    KataNavDto? Next,
    string StyleSlug,
    KataVideoDto? Video = null)
{
    public int KiaiCount => Movements.Count(m => m.IsKiai);
}
