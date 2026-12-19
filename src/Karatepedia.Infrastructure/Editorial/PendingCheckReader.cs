using Karatepedia.Application.Features.Editorial;
using Karatepedia.Domain.Editorial;
using Karatepedia.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Karatepedia.Infrastructure.Editorial;

/// <summary>
/// Junta os avisos "Conferir" espalhados pelo conteúdo: na descrição da kata (contagem divergente),
/// nas notas do passo a passo, no aviso das regras de competição e nas divergências da linha do tempo.
/// </summary>
internal sealed class PendingCheckReader(IDbContextFactory<KaratepediaDbContext> factory) : IPendingCheckReader
{
    private const string Marker = "conferir";

    public async Task<IReadOnlyList<PendingCheckDto>> ListAsync(CancellationToken cancellationToken)
    {
        await using var db = await factory.CreateDbContextAsync(cancellationToken);
        var checks = new List<PendingCheckDto>();

        foreach (var kata in await db.Katas.AsNoTracking().ToListAsync(cancellationToken))
        {
            var url = $"/katas/{kata.Slug}";
            var count = Excerpt(kata.Description);
            if (count is not null)
            {
                checks.Add(new(PendingCheckKind.KataCount, ContentType.Kata, kata.Name.Romaji, count, url));
            }

            var flagged = kata.Movements
                .Where(m => m.Notes?.Contains(Marker, StringComparison.OrdinalIgnoreCase) == true)
                .Select(m => m.Number)
                .Order()
                .ToList();
            if (flagged.Count > 0)
            {
                var label = flagged.Count == 1 ? "1 movimento a conferir" : $"{flagged.Count} movimentos a conferir";
                checks.Add(new(PendingCheckKind.StepByStep, ContentType.Kata, kata.Name.Romaji, $"{label}: {string.Join(", ", flagged)}.", url));
            }
        }

        foreach (var rule in await db.CompetitionRules.AsNoTracking().Where(r => r.Note != null).ToListAsync(cancellationToken))
        {
            checks.Add(new(PendingCheckKind.CompetitionRule, ContentType.Competition, rule.Title, rule.Note!, $"/regras#{rule.Slug}"));
        }

        foreach (var form in await db.KumiteForms.AsNoTracking().Where(f => f.Note != null).ToListAsync(cancellationToken))
        {
            checks.Add(new(PendingCheckKind.Kumite, ContentType.Kumite, form.Name.Romaji, form.Note!, $"/kumite#{form.Slug}"));
        }

        foreach (var e in await db.HistoryEvents.AsNoTracking().Where(h => h.Note != null).ToListAsync(cancellationToken))
        {
            var url = e.StyleSlug is null ? $"/historia#evento-{e.Id:N}" : $"/estilos/{e.StyleSlug}";
            checks.Add(new(PendingCheckKind.History, ContentType.History, $"{e.Year} · {e.Title}", e.Note!, url));
        }

        return [.. checks.OrderBy(c => c.Kind).ThenBy(c => c.Title, StringComparer.CurrentCulture)];
    }

    /// <summary>A frase do aviso, a partir de "Conferir", ou nulo se o texto não tem aviso.</summary>
    private static string? Excerpt(string text)
    {
        var start = text.IndexOf(Marker, StringComparison.OrdinalIgnoreCase);
        if (start < 0)
        {
            return null;
        }

        var end = text.IndexOf(". ", start, StringComparison.Ordinal);
        return (end < 0 ? text[start..] : text[start..(end + 1)]).Trim();
    }
}
