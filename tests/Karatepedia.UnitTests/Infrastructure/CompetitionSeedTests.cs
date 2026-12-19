using Karatepedia.Domain.Common;
using Karatepedia.Domain.Competition;
using Karatepedia.Infrastructure.Persistence;
using Karatepedia.Infrastructure.Persistence.Repositories;
using Karatepedia.Infrastructure.Persistence.Seed;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;

namespace Karatepedia.UnitTests.Infrastructure;

/// <summary>Regras de competição: conteúdo do seed e leitura pela página.</summary>
public sealed class CompetitionSeedTests : IAsyncLifetime
{
    private static readonly List<CompetitionRule> Rules = SeedCompetition.Rules().ToList();

    private readonly SqliteConnection _connection = new("DataSource=:memory:");
    private IDbContextFactory<KaratepediaDbContext> _factory = null!;

    private static CancellationToken Ct => TestContext.Current.CancellationToken;

    public async ValueTask InitializeAsync()
    {
        await _connection.OpenAsync(Ct);
        _factory = new Factory(new DbContextOptionsBuilder<KaratepediaDbContext>().UseSqlite(_connection).Options);
        await using var db = await _factory.CreateDbContextAsync(Ct);
        await DataSeeder.SeedAsync(db, Ct);
    }

    public async ValueTask DisposeAsync() => await _connection.DisposeAsync();

    [Fact]
    public void Slugs_are_unique_and_prefixed_by_the_rule_book() =>
        Assert.All(Rules, r =>
        {
            Assert.Single(Rules, o => o.Slug == r.Slug);
            Assert.StartsWith(r.Book == RuleBook.Wkf ? "wkf-" : "jka-", r.Slug.Value, StringComparison.Ordinal);
        });

    [Fact]
    public void Every_rule_cites_the_official_rule_book_and_waits_for_review() =>
        Assert.All(Rules, r =>
        {
            var expected = r.Book == RuleBook.Wkf
                ? new[] { SeedCompetition.WkfKumite, SeedCompetition.WkfKata }
                : [SeedCompetition.JkaRules];
            Assert.Contains(r.Citations, c => expected.Contains(c.SourceId));
            Assert.Equal(ReviewStatus.PendingReview, r.ReviewStatus);
            Assert.NotEmpty(r.Points);
        });

    [Theory]
    [InlineData(RuleBook.Wkf)]
    [InlineData(RuleBook.Jka)]
    public void Both_rule_books_cover_every_topic(RuleBook book) =>
        Assert.Equal(Enum.GetValues<RuleTopic>(), Rules.Where(r => r.Book == book).Select(r => r.Topic).Distinct().Order());

    [Fact]
    public void Wkf_kumite_scores_one_two_and_three_points()
    {
        var points = string.Join(' ', Rules.Single(r => r.Slug.Value == "wkf-pontuacao").Points);

        Assert.Contains("Yuko, 1 ponto", points, StringComparison.Ordinal);
        Assert.Contains("Waza-ari, 2 pontos", points, StringComparison.Ordinal);
        Assert.Contains("Ippon, 3 pontos", points, StringComparison.Ordinal);
    }

    [Fact]
    public async Task The_page_reads_both_rule_books_in_order_with_their_sources_and_the_comparison()
    {
        var rules = await new CompetitionReadRepository(_factory).GetAsync(Ct);

        Assert.Equal([RuleBook.Wkf, RuleBook.Jka], rules.Books.Select(b => b.Book));
        Assert.Equal("wkf-area-e-tempo", rules.Books[0].Rules[0].Slug);
        Assert.Contains(rules.Books[0].Citations, c => c.SourceId == SeedCompetition.WkfKumite);
        Assert.Equal([SeedCompetition.JkaRules], rules.Books[1].Citations.Select(c => c.SourceId).Distinct());
        Assert.Equal(8, rules.Comparison.Count);
        Assert.Equal("Kumite", rules.Comparison[0].Aspect);
        Assert.Equal(ReviewStatus.PendingReview, rules.ReviewStatus);
    }

    [Fact]
    public async Task Seeding_again_does_not_duplicate_the_rules()
    {
        await using (var db = await _factory.CreateDbContextAsync(Ct))
        {
            await DataSeeder.SeedAsync(db, Ct);
        }

        await using var check = await _factory.CreateDbContextAsync(Ct);
        Assert.Equal(Rules.Count, await check.CompetitionRules.CountAsync(Ct));
        Assert.Equal(8, await check.RuleComparisons.CountAsync(Ct));
    }

    [Fact]
    public void Kumite_requirements_point_to_existing_forms_and_follow_the_jka_syllabus()
    {
        var forms = SeedKumite.Forms().Select(f => f.Slug.Value).ToHashSet();
        var requirements = SeedKumite.Requirements().ToList();

        Assert.All(requirements.Where(r => r.FormSlug != "nenhum"), r => Assert.Contains(r.FormSlug, forms));
        Assert.Equal("gohon-kumite", requirements.Single(r => r.Level == "8º e 7º kyū").FormSlug);
        Assert.Equal("jiyu-ippon-kumite", requirements.Single(r => r.Level == "3º kyū").FormSlug);
        Assert.Equal("jiyu-kumite", requirements.Single(r => r.Level == "2º ao 7º dan").FormSlug);
        Assert.DoesNotContain(requirements, r => r.FormSlug == "sanbon-kumite");
    }

    [Fact]
    public async Task The_kumite_page_reads_forms_in_order_with_the_jka_sources()
    {
        var kumite = await new KumiteReadRepository(_factory).GetAsync(Ct);

        Assert.Equal(["gohon-kumite", "sanbon-kumite", "kihon-ippon-kumite", "jiyu-ippon-kumite", "jiyu-kumite", "avaliacao"], kumite.Forms.Select(f => f.Slug));
        Assert.Equal(10, kumite.Requirements.Count);
        Assert.Contains(kumite.Citations, c => c.SourceId == SeedKumite.JkaInstructorManual);
        Assert.Contains(kumite.Citations, c => c.SourceId == SeedSources.JkaDanRanking);
    }

    private sealed class Factory(DbContextOptions<KaratepediaDbContext> options) : IDbContextFactory<KaratepediaDbContext>
    {
        public KaratepediaDbContext CreateDbContext() => new(options);
    }
}
