using Karatepedia.Application.Abstractions;
using Karatepedia.Application.Features.Katas;
using Karatepedia.Application.Features.Roulette;
using Karatepedia.Domain.Common;
using Karatepedia.Domain.Katas;

namespace Karatepedia.UnitTests.Application;

public sealed class DrawStrategyTests
{
    /// <summary>Aleatoriedade previsível: sempre devolve o primeiro índice possível.</summary>
    private sealed class FirstRandom : IRandomProvider
    {
        public int Next(int maxExclusive) => 0;
    }

    private static readonly IReadOnlyList<KataSummaryDto> Pool =
    [
        Kata("heian-shodan", 1),
        Kata("heian-nidan", 2),
        Kata("heian-sandan", 3),
    ];

    private static KataSummaryDto Kata(string slug, int order) =>
        new(slug, slug, "", "", KataGroup.Heian, order, 20, false, ReviewStatus.PendingReview, "shotokan", "Shotokan");

    private static DrawContext Context(IEnumerable<string>? drawn = null, int count = 1) =>
        new(Pool, new HashSet<string>(drawn ?? []), count, new FirstRandom());

    [Fact]
    public void NoRepeat_skips_already_drawn()
    {
        var outcome = new NoRepeatDrawStrategy().Draw(Context(["heian-shodan"]));

        Assert.Equal("heian-nidan", outcome.Value.Drawn.Single().Slug);
        Assert.False(outcome.Value.PoolWasReset);
    }

    [Fact]
    public void NoRepeat_resets_cycle_when_all_were_drawn()
    {
        var outcome = new NoRepeatDrawStrategy().Draw(Context(Pool.Select(k => k.Slug)));

        Assert.True(outcome.Value.PoolWasReset);
        Assert.Single(outcome.Value.Drawn);
    }

    [Fact]
    public void Competition_fails_when_all_were_performed()
    {
        var outcome = new CompetitionDrawStrategy().Draw(Context(Pool.Select(k => k.Slug)));

        Assert.Equal(CompetitionDrawStrategy.AllPerformed, outcome.Error);
    }

    [Fact]
    public void Sequence_returns_distinct_katas()
    {
        var outcome = new SequenceDrawStrategy().Draw(Context(count: 3));

        Assert.Equal(3, outcome.Value.Drawn.Select(k => k.Slug).Distinct().Count());
    }

    [Fact]
    public void Empty_pool_is_a_validation_error()
    {
        var context = new DrawContext([], new HashSet<string>(), 1, new FirstRandom());

        Assert.Equal(ErrorType.Validation, new SimpleDrawStrategy().Draw(context).Error.Type);
    }
}
