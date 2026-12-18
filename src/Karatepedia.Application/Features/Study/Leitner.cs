namespace Karatepedia.Application.Features.Study;

/// <summary>Progresso de uma carta: caixa de Leitner (1 a 5) e o dia em que volta a aparecer.</summary>
public sealed record CardProgress(int Box, DateOnly Due);

/// <summary>
/// Repetição espaçada pelo sistema de Leitner: acertou, a carta sobe de caixa e demora mais
/// a voltar; errou, volta para a caixa 1 e reaparece hoje.
/// </summary>
public static class Leitner
{
    public const int MaxBox = 5;

    /// <summary>Dias até a revisão, por caixa (1 = hoje).</summary>
    private static readonly int[] Intervals = [0, 0, 1, 3, 7, 14];

    public static CardProgress Answer(CardProgress? current, bool correct, DateOnly today)
    {
        var box = correct ? Math.Min((current?.Box ?? 1) + 1, MaxBox) : 1;
        return new CardProgress(box, today.AddDays(Intervals[box]));
    }

    /// <summary>Cartas para estudar hoje: novas e vencidas, as de caixa mais baixa primeiro.</summary>
    public static IReadOnlyList<StudyCard> DueCards(
        IReadOnlyList<StudyCard> cards, IReadOnlyDictionary<string, CardProgress> progress, DateOnly today, int limit) =>
        [.. cards
            .Select(c => (Card: c, Progress: progress.GetValueOrDefault(c.Id)))
            .Where(x => x.Progress is null || x.Progress.Due <= today)
            .OrderBy(x => x.Progress?.Box ?? 0)
            .ThenBy(x => x.Progress?.Due ?? DateOnly.MinValue)
            .Take(limit)
            .Select(x => x.Card)];

    /// <summary>Quantas cartas do baralho estão em cada caixa (0 = nunca estudada).</summary>
    public static int[] BoxCounts(IReadOnlyList<StudyCard> cards, IReadOnlyDictionary<string, CardProgress> progress)
    {
        var counts = new int[MaxBox + 1];
        foreach (var c in cards)
        {
            counts[progress.GetValueOrDefault(c.Id)?.Box ?? 0]++;
        }

        return counts;
    }
}
