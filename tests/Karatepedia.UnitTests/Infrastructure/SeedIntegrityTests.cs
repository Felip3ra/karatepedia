using Karatepedia.Domain.Katas;
using Karatepedia.Infrastructure.Persistence.Seed;

namespace Karatepedia.UnitTests.Infrastructure;

/// <summary>Protege o conteúdo inicial: slugs digitados errado só apareceriam em tempo de execução.</summary>
public sealed class SeedIntegrityTests
{
    private static readonly List<Kata> Katas = SeedKatas.All(Guid.NewGuid()).ToList();
    private static readonly HashSet<Guid> TechniqueIds = SeedTechniques.All().Select(t => t.Id).ToHashSet();

    [Fact]
    public void There_are_26_shotokan_katas() => Assert.Equal(26, Katas.Count);

    [Theory]
    [InlineData("heian-shodan", 21)]
    [InlineData("heian-nidan", 26)]
    [InlineData("heian-sandan", 20)]
    [InlineData("heian-yondan", 27)]
    [InlineData("heian-godan", 23)]
    [InlineData("tekki-shodan", 29)]
    [InlineData("tekki-nidan", 24)]
    [InlineData("tekki-sandan", 36)]
    [InlineData("bassai-dai", 42)]
    [InlineData("kanku-dai", 65)]
    public void Katas_with_step_by_step_are_complete_with_two_kiai(string slug, int movements)
    {
        var kata = Katas.Single(k => k.Slug.Value == slug);

        Assert.Equal(movements, kata.Movements.Count);
        Assert.Equal(2, kata.Movements.Count(m => m.IsKiai));
    }

    [Fact]
    public void Bassai_dai_has_kiai_on_19_and_42_and_flags_the_proposed_directions()
    {
        var kata = Katas.Single(k => k.Slug.Value == "bassai-dai");

        Assert.Equal([19, 42], kata.Movements.Where(m => m.IsKiai).Select(m => m.Number));
        Assert.Contains(kata.Movements, m => m.Notes is not null && m.Notes.StartsWith("A conferir", StringComparison.Ordinal));
    }

    [Fact]
    public void Kanku_dai_has_kiai_on_15_and_65_and_flags_the_proposed_directions()
    {
        var kata = Katas.Single(k => k.Slug.Value == "kanku-dai");

        Assert.Equal([15, 65], kata.Movements.Where(m => m.IsKiai).Select(m => m.Number));
        Assert.Contains(kata.Movements, m => m.Notes is not null && m.Notes.StartsWith("A conferir", StringComparison.Ordinal));
    }

    [Theory]
    [InlineData("bassai-sho")]
    [InlineData("wankan")]
    [InlineData("unsu")]
    [InlineData("sochin")]
    [InlineData("gojushiho-dai")]
    [InlineData("gojushiho-sho")]
    [InlineData("chinte")]
    [InlineData("jiin")]
    [InlineData("nijushiho")]
    public void Katas_whose_count_diverges_between_sources_are_flagged(string slug)
    {
        var kata = Katas.Single(k => k.Slug.Value == slug);

        Assert.Contains("Conferir a contagem", kata.Description, StringComparison.Ordinal);
    }

    [Fact]
    public void Seed_videos_are_valid_youtube_ids_from_official_channels()
    {
        var withVideo = Katas.Where(k => k.Video is not null).ToList();

        Assert.Equal(
            ["bassai-sho", "empi", "gankaku", "gojushiho-sho", "heian-godan", "heian-nidan", "heian-sandan", "heian-shodan", "heian-yondan",
             "jion", "kanku-dai", "kanku-sho", "meikyo", "sochin", "unsu"],
            withVideo.Select(k => k.Slug.Value).Order(StringComparer.Ordinal));
        Assert.All(withVideo, k =>
        {
            Assert.Equal(k.Video!.YouTubeId, KataVideo.ParseId(k.Video.WatchUrl));
            Assert.True(
                k.Video.Channel.StartsWith("Japan Karate Association", StringComparison.Ordinal)
                || k.Video.Channel.Contains("Japan Karatedo Federation", StringComparison.Ordinal)
                || k.Video.Channel == "World Karate Federation",
                k.Video.Channel);
        });
    }

    [Fact]
    public void Every_movement_references_existing_techniques()
    {
        var missing = Katas
            .SelectMany(k => k.Movements.Select(m => (k.Slug.Value, m.Number, m.TechniqueId, m.StanceId)))
            .Where(x => !TechniqueIds.Contains(x.TechniqueId) || !TechniqueIds.Contains(x.StanceId))
            .Select(x => $"{x.Value} #{x.Number}")
            .ToList();

        Assert.Empty(missing);
    }

    [Fact]
    public void Every_kihon_step_references_existing_techniques()
    {
        var missing = SeedKihon.All()
            .SelectMany(d => d.Steps.Select(s => (d.Slug.Value, s.Order, s.TechniqueId, s.StanceId)))
            .Where(x => !TechniqueIds.Contains(x.TechniqueId) || !TechniqueIds.Contains(x.StanceId))
            .Select(x => $"{x.Value} #{x.Order}")
            .ToList();

        Assert.Empty(missing);
    }

    [Fact]
    public void Technique_slugs_are_unique() =>
        Assert.Equal(SeedTechniques.All().Count(), SeedTechniques.All().Select(t => t.Slug.Value).Distinct().Count());
}
