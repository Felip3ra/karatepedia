using Karatepedia.Application.Abstractions;
using Karatepedia.Application.Features.Search;
using Karatepedia.Domain.Glossary;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;

namespace Karatepedia.Infrastructure.Persistence.Repositories;

/// <summary>
/// Monta os documentos da busca a partir de todo o conteúdo publicado.
/// O conteúdo muda pouco, então o índice fica em cache por alguns minutos.
/// </summary>
internal sealed class SearchIndexSource(IDbContextFactory<KaratepediaDbContext> factory, IMemoryCache cache) : ISearchIndexSource
{
    private const string CacheKey = "search:index";
    private static readonly TimeSpan Lifetime = TimeSpan.FromMinutes(10);

    public async Task<IReadOnlyList<SearchDocument>> GetDocumentsAsync(CancellationToken cancellationToken) =>
        await cache.GetOrCreateAsync(CacheKey, async entry =>
        {
            entry.AbsoluteExpirationRelativeToNow = Lifetime;
            return await BuildAsync(cancellationToken);
        }) ?? [];

    private async Task<IReadOnlyList<SearchDocument>> BuildAsync(CancellationToken cancellationToken)
    {
        await using var db = await factory.CreateDbContextAsync(cancellationToken);
        var documents = new List<SearchDocument>();

        foreach (var k in await db.Katas.AsNoTracking().ToListAsync(cancellationToken))
        {
            documents.Add(new(SearchKind.Kata, k.Name.Romaji, Join(k.Name.Kanji, k.Name.Translation), $"/katas/{k.Slug}",
                $"{k.Description} {k.MovementCount} movimentos."));
        }

        foreach (var t in await db.Techniques.AsNoTracking().ToListAsync(cancellationToken))
        {
            documents.Add(new(SearchKind.Technique, t.Name.Romaji, Join(t.Name.Kanji, t.Name.Translation), $"/tecnicas/{t.Slug}",
                $"{t.Summary} {t.ContactSurface} {t.StyleNote}".Trim()));
        }

        foreach (var g in await db.GlossaryTerms.AsNoTracking().ToListAsync(cancellationToken))
        {
            documents.Add(new(SearchKind.Glossary, g.Term.Romaji, Join(g.Term.Kanji, g.Term.Translation), g.Category.PublicUrl(g.Slug.Value), g.Definition));
        }

        foreach (var m in await db.Masters.AsNoTracking().ToListAsync(cancellationToken))
        {
            documents.Add(new(SearchKind.Master, m.Name.Romaji, Join(m.Name.Kanji, m.Role), $"/mestres/{m.Slug}",
                $"{m.Summary} {string.Join(' ', m.Highlights)}"));
        }

        foreach (var d in await db.KihonDrills.AsNoTracking().ToListAsync(cancellationToken))
        {
            documents.Add(new(SearchKind.Kihon, d.Title, d.Level, $"/kihon#{d.Slug}", d.Description));
        }

        foreach (var e in await db.HistoryEvents.AsNoTracking().ToListAsync(cancellationToken))
        {
            documents.Add(new(SearchKind.History, e.Title, e.DateLabel ?? e.Year.ToString(System.Globalization.CultureInfo.InvariantCulture),
                $"/historia#evento-{e.Id:N}", e.Description));
        }

        var requirements = await db.KumiteRequirements.AsNoTracking().OrderBy(r => r.Order).ToListAsync(cancellationToken);
        foreach (var f in await db.KumiteForms.AsNoTracking().ToListAsync(cancellationToken))
        {
            var exam = requirements.Where(r => r.FormSlug == f.Slug.Value)
                .Select(r => $"No exame de {r.Level} (JKA): {string.Join(", ", r.Attacks)}.");
            documents.Add(new(SearchKind.Kihon, f.Name.Romaji, Join(f.Name.Kanji, f.Name.Translation), $"/kumite#{f.Slug}",
                $"{string.Join(' ', exam)} {f.Summary} {string.Join(' ', f.Points)}"));
        }

        foreach (var r in await db.CompetitionRules.AsNoTracking().ToListAsync(cancellationToken))
        {
            documents.Add(new(SearchKind.Competition, r.Title, r.Book == Domain.Competition.RuleBook.Wkf ? "Regras WKF" : "Regras JKA",
                $"/regras#{r.Slug}", $"{r.Summary} {string.Join(' ', r.Points)}"));
        }

        foreach (var p in await db.Precepts.AsNoTracking().ToListAsync(cancellationToken))
        {
            documents.Add(new(SearchKind.Philosophy, p.Translation, p.Japanese, $"/filosofia#{p.Set.ToString().ToLowerInvariant()}",
                $"{p.Romaji}. {p.Explanation}"));
        }

        return documents;
    }

    private static string Join(params string?[] parts) => string.Join(" · ", parts.Where(p => !string.IsNullOrWhiteSpace(p)));
}
