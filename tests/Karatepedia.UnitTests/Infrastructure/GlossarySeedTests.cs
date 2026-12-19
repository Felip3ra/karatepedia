using Karatepedia.Domain.Common;
using Karatepedia.Domain.Glossary;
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
    [Fact]
    public void Body_weapons_cover_hand_and_foot_and_link_to_their_own_page()
    {
        var weapons = Terms.Where(t => t.Category.IsBodyWeapon()).ToList();

        Assert.Equal(19, weapons.Count(t => t.Category == Karatepedia.Domain.Glossary.GlossaryCategory.HandWeapons));
        Assert.Equal(7, weapons.Count(t => t.Category == Karatepedia.Domain.Glossary.GlossaryCategory.FootWeapons));
        Assert.All(weapons, w =>
        {
            Assert.Equal($"/armas-naturais#{w.Slug.Value}", w.SeeAlso);
            Assert.Contains(w.Citations, c => c.SourceId == SeedSources.DynamicKarate);
        });
    }

    [Fact]
    public void Every_contact_surface_of_the_catalog_names_a_body_weapon()
    {
        var weapons = Terms.Where(t => t.Category.IsBodyWeapon())
            .Select(t => new Karatepedia.Application.Common.JapaneseTermDto(t.Term.Kanji, t.Term.Romaji, t.Term.Translation))
            .ToList();

        var unmatched = SeedTechniques.All()
            .Select(t => t.ContactSurface)
            .OfType<string>()
            .Where(s => !weapons.Any(w => Karatepedia.Application.Features.Glossary.BodyWeaponMatcher.Uses(s, w)))
            .Distinct()
            .Order(StringComparer.Ordinal)
            .ToList();

        // Superfícies genéricas, sem nome próprio de arma natural no catálogo.
        Assert.Equal(["Palma", "Ponta dos dedos (shihon)"], unmatched);
    }
    [Fact]
    public void Competition_terms_point_to_existing_rules_and_cite_the_rule_books()
    {
        var rules = SeedCompetition.Rules().Select(r => $"/regras#{r.Slug.Value}").ToHashSet();
        var terms = Terms.Where(t => t.Category == GlossaryCategory.Competition).ToList();

        Assert.True(terms.Count >= 20);
        Assert.All(terms, t =>
        {
            Assert.Contains(t.SeeAlso!, rules);
            Assert.All(t.Citations, c => Assert.Contains(c.SourceId, new[] { SeedCompetition.WkfKumite, SeedCompetition.JkaRules }));
        });
    }
    [Fact]
    public void Every_vital_point_has_a_body_region_and_cites_the_jka_manual()
    {
        var points = Terms.Where(t => t.Category == GlossaryCategory.VitalPoints).ToList();

        Assert.Equal(28, points.Count);
        Assert.Equal(
            Karatepedia.Application.Features.Glossary.VitalPointRegions.Known.Order(StringComparer.Ordinal),
            points.Select(p => p.Slug.Value).Order(StringComparer.Ordinal));
        Assert.All(points, p =>
        {
            Assert.Contains(p.Citations, c => c.SourceId == SeedGlossary.JkaCourseMaterial);
            Assert.Equal($"/kyusho#{p.Slug.Value}", p.SeeAlso);
        });
    }
}
