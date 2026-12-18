using Karatepedia.Application.Abstractions;
using Karatepedia.Application.Features.Katas;
using Karatepedia.Application.Features.Roulette;
using Karatepedia.Application.Features.Study;
using Karatepedia.Domain.Common;
using Karatepedia.Domain.Katas;

namespace Karatepedia.UnitTests.Application;

public sealed class StudyTests
{
    private static readonly DateOnly Today = new(2026, 12, 18);

    /// <summary>Aleatoriedade previsível: devolve os valores na ordem, repetindo o último.</summary>
    private sealed class ScriptedRandom(params int[] values) : IRandomProvider
    {
        private int _i;

        public int Next(int maxExclusive) => Math.Min(values[Math.Min(_i++, values.Length - 1)], maxExclusive - 1);
    }

    private static StudyCard Card(string id, StudyDeck deck = StudyDeck.Glossary, string? meaning = null) =>
        new(id, deck, id.ToUpperInvariant(), "字", meaning ?? $"sentido de {id}", "detalhe", $"/x#{id}");

    // ---------- Quiz ----------

    [Fact]
    public void Quiz_has_four_distinct_options_with_the_right_answer()
    {
        var cards = Enumerable.Range(1, 8).Select(i => Card($"t{i}")).ToList();

        var questions = QuizGenerator.Generate(cards, 5, new Random(7).Adapter()).Value;

        Assert.Equal(5, questions.Count);
        Assert.All(questions, q =>
        {
            Assert.Equal(QuizGenerator.OptionCount, q.Options.Distinct().Count());
            Assert.InRange(q.CorrectIndex, 0, 3);
        });
    }

    [Fact]
    public void Quiz_distractors_come_from_the_same_deck()
    {
        var cards = Enumerable.Range(1, 4).Select(i => Card($"g{i}"))
            .Concat(Enumerable.Range(1, 4).Select(i => Card($"k{i}", StudyDeck.Katas)))
            .ToList();

        var questions = QuizGenerator.Generate(cards, 8, new Random(3).Adapter()).Value;

        foreach (var q in questions.Where(q => q.Kind != QuestionKind.TermToMeaning))
        {
            var prefix = q.Deck == StudyDeck.Katas ? "K" : "G";
            Assert.All(q.Options, o => Assert.StartsWith(prefix, o, StringComparison.Ordinal));
        }
    }

    [Fact]
    public void Quiz_skips_questions_whose_answers_would_repeat()
    {
        // Quatro cartas com o mesmo significado: perguntar o significado não tem alternativas distintas.
        var cards = Enumerable.Range(1, 4).Select(i => Card($"t{i}", meaning: "igual")).ToList();

        var questions = QuizGenerator.Generate(cards, 4, new ScriptedRandom(0)).Value;

        Assert.All(questions, q => Assert.NotEqual(QuestionKind.TermToMeaning, q.Kind));
    }

    [Fact]
    public void Quiz_needs_at_least_four_cards_in_a_deck() =>
        Assert.Equal(QuizGenerator.NotEnoughCards, QuizGenerator.Generate([Card("a"), Card("b")], 5, new ScriptedRandom(0)).Error);

    // ---------- Leitner ----------

    [Fact]
    public void Right_answers_climb_boxes_and_wait_longer()
    {
        var p1 = Leitner.Answer(null, correct: true, Today);
        var p2 = Leitner.Answer(p1, correct: true, Today);

        Assert.Equal((2, Today.AddDays(1)), (p1.Box, p1.Due));
        Assert.Equal((3, Today.AddDays(3)), (p2.Box, p2.Due));
    }

    [Fact]
    public void Wrong_answer_goes_back_to_box_one_for_today()
    {
        var progress = Leitner.Answer(new CardProgress(4, Today), correct: false, Today);

        Assert.Equal(new CardProgress(1, Today), progress);
    }

    [Fact]
    public void Box_never_passes_the_last_one() =>
        Assert.Equal(Leitner.MaxBox, Leitner.Answer(new CardProgress(Leitner.MaxBox, Today), true, Today).Box);

    [Fact]
    public void Due_cards_are_new_or_overdue_lowest_box_first()
    {
        var cards = new[] { Card("novo"), Card("vencido"), Card("futuro"), Card("caixa1") };
        var progress = new Dictionary<string, CardProgress>
        {
            ["vencido"] = new(3, Today.AddDays(-2)),
            ["futuro"] = new(4, Today.AddDays(5)),
            ["caixa1"] = new(1, Today),
        };

        var due = Leitner.DueCards(cards, progress, Today, 10);

        Assert.Equal(["novo", "caixa1", "vencido"], due.Select(c => c.Id));
    }

    // ---------- Diário ----------

    private static TrainingEntry Entry(DateOnly date, int minutes = 60, params string[] katas) =>
        new(Guid.NewGuid().ToString("N"), date, minutes, [TrainingFocus.Kata], katas, 3, null);

    [Fact]
    public void Stats_count_the_last_30_days_and_kata_practice()
    {
        var entries = new[]
        {
            Entry(Today, 90, "heian-shodan", "heian-nidan"),
            Entry(Today.AddDays(-3), 60, "heian-shodan"),
            Entry(Today.AddDays(-45), 60, "tekki-shodan"),
        };

        var stats = TrainingDiary.Stats(entries, Today);

        Assert.Equal(2, stats.SessionsLast30Days);
        Assert.Equal(150, stats.MinutesLast30Days);
        Assert.Equal(new KataPractice("heian-shodan", 2, Today), stats.KataPractice[0]);
        Assert.Equal(3, stats.FocusCounts[TrainingFocus.Kata]);
    }

    [Fact]
    public void Week_streak_counts_consecutive_weeks_and_tolerates_an_empty_current_week()
    {
        // 18/12/2026 é sexta. Treinos nas duas semanas anteriores, nenhum nesta.
        var entries = new[] { Entry(Today.AddDays(-7)), Entry(Today.AddDays(-14)), Entry(Today.AddDays(-35)) };

        Assert.Equal(2, TrainingDiary.WeekStreak(entries, Today));
    }

    [Fact]
    public void Practice_counts_one_per_session_even_if_repeated()
    {
        var counts = TrainingDiary.PracticeCounts([Entry(Today, 60, "jion", "jion"), Entry(Today, 60, "JION")]);

        Assert.Equal(2, counts["jion"]);
    }

    // ---------- Roleta ponderada ----------

    private static KataSummaryDto Kata(string slug) => new(slug, slug, "", "", KataGroup.Heian, 1, 20, false, ReviewStatus.PendingReview, "shotokan", "Shotokan");

    [Fact]
    public void Least_practiced_kata_gets_the_biggest_weight()
    {
        var pool = new[] { Kata("a"), Kata("b"), Kata("c") };
        var counts = new Dictionary<string, int> { ["a"] = 4, ["b"] = 1 };

        Assert.Equal([1, 4, 5], WeightedDrawStrategy.Weights(pool, counts));
    }

    [Fact]
    public void Weighted_draw_follows_the_weights()
    {
        var pool = new[] { Kata("a"), Kata("b") };
        var counts = new Dictionary<string, int> { ["a"] = 3 };
        var strategy = new WeightedDrawStrategy();

        // Pesos: a = 1, b = 4. Bilhete 0 cai em "a"; bilhetes 1 a 4 caem em "b".
        Assert.Equal("a", strategy.Draw(new(pool, new HashSet<string>(), 1, new ScriptedRandom(0), counts)).Value.Drawn[0].Slug);
        Assert.Equal("b", strategy.Draw(new(pool, new HashSet<string>(), 1, new ScriptedRandom(1), counts)).Value.Drawn[0].Slug);
    }
}

internal static class RandomExtensions
{
    private sealed class SystemRandom(Random random) : IRandomProvider
    {
        public int Next(int maxExclusive) => random.Next(maxExclusive);
    }

    public static IRandomProvider Adapter(this Random random) => new SystemRandom(random);
}
