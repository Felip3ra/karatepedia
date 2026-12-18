using Karatepedia.Application.Abstractions;
using Karatepedia.Application.Features.Katas;
using Karatepedia.Domain.Common;
using Karatepedia.Domain.Katas;
using Microsoft.EntityFrameworkCore;

namespace Karatepedia.Infrastructure.Persistence.Repositories;

internal static class KataMapping
{
    public static KataSummaryDto ToSummary(this Kata k, Domain.Styles.Style style) =>
        new(k.Slug.Value, k.Name.Romaji, k.Name.Kanji, k.Name.Translation, k.Group,
            k.LearningOrder, k.MovementCount, k.HasStepByStep, k.ReviewStatus, style.Slug.Value, style.Name.Romaji);
}

internal sealed class KataReadRepository(IDbContextFactory<KaratepediaDbContext> factory) : IKataReadRepository
{
    public async Task<IReadOnlyList<KataSummaryDto>> ListAsync(KataGroup? group, string? style, CancellationToken cancellationToken)
    {
        await using var db = await factory.CreateDbContextAsync(cancellationToken);
        var styles = (await db.Styles.AsNoTracking().ToListAsync(cancellationToken)).ToDictionary(s => s.Id);
        var query = db.Katas.AsNoTracking();
        if (group is not null)
        {
            query = query.Where(k => k.Group == group);
        }

        if (style is not null)
        {
            var styleId = styles.Values.FirstOrDefault(s => s.Slug.Value == style)?.Id;
            if (styleId is null)
            {
                return [];
            }

            query = query.Where(k => k.StyleId == styleId);
        }

        var katas = await query.ToListAsync(cancellationToken);
        return katas
            .OrderBy(k => styles[k.StyleId].Order).ThenBy(k => k.LearningOrder)
            .Select(k => k.ToSummary(styles[k.StyleId]))
            .ToList();
    }

    public async Task<KataDetailsDto?> GetDetailsAsync(Slug slug, CancellationToken cancellationToken)
    {
        await using var db = await factory.CreateDbContextAsync(cancellationToken);
        var kata = await db.Katas.AsNoTracking().FirstOrDefaultAsync(k => k.Slug == slug, cancellationToken);
        if (kata is null)
        {
            return null;
        }

        var style = await db.Styles.AsNoTracking().FirstAsync(s => s.Id == kata.StyleId, cancellationToken);

        var techniqueIds = kata.Movements.SelectMany(m => new[] { m.TechniqueId, m.StanceId }).Distinct().ToList();
        var techniques = await db.Techniques.AsNoTracking()
            .Where(t => techniqueIds.Contains(t.Id))
            .ToDictionaryAsync(t => t.Id, cancellationToken);

        var sourceIds = kata.Citations.Select(c => c.SourceId).ToList();
        var sources = await db.Sources.AsNoTracking()
            .Where(s => sourceIds.Contains(s.Id))
            .ToDictionaryAsync(s => s.Id, cancellationToken);

        var siblings = (await db.Katas.AsNoTracking()
                .Where(k => k.StyleId == kata.StyleId)
                .Select(k => new { k.Slug, k.Name, k.LearningOrder })
                .ToListAsync(cancellationToken))
            .OrderBy(k => k.LearningOrder)
            .ToList();
        var index = siblings.FindIndex(k => k.Slug == kata.Slug);
        KataNavDto? previous = index > 0 ? new(siblings[index - 1].Slug.Value, siblings[index - 1].Name.Romaji) : null;
        KataNavDto? next = index < siblings.Count - 1 ? new(siblings[index + 1].Slug.Value, siblings[index + 1].Name.Romaji) : null;

        var movements = kata.Movements
            .OrderBy(m => m.Number)
            .Select(m => new KataMovementDto(
                m.Number,
                techniques[m.TechniqueId].ToRef(),
                techniques[m.StanceId].ToRef(),
                m.Side, m.Level, m.Facing, m.X, m.Y, m.IsKiai, m.Notes))
            .ToList();

        return new KataDetailsDto(
            kata.Slug.Value,
            kata.Name.ToDto(),
            style.Name.Romaji,
            kata.Group,
            kata.LearningOrder,
            kata.MovementCount,
            kata.Description,
            kata.EmbusenShape,
            kata.ReviewStatus,
            movements,
            kata.Citations.ToDtos(sources),
            previous,
            next,
            style.Slug.Value,
            KataVideoDto.From(kata.Video));
    }
}
