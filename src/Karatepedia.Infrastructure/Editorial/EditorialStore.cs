using Karatepedia.Application.Features.Editorial;
using Karatepedia.Domain.Common;
using Karatepedia.Domain.Editorial;
using Karatepedia.Domain.Glossary;
using Karatepedia.Domain.Philosophy;
using Karatepedia.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Karatepedia.Infrastructure.Editorial;

/// <summary>
/// Fluxo editorial sobre todos os tipos de conteúdo citado. Cada tipo é descrito uma vez
/// (como achar, como nomear, onde fica no site); o resto do código não precisa saber qual é.
/// </summary>
internal sealed class EditorialStore(IDbContextFactory<KaratepediaDbContext> factory) : IEditorialStore
{
    private static readonly IReadOnlyDictionary<ContentType, IContentDescriptor> Descriptors = new IContentDescriptor[]
    {
        Describe(ContentType.Kata, db => db.Katas, k => k.Name.Romaji, k => $"/katas/{k.Slug}"),
        Describe(ContentType.Technique, db => db.Techniques, t => t.Name.Romaji, t => $"/tecnicas/{t.Slug}"),
        Describe(ContentType.Kihon, db => db.KihonDrills, d => d.Title, d => $"/kihon#{d.Slug}"),
        Describe(ContentType.Master, db => db.Masters, m => m.Name.Romaji, m => $"/mestres/{m.Slug}"),
        Describe(ContentType.History, db => db.HistoryEvents, h => $"{h.Year} · {h.Title}", h => $"/historia#evento-{h.Id:N}"),
        Describe(ContentType.Precept, db => db.Precepts, PreceptTitle, p => $"/filosofia#{p.Set.ToString().ToLowerInvariant()}"),
        Describe(ContentType.Grading, db => db.GradingRanks, g => $"{g.Rank} ({g.Organization})", _ => "/graduacao"),
        Describe(ContentType.Glossary, db => db.GlossaryTerms, g => g.Term.Romaji, g => g.Category.IsBodyWeapon() ? $"/armas-naturais#{g.Slug}" : $"/glossario#{g.Slug}"),
        Describe(ContentType.Style, db => db.Styles, s => s.Name.Romaji, s => $"/estilos/{s.Slug}"),
        Describe(ContentType.Competition, db => db.CompetitionRules, r => r.Title, r => $"/regras#{r.Slug}"),
        Describe(ContentType.Kumite, db => db.KumiteForms, f => f.Name.Romaji, f => $"/kumite#{f.Slug}"),
    }.ToDictionary(d => d.Type);

    public async Task<EditableContent?> FindAsync(ContentType type, Guid id, CancellationToken cancellationToken)
    {
        await using var db = await factory.CreateDbContextAsync(cancellationToken);
        var item = await Descriptors[type].FindAsync(db, id, cancellationToken);
        return item is null ? null : new EditableContent(type, id, item.Title, item.Content);
    }

    public async Task SaveAsync(EditableContent content, EditorialEvent editorialEvent, CancellationToken cancellationToken)
    {
        await using var db = await factory.CreateDbContextAsync(cancellationToken);
        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);

        await Descriptors[content.Type].UpdateStatusAsync(
            db, content.Id, content.Content.ReviewStatus, content.Content.ReviewedBy, cancellationToken);
        db.EditorialEvents.Add(editorialEvent);
        await db.SaveChangesAsync(cancellationToken);

        await transaction.CommitAsync(cancellationToken);
    }

    public async Task<ReviewItemDto?> GetAsync(ContentType type, Guid id, CancellationToken cancellationToken)
    {
        await using var db = await factory.CreateDbContextAsync(cancellationToken);
        var item = await Descriptors[type].FindAsync(db, id, cancellationToken);
        if (item is null)
        {
            return null;
        }

        var last = await db.EditorialEvents.AsNoTracking()
            .Where(e => e.ContentId == id)
            .OrderByDescending(e => e.At)
            .FirstOrDefaultAsync(cancellationToken);

        return ToItem(item, last is null ? null : ToDto(last));
    }

    public async Task<IReadOnlyList<ReviewItemDto>> ListAsync(ContentType? type, ReviewStatus? status, CancellationToken cancellationToken)
    {
        await using var db = await factory.CreateDbContextAsync(cancellationToken);

        var items = new List<DescribedContent>();
        foreach (var descriptor in Descriptors.Values.Where(d => type is null || d.Type == type))
        {
            items.AddRange(await descriptor.ListAsync(db, status, cancellationToken));
        }

        var ids = items.Select(i => i.Content.Id).ToHashSet();
        var lastEvents = (await db.EditorialEvents.AsNoTracking().ToListAsync(cancellationToken))
            .Where(e => ids.Contains(e.ContentId))
            .GroupBy(e => e.ContentId)
            .ToDictionary(g => g.Key, g => ToDto(g.MaxBy(e => e.At)!));

        return [.. items.Select(i => ToItem(i, lastEvents.GetValueOrDefault(i.Content.Id)))];
    }

    public async Task<IReadOnlyList<EditorialEventDto>> HistoryAsync(ContentType? type, Guid? contentId, int take, CancellationToken cancellationToken)
    {
        await using var db = await factory.CreateDbContextAsync(cancellationToken);
        var query = db.EditorialEvents.AsNoTracking();
        if (type is not null)
        {
            query = query.Where(e => e.ContentType == type);
        }

        if (contentId is not null)
        {
            query = query.Where(e => e.ContentId == contentId);
        }

        var events = await query.OrderByDescending(e => e.At).Take(take).ToListAsync(cancellationToken);
        return [.. events.Select(ToDto)];
    }

    public async Task<IReadOnlyList<StatusCountDto>> CountsAsync(CancellationToken cancellationToken)
    {
        await using var db = await factory.CreateDbContextAsync(cancellationToken);
        var counts = new List<StatusCountDto>();
        foreach (var descriptor in Descriptors.Values)
        {
            counts.AddRange(await descriptor.CountAsync(db, cancellationToken));
        }

        return counts;
    }

    private static ReviewItemDto ToItem(DescribedContent i, EditorialEventDto? last) =>
        new(i.Type, i.Content.Id, i.Title, i.Url, i.Content.ReviewStatus, i.Content.Citations.Count, i.Content.ReviewedBy, last);

    private static EditorialEventDto ToDto(EditorialEvent e) =>
        new(e.Id, e.ContentType, e.ContentId, e.ContentTitle, e.Action, e.ResultingStatus, e.UserName, e.At, e.Comment);

    private static string PreceptTitle(Precept p) =>
        $"{(p.Set == PreceptSet.DojoKun ? "Dōjō Kun" : "Nijū Kun")} {p.Number} · {p.Romaji}";

    private static ContentDescriptor<T> Describe<T>(
        ContentType type, Func<KaratepediaDbContext, DbSet<T>> set, Func<T, string> title, Func<T, string> url)
        where T : CitedContent => new(type, set, title, url);

    private sealed record DescribedContent(ContentType Type, CitedContent Content, string Title, string Url);

    private interface IContentDescriptor
    {
        ContentType Type { get; }

        Task<DescribedContent?> FindAsync(KaratepediaDbContext db, Guid id, CancellationToken ct);

        Task<IReadOnlyList<DescribedContent>> ListAsync(KaratepediaDbContext db, ReviewStatus? status, CancellationToken ct);

        Task<IReadOnlyList<StatusCountDto>> CountAsync(KaratepediaDbContext db, CancellationToken ct);

        Task UpdateStatusAsync(KaratepediaDbContext db, Guid id, ReviewStatus status, string? reviewedBy, CancellationToken ct);
    }

    private sealed class ContentDescriptor<T>(
        ContentType type, Func<KaratepediaDbContext, DbSet<T>> set, Func<T, string> title, Func<T, string> url)
        : IContentDescriptor
        where T : CitedContent
    {
        public ContentType Type => type;

        public async Task<DescribedContent?> FindAsync(KaratepediaDbContext db, Guid id, CancellationToken ct)
        {
            var entity = await set(db).AsNoTracking().FirstOrDefaultAsync(e => e.Id == id, ct);
            return entity is null ? null : Describe(entity);
        }

        public async Task<IReadOnlyList<DescribedContent>> ListAsync(KaratepediaDbContext db, ReviewStatus? status, CancellationToken ct)
        {
            var query = set(db).AsNoTracking();
            if (status is not null)
            {
                query = query.Where(e => e.ReviewStatus == status);
            }

            return [.. (await query.ToListAsync(ct)).Select(Describe).OrderBy(d => d.Title, StringComparer.CurrentCulture)];
        }

        public async Task<IReadOnlyList<StatusCountDto>> CountAsync(KaratepediaDbContext db, CancellationToken ct) =>
            [.. (await set(db).GroupBy(e => e.ReviewStatus).Select(g => new { g.Key, Count = g.Count() }).ToListAsync(ct))
                .Select(g => new StatusCountDto(type, g.Key, g.Count))];

        public Task UpdateStatusAsync(KaratepediaDbContext db, Guid id, ReviewStatus status, string? reviewedBy, CancellationToken ct) =>
            set(db).Where(e => e.Id == id).ExecuteUpdateAsync(s => s
                .SetProperty(e => e.ReviewStatus, status)
                .SetProperty(e => e.ReviewedBy, reviewedBy), ct);

        private DescribedContent Describe(T entity) => new(type, entity, title(entity), url(entity));
    }
}
