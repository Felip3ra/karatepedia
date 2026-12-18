using Karatepedia.Domain.Common;
using Karatepedia.Infrastructure.Persistence.Seed;

namespace Karatepedia.UnitTests.Infrastructure;

public sealed class GlossarySeedTests
{
    private static readonly List<Karatepedia.Domain.Glossary.GlossaryTerm> Terms = SeedGlossary.All().ToList();

    [Fact]
    public void Slugs_are_unique() =>
        Assert.Equal(Terms.Count, Terms.Select(t => t.Slug.Value).Distinct().Count());

    [Fact]
    public void Every_term_is_cited_and_pending_review() =>
        Assert.All(Terms, t =>
        {
            Assert.NotEmpty(t.Citations);
            Assert.Equal(ReviewStatus.PendingReview, t.ReviewStatus);
        });

    [Fact]
    public void Counting_follows_numeric_order() =>
        Assert.Equal(
            ["ichi", "ni", "san", "shi", "go", "roku", "shichi", "hachi", "ku", "ju"],
            Terms.Where(t => t.Category == Karatepedia.Domain.Glossary.GlossaryCategory.Counting).OrderBy(t => t.Order).Select(t => t.Slug.Value));

    [Fact]
    public void Links_to_techniques_and_katas_point_to_existing_content()
    {
        var techniques = SeedTechniques.All().Select(t => $"/tecnicas/{t.Slug.Value}").ToHashSet();
        var katas = SeedKatas.All(Guid.NewGuid()).Select(k => $"/katas/{k.Slug.Value}").ToHashSet();

        var links = Terms.Select(t => t.SeeAlso).OfType<string>().ToList();

        Assert.All(links, l => Assert.StartsWith("/", l, StringComparison.Ordinal));
        Assert.All(links.Where(l => l.StartsWith("/tecnicas/", StringComparison.Ordinal)), l => Assert.Contains(l, techniques));
        Assert.All(links.Where(l => l.StartsWith("/katas/", StringComparison.Ordinal)), l => Assert.Contains(l, katas));
    }
}
