using Karatepedia.Application.Abstractions;
using Karatepedia.Application.Common;
using Karatepedia.Application.Features.Competition;
using Karatepedia.Application.Features.Glossary;
using Karatepedia.Application.Features.Grading;
using Karatepedia.Application.Features.History;
using Karatepedia.Application.Features.Kumite;
using Karatepedia.Application.Features.Masters;
using Karatepedia.Application.Features.Philosophy;
using Karatepedia.Domain.Common;
using Karatepedia.Domain.Glossary;
using Karatepedia.Domain.History;
using Karatepedia.Domain.Masters;
using Karatepedia.Domain.Philosophy;
using Karatepedia.Domain.Sources;
using Microsoft.EntityFrameworkCore;

namespace Karatepedia.Infrastructure.Persistence.Repositories;

internal static class PersonRefs
{
    /// <summary>Resolve um professor: se for o slug de um mestre do catálogo vira link, senão fica só o nome.</summary>
    public static PersonRefDto Resolve(string teacher, IReadOnlyDictionary<string, Master> masters) =>
        masters.TryGetValue(teacher, out var m) ? new PersonRefDto(m.Slug.Value, m.Name.Romaji) : new PersonRefDto(null, teacher);

    public static HistoryEventDto ToDto(this HistoryEvent e, IReadOnlyDictionary<string, Master> masters, IReadOnlyDictionary<Guid, Source> sources) =>
        new(
            e.Id,
            e.Year,
            e.DateLabel ?? e.Year.ToString(System.Globalization.CultureInfo.InvariantCulture),
            e.Era,
            e.Title,
            e.Description,
            e.MasterSlug is null ? null : Resolve(e.MasterSlug, masters),
            e.Note,
            e.ReviewStatus,
            e.Citations.ToDtos(sources));
}

internal sealed class MasterReadRepository(IDbContextFactory<KaratepediaDbContext> factory) : IMasterReadRepository
{
    public async Task<IReadOnlyList<MasterSummaryDto>> ListAsync(CancellationToken cancellationToken)
    {
        await using var db = await factory.CreateDbContextAsync(cancellationToken);
        var masters = await db.Masters.AsNoTracking().ToListAsync(cancellationToken);
        var bySlug = masters.ToDictionary(m => m.Slug.Value);

        return masters
            .OrderBy(m => m.Era).ThenBy(m => m.Order)
            .Select(m => new MasterSummaryDto(
                m.Slug.Value,
                m.Name.ToDto(),
                m.Era,
                m.Order,
                m.BirthYear,
                m.DeathYear,
                m.Role,
                m.Teachers.Select(t => PersonRefs.Resolve(t, bySlug)).ToList(),
                m.ReviewStatus,
                PictureDto.From(m.Picture)))
            .ToList();
    }

    public async Task<MasterDetailsDto?> GetDetailsAsync(Slug slug, CancellationToken cancellationToken)
    {
        await using var db = await factory.CreateDbContextAsync(cancellationToken);
        var masters = await db.Masters.AsNoTracking().ToListAsync(cancellationToken);
        var master = masters.FirstOrDefault(m => m.Slug == slug);
        if (master is null)
        {
            return null;
        }

        var bySlug = masters.ToDictionary(m => m.Slug.Value);
        var sources = await db.Sources.AsNoTracking().ToDictionaryAsync(s => s.Id, cancellationToken);

        // Caminho inverso da linhagem: quem aprendeu com este mestre.
        var students = masters
            .Where(m => m.Teachers.Contains(master.Slug.Value))
            .OrderBy(m => m.Era).ThenBy(m => m.Order)
            .Select(m => new PersonRefDto(m.Slug.Value, m.Name.Romaji))
            .ToList();

        var slugValue = master.Slug.Value;
        var events = await db.HistoryEvents.AsNoTracking().Where(e => e.MasterSlug == slugValue).ToListAsync(cancellationToken);

        return new MasterDetailsDto(
            master.Slug.Value,
            master.Name.ToDto(),
            master.Era,
            master.BirthYear,
            master.DeathYear,
            master.Birthplace,
            master.Role,
            master.Summary,
            master.DateNote,
            master.Highlights,
            master.Teachers.Select(t => PersonRefs.Resolve(t, bySlug)).ToList(),
            students,
            events.OrderBy(e => e.Year).Select(e => e.ToDto(bySlug, sources)).ToList(),
            master.ReviewStatus,
            master.Citations.ToDtos(sources),
            PictureDto.From(master.Picture));
    }
}

internal sealed class HistoryReadRepository(IDbContextFactory<KaratepediaDbContext> factory) : IHistoryReadRepository
{
    public async Task<IReadOnlyList<HistoryEventDto>> ListAsync(CancellationToken cancellationToken)
    {
        await using var db = await factory.CreateDbContextAsync(cancellationToken);
        var events = await db.HistoryEvents.AsNoTracking().Where(e => e.StyleSlug == null).ToListAsync(cancellationToken);
        var masters = await db.Masters.AsNoTracking().ToDictionaryAsync(m => m.Slug.Value, cancellationToken);
        var sources = await db.Sources.AsNoTracking().ToDictionaryAsync(s => s.Id, cancellationToken);

        return events.OrderBy(e => e.Year).ThenBy(e => e.Title).Select(e => e.ToDto(masters, sources)).ToList();
    }
}

internal sealed class PhilosophyReadRepository(IDbContextFactory<KaratepediaDbContext> factory) : IPhilosophyReadRepository
{
    public async Task<IReadOnlyList<PreceptSetDto>> ListAsync(PreceptSet? set, CancellationToken cancellationToken)
    {
        await using var db = await factory.CreateDbContextAsync(cancellationToken);
        var query = db.Precepts.AsNoTracking();
        if (set is not null)
        {
            query = query.Where(p => p.Set == set);
        }

        var precepts = await query.ToListAsync(cancellationToken);
        var sources = await db.Sources.AsNoTracking().ToDictionaryAsync(s => s.Id, cancellationToken);

        return precepts
            .GroupBy(p => p.Set)
            .OrderBy(g => g.Key)
            .Select(g => new PreceptSetDto(
                g.Key,
                g.OrderBy(p => p.Number)
                    .Select(p => new PreceptDto(p.Set, p.Number, p.Japanese, p.Romaji, p.Translation, p.Explanation, p.ReviewStatus))
                    .ToList(),
                g.SelectMany(p => p.Citations).DistinctBy(c => (c.SourceId, c.Locator)).ToDtos(sources)))
            .ToList();
    }
}

internal sealed class GradingReadRepository(IDbContextFactory<KaratepediaDbContext> factory) : IGradingReadRepository
{
    public async Task<IReadOnlyList<GradingSyllabusDto>> ListAsync(CancellationToken cancellationToken)
    {
        await using var db = await factory.CreateDbContextAsync(cancellationToken);
        var ranks = await db.GradingRanks.AsNoTracking().ToListAsync(cancellationToken);
        var katas = await db.Katas.AsNoTracking().ToDictionaryAsync(k => k.Slug.Value, k => k.Name.Romaji, cancellationToken);
        var sources = await db.Sources.AsNoTracking().ToDictionaryAsync(s => s.Id, cancellationToken);

        return ranks
            .GroupBy(r => r.Organization)
            .OrderBy(g => g.Key)
            .Select(g => new GradingSyllabusDto(
                g.Key,
                g.OrderBy(r => r.Order)
                    .Select(r => new GradingRankDto(
                        r.Order,
                        r.Rank,
                        r.IsDan,
                        r.Katas.Select(k => katas.TryGetValue(k, out var name) ? new KataRefDto(k, name) : new KataRefDto(null, k)).ToList(),
                        r.Kumite,
                        r.Notes))
                    .ToList(),
                g.Min(r => r.ReviewStatus),
                g.SelectMany(r => r.Citations).DistinctBy(c => (c.SourceId, c.Locator)).ToDtos(sources)))
            .ToList();
    }
}

internal sealed class GlossaryReadRepository(IDbContextFactory<KaratepediaDbContext> factory) : IGlossaryReadRepository
{
    public Task<GlossaryDto> ListAsync(CancellationToken cancellationToken) =>
        ListAsync(Enum.GetValues<GlossaryCategory>().ToHashSet(), cancellationToken);

    public async Task<GlossaryDto> ListAsync(IReadOnlySet<GlossaryCategory> categories, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(categories);
        await using var db = await factory.CreateDbContextAsync(cancellationToken);
        var wanted = categories.ToList();
        var terms = await db.GlossaryTerms.AsNoTracking().Where(t => wanted.Contains(t.Category)).ToListAsync(cancellationToken);
        var sources = await db.Sources.AsNoTracking().ToDictionaryAsync(s => s.Id, cancellationToken);

        return new GlossaryDto(
            terms
                .OrderBy(t => t.Category).ThenBy(t => t.Order)
                .Select(t => new GlossaryTermDto(t.Slug.Value, t.Term.ToDto(), t.Category, t.Order, t.Definition, t.SeeAlso, t.ReviewStatus))
                .ToList(),
            terms.SelectMany(t => t.Citations).DistinctBy(c => (c.SourceId, c.Locator)).ToDtos(sources));
    }
}

internal sealed class CompetitionReadRepository(IDbContextFactory<KaratepediaDbContext> factory) : ICompetitionReadRepository
{
    public async Task<CompetitionRulesDto> GetAsync(CancellationToken cancellationToken)
    {
        await using var db = await factory.CreateDbContextAsync(cancellationToken);
        var rules = await db.CompetitionRules.AsNoTracking().ToListAsync(cancellationToken);
        var comparison = await db.RuleComparisons.AsNoTracking().OrderBy(c => c.Order).ToListAsync(cancellationToken);
        var sources = await db.Sources.AsNoTracking().ToDictionaryAsync(s => s.Id, cancellationToken);

        var books = rules
            .GroupBy(r => r.Book)
            .OrderBy(g => g.Key)
            .Select(g => new RuleBookDto(
                g.Key,
                g.OrderBy(r => r.Order)
                    .Select(r => new CompetitionRuleDto(r.Slug.Value, r.Book, r.Topic, r.Title, r.Summary, r.Points, r.Note, r.ReviewStatus))
                    .ToList(),
                g.SelectMany(r => r.Citations).DistinctBy(c => (c.SourceId, c.Locator)).ToDtos(sources)))
            .ToList();

        var statuses = rules.Select(r => r.ReviewStatus).Concat(comparison.Select(c => c.ReviewStatus)).ToList();
        return new CompetitionRulesDto(
            books,
            comparison.Select(c => new RuleComparisonDto(c.Aspect, c.Wkf, c.Jka)).ToList(),
            comparison.SelectMany(c => c.Citations).DistinctBy(c => (c.SourceId, c.Locator)).ToDtos(sources),
            statuses.Count == 0 ? ReviewStatus.Draft : statuses.Min());
    }
}

internal sealed class KumiteReadRepository(IDbContextFactory<KaratepediaDbContext> factory) : IKumiteReadRepository
{
    public async Task<KumiteDto> GetAsync(CancellationToken cancellationToken)
    {
        await using var db = await factory.CreateDbContextAsync(cancellationToken);
        var forms = await db.KumiteForms.AsNoTracking().OrderBy(f => f.Order).ToListAsync(cancellationToken);
        var requirements = await db.KumiteRequirements.AsNoTracking().OrderBy(r => r.Order).ToListAsync(cancellationToken);
        var sources = await db.Sources.AsNoTracking().ToDictionaryAsync(s => s.Id, cancellationToken);

        var citations = forms.SelectMany(f => f.Citations).Concat(requirements.SelectMany(r => r.Citations))
            .DistinctBy(c => (c.SourceId, c.Locator)).ToDtos(sources);
        var statuses = forms.Select(f => f.ReviewStatus).Concat(requirements.Select(r => r.ReviewStatus)).ToList();

        return new KumiteDto(
            forms.Select(f => new KumiteFormDto(f.Slug.Value, f.Name.ToDto(), f.Summary, f.Points, f.Note, f.ReviewStatus)).ToList(),
            requirements.Select(r => new KumiteRequirementDto(r.Level, r.FormSlug, r.Attacks, r.Note)).ToList(),
            citations,
            statuses.Count == 0 ? ReviewStatus.Draft : statuses.Min());
    }
}
