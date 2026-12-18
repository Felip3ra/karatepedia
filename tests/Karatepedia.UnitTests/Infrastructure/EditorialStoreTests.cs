using Karatepedia.Domain.Common;
using Karatepedia.Domain.Editorial;
using Karatepedia.Infrastructure.Editorial;
using Karatepedia.Infrastructure.Persistence;
using Karatepedia.Infrastructure.Persistence.Seed;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;

namespace Karatepedia.UnitTests.Infrastructure;

/// <summary>Store editorial contra um SQLite em memória com o conteúdo inicial completo.</summary>
public sealed class EditorialStoreTests : IAsyncLifetime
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
    public async Task Seeded_content_is_all_pending_review()
    {
        var counts = await new EditorialStore(_factory).CountsAsync(Ct);

        Assert.All(counts, c => Assert.Equal(ReviewStatus.PendingReview, c.Status));
        Assert.Equal(Enum.GetValues<ContentType>().Length, counts.Select(c => c.Type).Distinct().Count());
    }

    [Fact]
    public async Task Saving_a_decision_updates_status_and_history_together()
    {
        var store = new EditorialStore(_factory);
        var kata = (await store.ListAsync(ContentType.Kata, ReviewStatus.PendingReview, Ct))
            .Single(k => k.Url == "/katas/heian-shodan");

        var content = (await store.FindAsync(ContentType.Kata, kata.Id, Ct))!;
        Assert.True(content.Content.MarkAsReviewed("Sensei Teste").IsSuccess);
        var evt = EditorialEvent.Record(ContentType.Kata, kata.Id, content.Title, EditorialAction.Approved,
            content.Content.ReviewStatus, "Sensei Teste", DateTimeOffset.UtcNow, null).Value;
        await store.SaveAsync(content, evt, Ct);

        var item = (await store.GetAsync(ContentType.Kata, kata.Id, Ct))!;
        Assert.Equal(ReviewStatus.Reviewed, item.Status);
        Assert.Equal("Sensei Teste", item.ReviewedBy);
        Assert.Equal(EditorialAction.Approved, item.LastEvent?.Action);
        Assert.Equal("Heian Shodan", Assert.Single(await store.HistoryAsync(null, kata.Id, 10, Ct)).ContentTitle);

        await using var db = await _factory.CreateDbContextAsync(Ct);
        var reloaded = await db.Katas.SingleAsync(k => k.Id == kata.Id, Ct);
        Assert.NotEmpty(reloaded.Citations);
        Assert.NotEmpty(reloaded.Movements);
    }

    [Fact]
    public async Task History_is_newest_first()
    {
        var store = new EditorialStore(_factory);
        var term = (await store.ListAsync(ContentType.Glossary, null, Ct))[0];
        var start = DateTimeOffset.UtcNow;

        foreach (var (action, minutes) in new[] { (EditorialAction.ChangesRequested, 1), (EditorialAction.Submitted, 2) })
        {
            var content = (await store.FindAsync(ContentType.Glossary, term.Id, Ct))!;
            _ = action == EditorialAction.ChangesRequested ? content.Content.RequestChanges() : content.Content.SubmitForReview();
            await store.SaveAsync(content, EditorialEvent.Record(ContentType.Glossary, term.Id, term.Title, action,
                content.Content.ReviewStatus, "Revisor", start.AddMinutes(minutes), "Conferir a fonte.").Value, Ct);
        }

        var history = await store.HistoryAsync(ContentType.Glossary, term.Id, 10, Ct);

        Assert.Equal([EditorialAction.Submitted, EditorialAction.ChangesRequested], history.Select(h => h.Action));
    }

    private sealed class Factory(DbContextOptions<KaratepediaDbContext> options) : IDbContextFactory<KaratepediaDbContext>
    {
        public KaratepediaDbContext CreateDbContext() => new(options);
    }
}
