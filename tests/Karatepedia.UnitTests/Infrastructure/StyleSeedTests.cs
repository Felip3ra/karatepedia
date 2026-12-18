using Karatepedia.Domain.Katas;
using Karatepedia.Domain.Masters;
using Karatepedia.Infrastructure.Persistence;
using Karatepedia.Infrastructure.Persistence.Repositories;
using Karatepedia.Infrastructure.Persistence.Seed;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;

namespace Karatepedia.UnitTests.Infrastructure;

/// <summary>Os outros estilos: conteúdo inicial, filtro por estilo e atualização de um banco antigo.</summary>
public sealed class StyleSeedTests : IAsyncLifetime
{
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
    public async Task All_eight_styles_are_listed_in_order_with_their_katas()
    {
        var styles = await new StyleReadRepository(_factory).ListAsync(Ct);

        Assert.Equal(
            ["shotokan", "goju-ryu", "shito-ryu", "wado-ryu", "kyokushin", "uechi-ryu", "shorin-ryu", "isshin-ryu"],
            styles.Select(s => s.Slug));
        Assert.Equal(26, styles[0].KataCount);
        Assert.All(styles, s => Assert.True(s.KataCount > 0));
    }

    [Fact]
    public async Task Style_details_link_the_founder_and_cite_sources()
    {
        var goju = (await new StyleReadRepository(_factory).GetDetailsAsync(Karatepedia.Domain.Common.Slug.From("goju-ryu"), Ct))!;

        Assert.Equal("miyagi-chojun", goju.FounderRef?.Slug);
        Assert.NotEmpty(goju.Traits);
        Assert.NotEmpty(goju.Citations);
        Assert.Contains(goju.Katas, k => k.Romaji == "Sanchin");
    }

    [Fact]
    public async Task Katas_of_other_styles_have_no_count_and_no_step_by_step()
    {
        var repo = new KataReadRepository(_factory);
        var shotokan = await repo.ListAsync(null, "shotokan", Ct);
        var others = (await repo.ListAsync(null, null, Ct)).Where(k => k.StyleSlug != "shotokan").ToList();

        Assert.Equal(26, shotokan.Count);
        Assert.NotEmpty(others);
        Assert.All(others, k =>
        {
            Assert.Equal(0, k.MovementCount);
            Assert.False(k.HasStepByStep);
            Assert.Contains(k.Group, new[] { KataGroup.Fundamental, KataGroup.Classical });
        });
        Assert.Empty(await repo.ListAsync(null, "nao-existe", Ct));
    }

    [Fact]
    public async Task Founders_are_masters_and_their_teachers_resolve()
    {
        await using var db = await _factory.CreateDbContextAsync(Ct);
        var founders = await db.Masters.Where(m => m.Era == MasterEra.StyleFounders).ToListAsync(Ct);
        var slugs = (await db.Masters.Select(m => m.Slug).ToListAsync(Ct)).Select(s => s.Value).ToHashSet();

        Assert.Equal(8, founders.Count);
        Assert.Contains(founders, f => f.Slug.Value == "higaonna-kanryo");
        Assert.All(founders.SelectMany(f => f.Teachers).Where(t => !t.Contains(' ', StringComparison.Ordinal)), t => Assert.Contains(t, slugs));
    }

    [Fact]
    public async Task An_old_database_gets_the_new_columns_and_styles_without_losing_data()
    {
        await using (var db = await _factory.CreateDbContextAsync(Ct))
        {
            // Volta o banco ao estado anterior: sem os outros estilos e sem as colunas novas de Styles.
            var otherStyles = await db.Styles.Where(s => s.Slug != Karatepedia.Domain.Common.Slug.From("shotokan")).Select(s => s.Id).ToListAsync(Ct);
            await db.Katas.Where(k => otherStyles.Contains(k.StyleId)).ExecuteDeleteAsync(Ct);
            await db.Styles.Where(s => otherStyles.Contains(s.Id)).ExecuteDeleteAsync(Ct);
#pragma warning disable EF1002
            foreach (var column in new[] { "Order", "Lineage", "Origin", "FounderSlug", "KataNote", "Traits" })
            {
                await db.Database.ExecuteSqlRawAsync($"ALTER TABLE \"Styles\" DROP COLUMN \"{column}\"", Ct);
            }
#pragma warning restore EF1002
        }

        await using (var db = await _factory.CreateDbContextAsync(Ct))
        {
            await DataSeeder.SeedAsync(db, Ct);
        }

        var styles = await new StyleReadRepository(_factory).ListAsync(Ct);
        Assert.Equal(8, styles.Count);
        Assert.Equal(26, styles.Single(s => s.Slug == "shotokan").KataCount);
        Assert.NotNull(styles.Single(s => s.Slug == "shotokan").Lineage);
    }

    [Fact]
    public async Task Every_heian_ends_close_to_where_it_started()
    {
        // As Heian começam e terminam praticamente no mesmo ponto do embusen.
        var repo = new KataReadRepository(_factory);
        foreach (var slug in new[] { "heian-shodan", "heian-nidan", "heian-sandan", "heian-yondan", "heian-godan" })
        {
            var kata = (await repo.GetDetailsAsync(Karatepedia.Domain.Common.Slug.From(slug), Ct))!;
            var last = kata.Movements[^1];
            Assert.True(Math.Sqrt((last.X * last.X) + (last.Y * last.Y)) <= 2, $"{slug} termina em ({last.X}, {last.Y}).");
        }
    }

    [Fact]
    public async Task An_old_step_by_step_is_replaced_by_the_corrected_one()
    {
        await using (var db = await _factory.CreateDbContextAsync(Ct))
        {
            await db.Database.ExecuteSqlRawAsync("UPDATE \"KataMovements\" SET \"X\" = 9, \"Y\" = 9", Ct);
        }

        await using (var db = await _factory.CreateDbContextAsync(Ct))
        {
            await DataSeeder.SeedAsync(db, Ct);
        }

        var godan = (await new KataReadRepository(_factory).GetDetailsAsync(Karatepedia.Domain.Common.Slug.From("heian-godan"), Ct))!;
        Assert.Equal(23, godan.Movements.Count);
        Assert.DoesNotContain(godan.Movements, m => m.X.Equals(9));
    }

    private sealed class Factory(DbContextOptions<KaratepediaDbContext> options) : IDbContextFactory<KaratepediaDbContext>
    {
        public KaratepediaDbContext CreateDbContext() => new(options);
    }
}
