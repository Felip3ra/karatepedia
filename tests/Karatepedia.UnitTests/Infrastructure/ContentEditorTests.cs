using Karatepedia.Application.Abstractions;
using Karatepedia.Application.Common;
using Karatepedia.Application.Features.Editing;
using Karatepedia.Domain.Common;
using Karatepedia.Domain.Editorial;
using Karatepedia.Domain.Katas;
using Karatepedia.Domain.Sources;
using Karatepedia.Infrastructure.Editing;
using Karatepedia.Infrastructure.Persistence;
using Karatepedia.Infrastructure.Persistence.Seed;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;

namespace Karatepedia.UnitTests.Infrastructure;

/// <summary>Editor de conteúdo gravando de verdade num banco SQLite em memória.</summary>
public sealed class ContentEditorTests : IAsyncLifetime
{
    private readonly SqliteConnection _connection = new("DataSource=:memory:");
    private IDbContextFactory<KaratepediaDbContext> _factory = null!;
    private ContentEditor _editor = null!;
    private readonly FakeUser _user = new(new CurrentUserInfo("1", "Sensei Teste", new HashSet<string> { Roles.Editor }));
    private readonly FakeCache _cache = new();

    private static CancellationToken Ct => TestContext.Current.CancellationToken;

    public async ValueTask InitializeAsync()
    {
        await _connection.OpenAsync(Ct);
        _factory = new Factory(new DbContextOptionsBuilder<KaratepediaDbContext>().UseSqlite(_connection).Options);
        await using var db = await _factory.CreateDbContextAsync(Ct);
        await DataSeeder.SeedAsync(db, Ct);
        _editor = new ContentEditor(_factory);
    }

    public async ValueTask DisposeAsync() => await _connection.DisposeAsync();

    [Fact]
    public async Task Editing_a_kata_saves_the_movements_and_sends_it_back_to_review()
    {
        var form = (await new GetKataForEditHandler(_editor).Handle(new GetKataForEditQuery("heian-shodan"), Ct)).Value;
        var movements = form.Movements.ToList();
        movements[0] = movements[0] with { Notes = "Nota revisada.", X = -0.6 };

        var result = await Save(new SaveKataCommand(
            form.Slug, form.Name, form.Description, form.EmbusenShape, form.MovementCount, movements, form.Citations,
            "Ajustei a posição do movimento 1."));

        Assert.True(result.IsSuccess, result.Error.Message);
        await using var db = await _factory.CreateDbContextAsync(Ct);
        var kata = await db.Katas.SingleAsync(k => k.Slug == Slug.From("heian-shodan"), Ct);
        Assert.Equal("Nota revisada.", kata.Movements[0].Notes);
        Assert.Equal(-0.6, kata.Movements[0].X);
        Assert.Equal(21, kata.Movements.Count);
        Assert.Equal(ReviewStatus.PendingReview, kata.ReviewStatus);

        var history = await db.EditorialEvents.Where(e => e.ContentId == kata.Id).ToListAsync(Ct);
        var edited = Assert.Single(history);
        Assert.Equal(EditorialAction.Edited, edited.Action);
        Assert.Equal("Sensei Teste", edited.UserName);
        Assert.Equal("Ajustei a posição do movimento 1.", edited.Comment);
        Assert.True(_cache.Invalidated);
    }

    [Fact]
    public async Task The_editor_sets_replaces_and_removes_a_kata_video_and_the_seed_does_not_bring_it_back()
    {
        var form = (await new GetKataForEditHandler(_editor).Handle(new GetKataForEditQuery("unsu"), Ct)).Value;
        Assert.NotNull(form.Video);
        Assert.Equal("https://www.youtube.com/watch?v=ekoLETp6j6k", form.Video.Url);

        async Task<Result> SaveVideo(KataVideoInput? video, string summary) =>
            await Save(new SaveKataCommand(form.Slug, form.Name, form.Description, form.EmbusenShape, form.MovementCount, form.Movements, form.Citations, summary, video));

        var invalid = await SaveVideo(new KataVideoInput("https://vimeo.com/123", "Canal", "Legenda", false), "Vídeo de outro site.");
        Assert.Equal(KataVideoErrors.NotYouTube, invalid.Error);

        Assert.True((await SaveVideo(new KataVideoInput("https://youtu.be/dQw4w9WgXcQ", "Outro canal", "Outra legenda", false), "Troquei o vídeo.")).IsSuccess);
        Assert.True((await SaveVideo(null, "Sem mexer no vídeo.")).IsSuccess);
        await using (var db = await _factory.CreateDbContextAsync(Ct))
        {
            var kata = await db.Katas.SingleAsync(k => k.Slug == Slug.From("unsu"), Ct);
            Assert.Equal(("dQw4w9WgXcQ", "Outro canal", false), (kata.Video!.YouTubeId, kata.Video.Channel, kata.Video.IsVertical));
        }

        Assert.True((await SaveVideo(new KataVideoInput(string.Empty, string.Empty, string.Empty, false), "Removi o vídeo.")).IsSuccess);
        await using (var db = await _factory.CreateDbContextAsync(Ct))
        {
            await DataSeeder.SeedAsync(db, Ct);
        }

        await using var check = await _factory.CreateDbContextAsync(Ct);
        Assert.Null((await check.Katas.SingleAsync(k => k.Slug == Slug.From("unsu"), Ct)).Video);
    }

    [Fact]
    public async Task Restarting_the_site_keeps_what_was_edited()
    {
        var form = (await new GetKataForEditHandler(_editor).Handle(new GetKataForEditQuery("heian-godan"), Ct)).Value;
        var movements = form.Movements.ToList();
        movements[12] = movements[12] with { Notes = "Corrigido pelo revisor." };
        var saved = await Save(new SaveKataCommand(form.Slug, form.Name, form.Description, form.EmbusenShape, form.MovementCount, movements, form.Citations, "Nota do 13."));
        Assert.True(saved.IsSuccess, saved.Error.Message);

        await using (var db = await _factory.CreateDbContextAsync(Ct))
        {
            await DataSeeder.SeedAsync(db, Ct);
        }

        var reloaded = (await new GetKataForEditHandler(_editor).Handle(new GetKataForEditQuery("heian-godan"), Ct)).Value;
        Assert.Equal("Corrigido pelo revisor.", reloaded.Movements[12].Notes);
    }

    [Fact]
    public async Task Seeded_masters_and_techniques_show_free_pictures()
    {
        var master = (await new GetMasterForEditHandler(_editor).Handle(new GetMasterForEditQuery("funakoshi-gichin"), Ct)).Value;
        var technique = (await new GetTechniqueForEditHandler(_editor).Handle(new GetTechniqueForEditQuery("kokutsu-dachi"), Ct)).Value;

        Assert.NotNull(master.Picture);
        Assert.StartsWith(Picture.ImageHost, master.Picture.Url, StringComparison.Ordinal);
        Assert.NotNull(technique.Picture);
        Assert.True(Picture.IsFree(technique.Picture.License));
    }

    [Fact]
    public async Task Every_seeded_picture_points_to_existing_content()
    {
        await using var db = await _factory.CreateDbContextAsync(Ct);
        var masters = await db.Masters.CountAsync(m => m.Picture != null, Ct);
        var techniques = await db.Techniques.CountAsync(t => t.Picture != null, Ct);

        Assert.Equal(SeedPictures.Masters.Count, masters);
        Assert.Equal(SeedPictures.Techniques.Count, techniques);
    }

    [Fact]
    public async Task A_picture_can_be_replaced_or_removed_and_stays_removed_after_restart()
    {
        var form = (await new GetMasterForEditHandler(_editor).Handle(new GetMasterForEditQuery("miyagi-chojun"), Ct)).Value;
        var handler = new SaveMasterHandler(_editor, _user, _cache, TimeProvider.System);
        SaveMasterCommand Command(PictureDto? picture) => new(form.Slug, form.Name, form.Era, form.Order, form.BirthYear, form.DeathYear,
            form.Birthplace, form.Role, form.Summary, form.DateNote, form.Teachers, form.Highlights, form.Citations, "Foto.", picture);

        var refused = await handler.Handle(Command(form.Picture! with { License = "CC BY-NC 4.0" }), Ct);
        Assert.Equal(PictureErrors.NotFree, refused.Error);

        var removed = await handler.Handle(Command(null), Ct);
        Assert.True(removed.IsSuccess, removed.Error.Message);

        await using (var db = await _factory.CreateDbContextAsync(Ct))
        {
            await DataSeeder.SeedAsync(db, Ct);
        }

        var reloaded = (await new GetMasterForEditHandler(_editor).Handle(new GetMasterForEditQuery("miyagi-chojun"), Ct)).Value;
        Assert.Null(reloaded.Picture);
        Assert.Equal(ReviewStatus.PendingReview, reloaded.Status);
    }

    [Fact]
    public async Task A_kata_without_step_by_step_can_receive_one()
    {
        var form = (await new GetKataForEditHandler(_editor).Handle(new GetKataForEditQuery("jion"), Ct)).Value;
        Assert.Empty(form.Movements);

        MovementInput[] movements =
        [
            new("uchi-uke", "kosa-dachi", BodySide.Right, TargetLevel.Chudan, Direction.N, 0, 1, false, null),
            new("uchi-uke", "zenkutsu-dachi", BodySide.Left, TargetLevel.Chudan, Direction.S, 0, 1, false, null),
        ];
        var result = await Save(new SaveKataCommand(form.Slug, form.Name, form.Description, form.EmbusenShape, 2, movements, form.Citations, "Início do passo a passo."));

        Assert.True(result.IsSuccess, result.Error.Message);
        var reloaded = (await new GetKataForEditHandler(_editor).Handle(new GetKataForEditQuery("jion"), Ct)).Value;
        Assert.Equal(2, reloaded.Movements.Count);
        Assert.Equal(2, reloaded.MovementCount);
    }

    [Fact]
    public async Task A_stance_field_only_accepts_a_dachi()
    {
        var form = (await new GetKataForEditHandler(_editor).Handle(new GetKataForEditQuery("heian-shodan"), Ct)).Value;
        var movements = form.Movements.ToList();
        movements[2] = movements[2] with { Stance = "oi-zuki" };

        var result = await Save(new SaveKataCommand(form.Slug, form.Name, form.Description, form.EmbusenShape, form.MovementCount, movements, form.Citations, "Teste."));

        Assert.True(result.IsFailure);
        Assert.Equal("Editing.NotAStance", result.Error.Code);
    }

    [Fact]
    public async Task Citations_must_point_to_existing_sources()
    {
        var form = (await new GetKataForEditHandler(_editor).Handle(new GetKataForEditQuery("heian-shodan"), Ct)).Value;

        var result = await Save(new SaveKataCommand(form.Slug, form.Name, form.Description, form.EmbusenShape, form.MovementCount,
            form.Movements, [new CitationInput(Guid.NewGuid(), "p. 1")], "Teste."));

        Assert.Equal("Editing.UnknownSource", result.Error.Code);
    }

    [Fact]
    public async Task A_new_source_can_be_created_and_cited()
    {
        var created = await new SaveSourceHandler(_editor, _user, _cache).Handle(new SaveSourceCommand(
            null, "Karate-dō Kyōhan", "Gichin Funakoshi", SourceKind.Book, SourceReliability.Primary, 1973, "Kodansha", null, null), Ct);
        Assert.True(created.IsSuccess, created.Error.Message);

        var form = (await new GetTechniqueForEditHandler(_editor).Handle(new GetTechniqueForEditQuery("oi-zuki"), Ct)).Value;
        Assert.Contains(form.Sources, s => s.Id == created.Value);

        var saved = await new SaveTechniqueHandler(_editor, _user, _cache, TimeProvider.System).Handle(new SaveTechniqueCommand(
            form.Slug, form.Name, form.Category, form.Summary, form.ExecutionSteps, form.CommonErrors, form.ContactSurface, form.StyleNote,
            [.. form.Citations, new CitationInput(created.Value, "p. 30")], "Citei o Kyōhan."), Ct);
        Assert.True(saved.IsSuccess, saved.Error.Message);

        var reloaded = (await new GetTechniqueForEditHandler(_editor).Handle(new GetTechniqueForEditQuery("oi-zuki"), Ct)).Value;
        Assert.Contains(reloaded.Citations, c => c.SourceId == created.Value && c.Locator == "p. 30");
    }

    [Fact]
    public async Task Editing_a_style_checks_the_founder_link()
    {
        var form = (await new GetStyleForEditHandler(_editor).Handle(new GetStyleForEditQuery("goju-ryu"), Ct)).Value;

        var result = await new SaveStyleHandler(_editor, _user, _cache, TimeProvider.System).Handle(new SaveStyleCommand(
            form.Slug, form.Name, form.Founder, form.Description, form.Order, form.Lineage, form.Origin, "nao-existe",
            form.KataNote, form.Traits, form.Citations, "Teste."), Ct);

        Assert.True(result.IsFailure);
    }

    [Fact]
    public async Task Editing_a_competition_rule_clears_its_check_note_and_the_check_list_follows()
    {
        var reader = new Karatepedia.Infrastructure.Editorial.PendingCheckReader(_factory);
        Assert.Contains(await reader.ListAsync(Ct), c => c.PublicUrl == "/regras#wkf-penalidades");

        var form = (await new GetCompetitionRuleForEditHandler(_editor).Handle(new GetCompetitionRuleForEditQuery("wkf-penalidades"), Ct)).Value;
        Assert.NotNull(form.Note);

        var result = await new SaveCompetitionRuleHandler(_editor, _user, _cache, TimeProvider.System).Handle(new SaveCompetitionRuleCommand(
            form.Slug, form.Title, form.Summary, [.. form.Points, "Novo ponto."], "  ", form.Citations, "Conferi no original em inglês."), Ct);

        Assert.True(result.IsSuccess, result.Error.Message);
        await using var db = await _factory.CreateDbContextAsync(Ct);
        var rule = await db.CompetitionRules.SingleAsync(r => r.Slug == Slug.From("wkf-penalidades"), Ct);
        Assert.Null(rule.Note);
        Assert.Equal("Novo ponto.", rule.Points[^1]);
        Assert.Equal(ReviewStatus.PendingReview, rule.ReviewStatus);
        var edited = Assert.Single(await db.EditorialEvents.Where(e => e.ContentId == rule.Id).ToListAsync(Ct));
        Assert.Equal(ContentType.Competition, edited.ContentType);
        Assert.DoesNotContain(await reader.ListAsync(Ct), c => c.PublicUrl == "/regras#wkf-penalidades");
    }

    [Fact]
    public async Task Editing_a_glossary_term_keeps_internal_links_only()
    {
        var form = (await new GetGlossaryTermForEditHandler(_editor).Handle(new GetGlossaryTermForEditQuery("kakuto"), Ct)).Value;
        Assert.Equal(Karatepedia.Domain.Glossary.GlossaryCategory.HandWeapons, form.Category);

        var handler = new SaveGlossaryTermHandler(_editor, _user, _cache, TimeProvider.System);
        var external = await handler.Handle(new SaveGlossaryTermCommand(
            form.Slug, form.Term, form.Definition, "https://exemplo.com", form.Citations, "Link externo."), Ct);
        Assert.True(external.IsFailure);

        var saved = await handler.Handle(new SaveGlossaryTermCommand(
            form.Slug, form.Term, "Definição revisada.", form.SeeAlso, form.Citations, "Conferi no Kyōhan."), Ct);
        Assert.True(saved.IsSuccess, saved.Error.Message);

        var reloaded = (await new GetGlossaryTermForEditHandler(_editor).Handle(new GetGlossaryTermForEditQuery("kakuto"), Ct)).Value;
        Assert.Equal("Definição revisada.", reloaded.Definition);
        Assert.Equal(ReviewStatus.PendingReview, reloaded.Status);
    }

    [Fact]
    public async Task The_check_list_gathers_counts_step_by_step_rules_and_history()
    {
        var checks = await new Karatepedia.Infrastructure.Editorial.PendingCheckReader(_factory).ListAsync(Ct);

        var wankan = Assert.Single(checks, c => c.Kind == Karatepedia.Application.Features.Editorial.PendingCheckKind.KataCount && c.PublicUrl == "/katas/wankan");
        Assert.StartsWith("Conferir a contagem", wankan.Detail, StringComparison.Ordinal);
        Assert.Equal(9, checks.Count(c => c.Kind == Karatepedia.Application.Features.Editorial.PendingCheckKind.KataCount));
        Assert.Contains(checks, c => c.Kind == Karatepedia.Application.Features.Editorial.PendingCheckKind.StepByStep && c.PublicUrl == "/katas/heian-nidan");
        Assert.Contains(checks, c => c.Kind == Karatepedia.Application.Features.Editorial.PendingCheckKind.CompetitionRule);
        Assert.Contains(checks, c => c.Kind == Karatepedia.Application.Features.Editorial.PendingCheckKind.History && c.PublicUrl == "/estilos/goju-ryu");
    }

    private ValueTask<Result> Save(SaveKataCommand command) =>
        new SaveKataHandler(_editor, _user, _cache, TimeProvider.System).Handle(command, Ct);

    private sealed class FakeUser(CurrentUserInfo? user) : ICurrentUser
    {
        public Task<CurrentUserInfo?> GetAsync(CancellationToken cancellationToken) => Task.FromResult(user);
    }

    private sealed class FakeCache : IContentCache
    {
        public bool Invalidated { get; private set; }

        public void InvalidateAll() => Invalidated = true;
    }

    private sealed class Factory(DbContextOptions<KaratepediaDbContext> options) : IDbContextFactory<KaratepediaDbContext>
    {
        public KaratepediaDbContext CreateDbContext() => new(options);
    }
}
