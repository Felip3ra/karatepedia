using Karatepedia.Application.Abstractions;
using Karatepedia.Domain.Glossary;
using Mediator;

namespace Karatepedia.Application.Features.Study;

/// <summary>Baralhos de estudo. Todos saem do conteúdo da enciclopédia, que já tem fontes citadas.</summary>
public enum StudyDeck
{
    Glossary = 1,
    Techniques,
    Katas,
    Counting,
}

/// <summary>
/// Uma carta: frente (termo em japonês), verso (significado) e um detalhe.
/// O Id é estável ("deck:slug") para o progresso salvo no navegador continuar valendo.
/// </summary>
public sealed record StudyCard(
    string Id,
    StudyDeck Deck,
    string Term,
    string Kanji,
    string Meaning,
    string Detail,
    string Url);

public sealed record ListStudyCardsQuery(StudyDeck? Deck = null) : IQuery<IReadOnlyList<StudyCard>>, ICacheableQuery
{
    public string CacheKey => $"study:cards:{Deck?.ToString() ?? "all"}";

    public TimeSpan CacheDuration => TimeSpan.FromMinutes(30);
}

internal sealed class ListStudyCardsHandler(
    IGlossaryReadRepository glossary,
    ITechniqueReadRepository techniques,
    IKataReadRepository katas) : IQueryHandler<ListStudyCardsQuery, IReadOnlyList<StudyCard>>
{
    public async ValueTask<IReadOnlyList<StudyCard>> Handle(ListStudyCardsQuery query, CancellationToken cancellationToken)
    {
        var cards = new List<StudyCard>();
        bool Wants(StudyDeck deck) => query.Deck is null || query.Deck == deck;

        if (Wants(StudyDeck.Glossary) || Wants(StudyDeck.Counting))
        {
            foreach (var t in (await glossary.ListAsync(cancellationToken)).Terms)
            {
                var deck = t.Category == GlossaryCategory.Counting ? StudyDeck.Counting : StudyDeck.Glossary;
                if (Wants(deck))
                {
                    cards.Add(new StudyCard($"{Key(deck)}:{t.Slug}", deck, t.Term.Romaji, t.Term.Kanji, t.Term.Translation,
                        t.Definition, $"/glossario#{t.Slug}"));
                }
            }
        }

        if (Wants(StudyDeck.Techniques))
        {
            cards.AddRange((await techniques.ListAsync(null, cancellationToken)).Select(t => new StudyCard(
                $"tecnica:{t.Slug}", StudyDeck.Techniques, t.Name.Romaji, t.Name.Kanji, t.Name.Translation, t.Summary,
                $"/tecnicas/{t.Slug}")));
        }

        if (Wants(StudyDeck.Katas))
        {
            cards.AddRange((await katas.ListAsync(null, null, cancellationToken)).Select(k => new StudyCard(
                $"kata:{k.Slug}", StudyDeck.Katas, k.Romaji, k.Kanji, k.Meaning,
                k.MovementCount > 0 ? $"{k.StyleName} · {k.MovementCount} movimentos." : $"{k.StyleName}.", $"/katas/{k.Slug}")));
        }

        return cards;
    }

    private static string Key(StudyDeck deck) => deck == StudyDeck.Counting ? "contagem" : "glossario";
}
