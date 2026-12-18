using Karatepedia.Application.Abstractions;
using Karatepedia.Application.Features.Kihon;
using Karatepedia.Application.Features.Sources;
using Karatepedia.Application.Features.Techniques;
using Karatepedia.Application.Common;
using Karatepedia.Domain.Common;
using Karatepedia.Domain.Techniques;
using Microsoft.EntityFrameworkCore;

namespace Karatepedia.Infrastructure.Persistence.Repositories;

internal sealed class TechniqueReadRepository(IDbContextFactory<KaratepediaDbContext> factory) : ITechniqueReadRepository
{
    public async Task<IReadOnlyList<TechniqueSummaryDto>> ListAsync(TechniqueCategory? category, CancellationToken cancellationToken)
    {
        await using var db = await factory.CreateDbContextAsync(cancellationToken);
        var query = db.Techniques.AsNoTracking();
        if (category is not null)
        {
            query = query.Where(t => t.Category == category);
        }

        var techniques = await query.ToListAsync(cancellationToken);
        return techniques
            .OrderBy(t => t.Category).ThenBy(t => t.Name.Romaji)
            .Select(t => new TechniqueSummaryDto(t.Slug.Value, t.Name.ToDto(), t.Category, t.Summary, t.ReviewStatus, t.ContactSurface))
            .ToList();
    }

    public async Task<TechniqueDetailsDto?> GetDetailsAsync(Slug slug, CancellationToken cancellationToken)
    {
        await using var db = await factory.CreateDbContextAsync(cancellationToken);
        var technique = await db.Techniques.AsNoTracking().FirstOrDefaultAsync(t => t.Slug == slug, cancellationToken);
        if (technique is null)
        {
            return null;
        }

        var sourceIds = technique.Citations.Select(c => c.SourceId).ToList();
        var sources = await db.Sources.AsNoTracking().Where(s => sourceIds.Contains(s.Id)).ToDictionaryAsync(s => s.Id, cancellationToken);

        // Caminho inverso: em quais katas e kihon esta técnica aparece.
        var katas = await db.Katas.AsNoTracking().ToListAsync(cancellationToken);
        var usedInKatas = katas
            .Select(k => new { k, count = k.Movements.Count(m => m.TechniqueId == technique.Id || m.StanceId == technique.Id) })
            .Where(x => x.count > 0)
            .OrderBy(x => x.k.LearningOrder)
            .Select(x => new TechniqueUsageDto(x.k.Slug.Value, x.k.Name.Romaji, x.count))
            .ToList();

        var drills = await db.KihonDrills.AsNoTracking().ToListAsync(cancellationToken);
        var usedInKihon = drills
            .Select(d => new { d, count = d.Steps.Count(s => s.TechniqueId == technique.Id || s.StanceId == technique.Id) })
            .Where(x => x.count > 0)
            .OrderBy(x => x.d.Order)
            .Select(x => new TechniqueUsageDto(x.d.Slug.Value, x.d.Title, x.count))
            .ToList();

        return new TechniqueDetailsDto(
            technique.Slug.Value,
            technique.Name.ToDto(),
            technique.Category,
            technique.Summary,
            technique.ContactSurface,
            technique.StyleNote,
            technique.ExecutionSteps,
            technique.CommonErrors,
            technique.ReviewStatus,
            technique.Citations.ToDtos(sources),
            usedInKatas,
            usedInKihon,
            PictureDto.From(technique.Picture));
    }
}

internal sealed class KihonReadRepository(IDbContextFactory<KaratepediaDbContext> factory) : IKihonReadRepository
{
    public async Task<IReadOnlyList<KihonDrillDto>> ListAsync(CancellationToken cancellationToken)
    {
        await using var db = await factory.CreateDbContextAsync(cancellationToken);
        var drills = await db.KihonDrills.AsNoTracking().ToListAsync(cancellationToken);
        var techniques = await db.Techniques.AsNoTracking().ToDictionaryAsync(t => t.Id, cancellationToken);
        var sources = await db.Sources.AsNoTracking().ToDictionaryAsync(s => s.Id, cancellationToken);

        return drills
            .OrderBy(d => d.Order)
            .Select(d => new KihonDrillDto(
                d.Slug.Value,
                d.Title,
                d.Description,
                d.Level,
                d.Order,
                d.ReviewStatus,
                d.Steps.OrderBy(s => s.Order)
                    .Select(s => new KihonStepDto(s.Order, techniques[s.TechniqueId].ToRef(), techniques[s.StanceId].ToRef(), s.Movement, s.Repetitions, s.Notes))
                    .ToList(),
                d.Citations.ToDtos(sources)))
            .ToList();
    }
}

internal sealed class SourceReadRepository(IDbContextFactory<KaratepediaDbContext> factory) : ISourceReadRepository
{
    public async Task<IReadOnlyList<SourceDto>> ListAsync(CancellationToken cancellationToken)
    {
        await using var db = await factory.CreateDbContextAsync(cancellationToken);
        var sources = await db.Sources.AsNoTracking().ToListAsync(cancellationToken);
        return sources
            .OrderBy(s => s.Reliability).ThenBy(s => s.Author).ThenBy(s => s.Year)
            .Select(s => new SourceDto(s.Id, s.Title, s.Author, s.Kind, s.Reliability, s.Year, s.Publisher, s.Url, s.Notes))
            .ToList();
    }
}
