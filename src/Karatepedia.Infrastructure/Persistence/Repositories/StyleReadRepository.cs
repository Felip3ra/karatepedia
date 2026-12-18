using Karatepedia.Application.Abstractions;
using Karatepedia.Application.Common;
using Karatepedia.Application.Features.Styles;
using Karatepedia.Domain.Common;
using Microsoft.EntityFrameworkCore;

namespace Karatepedia.Infrastructure.Persistence.Repositories;

internal sealed class StyleReadRepository(IDbContextFactory<KaratepediaDbContext> factory) : IStyleReadRepository
{
    public async Task<IReadOnlyList<StyleSummaryDto>> ListAsync(CancellationToken cancellationToken)
    {
        await using var db = await factory.CreateDbContextAsync(cancellationToken);
        var styles = await db.Styles.AsNoTracking().ToListAsync(cancellationToken);
        var counts = await db.Katas.AsNoTracking().GroupBy(k => k.StyleId)
            .Select(g => new { g.Key, Count = g.Count() })
            .ToDictionaryAsync(g => g.Key, g => g.Count, cancellationToken);

        return styles
            .OrderBy(s => s.Order)
            .Select(s => new StyleSummaryDto(s.Slug.Value, s.Name.ToDto(), s.Founder, s.Lineage, s.Origin,
                counts.GetValueOrDefault(s.Id), s.ReviewStatus))
            .ToList();
    }

    public async Task<StyleDetailsDto?> GetDetailsAsync(Slug slug, CancellationToken cancellationToken)
    {
        await using var db = await factory.CreateDbContextAsync(cancellationToken);
        var style = await db.Styles.AsNoTracking().FirstOrDefaultAsync(s => s.Slug == slug, cancellationToken);
        if (style is null)
        {
            return null;
        }

        var katas = (await db.Katas.AsNoTracking().Where(k => k.StyleId == style.Id).ToListAsync(cancellationToken))
            .OrderBy(k => k.LearningOrder)
            .Select(k => k.ToSummary(style))
            .ToList();

        PersonRefDto? founder = null;
        if (style.FounderSlug is { } founderSlug)
        {
            var masterSlug = Slug.From(founderSlug);
            var master = await db.Masters.AsNoTracking().FirstOrDefaultAsync(m => m.Slug == masterSlug, cancellationToken);
            founder = master is null ? null : new PersonRefDto(master.Slug.Value, master.Name.Romaji);
        }

        var styleSlug = style.Slug.Value;
        var events = await db.HistoryEvents.AsNoTracking().Where(e => e.StyleSlug == styleSlug).ToListAsync(cancellationToken);

        var sourceIds = style.Citations.Select(c => c.SourceId)
            .Concat(events.SelectMany(e => e.Citations.Select(c => c.SourceId)))
            .Distinct()
            .ToList();
        var sources = await db.Sources.AsNoTracking().Where(s => sourceIds.Contains(s.Id)).ToDictionaryAsync(s => s.Id, cancellationToken);
        var masterSlugs = events.Where(e => e.MasterSlug is not null).Select(e => Slug.From(e.MasterSlug!)).Distinct().ToList();
        var masters = await db.Masters.AsNoTracking().Where(m => masterSlugs.Contains(m.Slug)).ToDictionaryAsync(m => m.Slug.Value, cancellationToken);
        var history = events.OrderBy(e => e.Year).ThenBy(e => e.Title).Select(e => e.ToDto(masters, sources)).ToList();

        return new StyleDetailsDto(style.Slug.Value, style.Name.ToDto(), style.Founder, founder, style.Description,
            style.Lineage, style.Origin, style.KataNote, style.Traits, katas, style.Citations.ToDtos(sources), style.ReviewStatus, history);
    }
}
