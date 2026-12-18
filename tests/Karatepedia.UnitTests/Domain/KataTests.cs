using Karatepedia.Domain.Common;
using Karatepedia.Domain.Katas;

namespace Karatepedia.UnitTests.Domain;

public sealed class KataTests
{
    private static readonly Guid Technique = Guid.NewGuid();
    private static readonly Guid Stance = Guid.NewGuid();

    private static Kata NewKata(int movements) =>
        new(Guid.NewGuid(), Guid.NewGuid(), Slug.From("Heian Shodan"), new JapaneseTerm("平安初段", "Heian Shodan", "Mente pacífica"),
            KataGroup.Heian, 1, movements, "descrição");

    private static KataMovement Move(int n) =>
        new(n, Technique, Stance, BodySide.Left, TargetLevel.Gedan, Direction.W, 0, 0);

    [Fact]
    public void DefineMovements_with_full_sequence_succeeds_and_orders()
    {
        var kata = NewKata(3);

        var result = kata.DefineMovements([Move(3), Move(1), Move(2)]);

        Assert.True(result.IsSuccess);
        Assert.Equal([1, 2, 3], kata.Movements.Select(m => m.Number));
        Assert.True(kata.HasStepByStep);
    }

    [Fact]
    public void DefineMovements_fails_when_count_differs_from_official()
    {
        var kata = NewKata(21);

        var result = kata.DefineMovements([Move(1), Move(2)]);

        Assert.True(result.IsFailure);
        Assert.Equal("Kata.MovementCountMismatch", result.Error.Code);
        Assert.False(kata.HasStepByStep);
    }

    [Fact]
    public void DefineMovements_fails_when_sequence_has_gaps()
    {
        var kata = NewKata(3);

        var result = kata.DefineMovements([Move(1), Move(2), Move(4)]);

        Assert.Equal(KataErrors.NonSequentialMovements, result.Error);
    }

    [Fact]
    public void Content_cannot_be_reviewed_without_citation()
    {
        var kata = NewKata(1);

        var submit = kata.SubmitForReview();
        var review = kata.MarkAsReviewed("Sensei");

        Assert.Equal(ContentErrors.MissingCitation, submit.Error);
        Assert.Equal(ContentErrors.MissingCitation, review.Error);
        Assert.Equal(ReviewStatus.Draft, kata.ReviewStatus);
    }

    [Fact]
    public void Content_with_citation_follows_editorial_flow()
    {
        var kata = NewKata(1);
        kata.Cite(Guid.NewGuid(), "p. 12");

        Assert.True(kata.SubmitForReview().IsSuccess);
        Assert.Equal(ReviewStatus.PendingReview, kata.ReviewStatus);

        Assert.True(kata.MarkAsReviewed("Sensei Fulano, 3º dan").IsSuccess);
        Assert.Equal(ReviewStatus.Reviewed, kata.ReviewStatus);
        Assert.Equal("Sensei Fulano, 3º dan", kata.ReviewedBy);
    }

    [Theory]
    [InlineData("Heian Shodan", "heian-shodan")]
    [InlineData("Kankū Dai", "kanku-dai")]
    [InlineData("  Gojūshiho  Shō ", "gojushiho-sho")]
    public void Slug_normalizes_accents_and_spaces(string text, string expected) =>
        Assert.Equal(expected, Slug.From(text).Value);
}
