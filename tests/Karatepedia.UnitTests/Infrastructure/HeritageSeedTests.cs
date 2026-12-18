using Karatepedia.Domain.Common;
using Karatepedia.Domain.Philosophy;
using Karatepedia.Infrastructure.Persistence.Seed;

namespace Karatepedia.UnitTests.Infrastructure;

/// <summary>Protege o conteúdo da Fase 2: links internos válidos e nada publicado sem fonte.</summary>
public sealed class HeritageSeedTests
{
    private static readonly HashSet<string> MasterSlugs = SeedMasters.All().Select(m => m.Slug.Value).ToHashSet();
    private static readonly HashSet<string> KataSlugs = SeedKatas.All(Guid.NewGuid()).Select(k => k.Slug.Value).ToHashSet();

    private static bool IsSlug(string value) => value.All(c => char.IsAsciiLetterLower(c) || char.IsAsciiDigit(c) || c == '-');

    [Fact]
    public void Teachers_written_as_slugs_exist_in_the_catalog()
    {
        var broken = SeedMasters.All()
            .SelectMany(m => m.Teachers.Select(t => (m.Slug.Value, t)))
            .Where(x => IsSlug(x.t) && !MasterSlugs.Contains(x.t))
            .ToList();

        Assert.Empty(broken);
    }

    [Fact]
    public void Lineage_reaches_funakoshi_from_every_modern_master()
    {
        var masters = SeedMasters.All().ToDictionary(m => m.Slug.Value);

        bool ReachesFunakoshi(string slug, HashSet<string> seen) =>
            slug == "funakoshi-gichin" ||
            (seen.Add(slug) && masters.TryGetValue(slug, out var m) && m.Teachers.Any(t => ReachesFunakoshi(t, seen)));

        var orphans = masters.Values
            .Where(m => m.Era >= Karatepedia.Domain.Masters.MasterEra.Foundation)
            .Where(m => !ReachesFunakoshi(m.Slug.Value, []))
            .Select(m => m.Slug.Value)
            .ToList();

        Assert.Empty(orphans);
    }

    [Fact]
    public void History_events_point_to_existing_masters() =>
        Assert.All(SeedHistory.All().Where(e => e.MasterSlug is not null), e => Assert.Contains(e.MasterSlug!, MasterSlugs));

    [Fact]
    public void Grading_katas_written_as_slugs_exist_in_the_catalog() =>
        Assert.All(SeedGrading.All().SelectMany(r => r.Katas).Where(IsSlug), k => Assert.Contains(k, KataSlugs));

    [Fact]
    public void Grading_ranks_are_numbered_sequentially()
    {
        var orders = SeedGrading.All().Select(r => r.Order).ToList();
        Assert.Equal(Enumerable.Range(1, orders.Count), orders);
    }

    [Theory]
    [InlineData(PreceptSet.DojoKun, 5)]
    [InlineData(PreceptSet.NijuKun, 20)]
    public void Precept_sets_are_complete(PreceptSet set, int count) =>
        Assert.Equal(Enumerable.Range(1, count), SeedPhilosophy.All().Where(p => p.Set == set).Select(p => p.Number));

    [Fact]
    public void All_heritage_content_is_cited_and_pending_review()
    {
        IEnumerable<CitedContent> all =
        [
            .. SeedMasters.All(),
            .. SeedHistory.All(),
            .. SeedPhilosophy.All(),
            .. SeedGrading.All(),
        ];

        Assert.All(all, c =>
        {
            Assert.NotEmpty(c.Citations);
            Assert.Equal(ReviewStatus.PendingReview, c.ReviewStatus);
        });
    }

    [Fact]
    public void Citations_point_to_known_sources()
    {
        var sourceIds = SeedSources.All().Select(s => s.Id).ToHashSet();
        IEnumerable<CitedContent> all = [.. SeedMasters.All(), .. SeedHistory.All(), .. SeedPhilosophy.All(), .. SeedGrading.All()];

        Assert.All(all.SelectMany(c => c.Citations), c => Assert.Contains(c.SourceId, sourceIds));
    }

    [Fact]
    public void Style_timelines_point_to_existing_styles_masters_and_sources()
    {
        var styles = SeedStyles.All().Select(s => s.Style.Slug.Value).ToHashSet();
        var masters = MasterSlugs.Concat(SeedStyles.Masters().Select(m => m.Slug.Value)).ToHashSet();
        var sources = SeedSources.All().Concat(SeedStyles.Sources()).Select(s => s.Id).ToHashSet();
        var events = SeedStyleHistory.All().ToList();

        Assert.All(events, e =>
        {
            Assert.Contains(e.StyleSlug!, styles);
            Assert.NotEmpty(e.Citations);
            Assert.All(e.Citations, c => Assert.Contains(c.SourceId, sources));
            Assert.Equal(ReviewStatus.PendingReview, e.ReviewStatus);
            if (e.MasterSlug is not null)
            {
                Assert.Contains(e.MasterSlug, masters);
            }
        });
        Assert.Equal(events.Count, events.Select(e => e.Id).Distinct().Count());
        Assert.Equal(styles.Count, events.Select(e => e.StyleSlug).Distinct().Count());
    }

    [Fact]
    public void The_shotokan_timeline_has_no_style()
    {
        Assert.All(SeedHistory.All(), e => Assert.Null(e.StyleSlug));
    }
}
