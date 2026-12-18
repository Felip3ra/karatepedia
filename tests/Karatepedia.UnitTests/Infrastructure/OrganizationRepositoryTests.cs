using Karatepedia.Application.Abstractions;
using Karatepedia.Application.Features.Organizations;
using Karatepedia.Domain.Common;
using Karatepedia.Domain.Organizations;
using Karatepedia.Infrastructure.Persistence;
using Karatepedia.Infrastructure.Persistence.Repositories;
using Karatepedia.Infrastructure.Persistence.Seed;
using Karatepedia.UnitTests.Domain;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;

namespace Karatepedia.UnitTests.Infrastructure;

/// <summary>Organizações contra SQLite em memória: mapeamento, unidade de trabalho e regras de acesso.</summary>
public sealed class OrganizationRepositoryTests : IAsyncLifetime
{
    private static readonly DateOnly Today = new(2026, 12, 18);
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
    public async Task Changes_to_a_loaded_organization_are_saved_as_new_rows()
    {
        await CreateAsync();

        await using (var repo = new OrganizationRepository(_factory))
        {
            var org = (await repo.FindAsync(Slug.From("abt"), Ct))!;
            var blue = org.SaveRank(null, OrganizationTests.Rank("Faixa azul", "7º kyu", "heian-shodan")).Value;
            var aluno = org.AddMember("aluno", "Aluno", OrganizationRole.Member, Today).Value;
            org.RecordExam(aluno.Id, blue.Id, Today, true, "Ótimo kiai", "Sensei", Today,
                [new ExamItemData(ExamSection.Kata, "Heian Shodan", ExamScore.Fair, "Rever o embusen")]);
            await repo.SaveChangesAsync(Ct);
        }

        await using var check = new OrganizationRepository(_factory);
        var reloaded = (await check.FindAsync(Slug.From("abt"), Ct))!;
        var member = reloaded.MemberFor("aluno")!;
        Assert.Equal(["heian-shodan"], reloaded.Ranks.Single().Katas);
        Assert.Equal(reloaded.Ranks.Single().Id, member.CurrentRankId);
        var exam = Assert.Single(member.Exams);
        Assert.Equal("Ótimo kiai", exam.Notes);
        var item = Assert.Single(exam.Items);
        Assert.Equal((ExamSection.Kata, "Heian Shodan", ExamScore.Fair, "Rever o embusen"), (item.Section, item.Item, item.Score, item.Comment));
        Assert.Single(Assert.Single((await GetAsync("aluno")).Value.Members).Exams.Single().ToImprove);
        Assert.Single(await check.ListAsync("aluno", Ct));
        Assert.Empty(await check.ListAsync("estranho", Ct));
    }

    [Fact]
    public async Task Members_see_only_themselves_and_outsiders_see_nothing()
    {
        await CreateAsync(org => org.AddMember("aluno", "Aluno", OrganizationRole.Member, Today));

        var asStudent = await GetAsync("aluno");
        Assert.Equal(OrganizationRole.Member, asStudent.Value.MyRole);
        Assert.Equal("aluno", Assert.Single(asStudent.Value.Members).UserId);

        var asSensei = await GetAsync("sensei");
        Assert.Equal(2, asSensei.Value.Members.Count);

        Assert.Equal(OrganizationErrors.NotFound, (await GetAsync("estranho")).Error);
    }

    [Fact]
    public async Task Only_the_responsible_changes_the_program()
    {
        await CreateAsync(org => org.AddMember("aluno", "Aluno", OrganizationRole.Member, Today));
        var command = new ImportProgramCommand("abt", """{"ranks":[{"name":"Faixa azul","grade":"7º kyu","beltColor":"#2563eb","katas":["heian-shodan"]}]}""");

        var denied = await ImportAsync(command, "aluno");
        var allowed = await ImportAsync(command, "sensei");

        Assert.Equal(OrganizationErrors.OnlyResponsible, denied.Error);
        Assert.True(allowed.IsSuccess);
        Assert.Equal("Faixa azul", Assert.Single((await GetAsync("sensei")).Value.Ranks).Name);
        Assert.Equal(OrganizationCommandErrors.InvalidImport, (await ImportAsync(command with { Json = "{" }, "sensei")).Error);
    }

    [Fact]
    public async Task Only_the_responsible_edits_the_details_and_they_are_saved()
    {
        await CreateAsync(org => org.AddMember("aluno", "Aluno", OrganizationRole.Member, Today));
        var command = new UpdateOrganizationCommand("abt", "Academia Brasileira Teste", "ABT", "Dojo central");

        Assert.Equal(OrganizationErrors.OnlyResponsible, (await UpdateAsync(command, "aluno")).Error);
        Assert.True((await UpdateAsync(command, "sensei")).IsSuccess);

        var saved = (await GetAsync("aluno")).Value;
        Assert.Equal("Academia Brasileira Teste", saved.Name);
        Assert.Equal("Dojo central", saved.Description);
    }

    [Fact]
    public async Task Removed_exams_members_and_ranks_are_deleted_from_the_database()
    {
        await CreateAsync(org =>
        {
            var blue = org.SaveRank(null, OrganizationTests.Rank("Faixa azul", "7º kyu")).Value;
            var aluno = org.AddMember("aluno", "Aluno", OrganizationRole.Member, Today).Value;
            org.RecordExam(aluno.Id, blue.Id, Today, true, null, "Sensei", Today,
                [new ExamItemData(ExamSection.Kata, "Heian Shodan", ExamScore.Good)]);
        });

        await using (var repo = new OrganizationRepository(_factory))
        {
            var org = (await repo.FindAsync(Slug.From("abt"), Ct))!;
            var aluno = org.MemberFor("aluno")!;
            Assert.True(org.RemoveExam(aluno.Id, aluno.Exams.Single().Id).IsSuccess);
            await repo.SaveChangesAsync(Ct);
        }

        await using var db = await _factory.CreateDbContextAsync(Ct);
        Assert.Empty(await db.Set<ExamRecord>().ToListAsync(Ct));
        Assert.Empty(await db.Set<ExamItem>().ToListAsync(Ct));
        Assert.Null((await db.Set<OrganizationMember>().SingleAsync(m => m.UserId == "aluno", Ct)).CurrentRankId);

        await using (var repo = new OrganizationRepository(_factory))
        {
            var org = (await repo.FindAsync(Slug.From("abt"), Ct))!;
            Assert.True(org.RemoveMember(org.MemberFor("aluno")!.Id).IsSuccess);
            Assert.True(org.RemoveRank(org.Ranks.Single().Id).IsSuccess);
            await repo.SaveChangesAsync(Ct);
        }

        Assert.False(await db.Set<OrganizationMember>().AnyAsync(m => m.UserId == "aluno", Ct));
        Assert.Empty(await db.Set<OrganizationRank>().ToListAsync(Ct));
    }

    [Fact]
    public async Task A_student_joins_by_invite_link_and_only_the_hash_is_stored()
    {
        await CreateAsync(org => org.AddMember("aluno", "Aluno", OrganizationRole.Member, Today));

        Result<string> denied, created;
        await using (var repo = new OrganizationRepository(_factory))
        {
            denied = await new CreateInviteHandler(new OrganizationAccess(repo, new User("aluno")), repo, TimeProvider.System)
                .Handle(new CreateInviteCommand("abt"), Ct);
            created = await new CreateInviteHandler(new OrganizationAccess(repo, new User("sensei")), repo, TimeProvider.System)
                .Handle(new CreateInviteCommand("abt"), Ct);
        }

        Assert.Equal(OrganizationErrors.OnlyResponsible, denied.Error);
        var token = created.Value;
        await using (var db = await _factory.CreateDbContextAsync(Ct))
        {
            var stored = await db.Set<OrganizationInvite>().SingleAsync(Ct);
            Assert.NotEqual(token, stored.TokenHash);
            Assert.Equal(64, stored.TokenHash.Length);
        }

        await using (var repo = new OrganizationRepository(_factory))
        {
            var preview = await new GetInviteHandler(repo, new User("novo"), TimeProvider.System).Handle(new GetInviteQuery(token), Ct);
            Assert.Equal(("abt", false), (preview.Value.OrganizationSlug, preview.Value.AlreadyMember));
            Assert.Equal(OrganizationErrors.InvalidInvite,
                (await new GetInviteHandler(repo, new User("novo"), TimeProvider.System).Handle(new GetInviteQuery("errado"), Ct)).Error);
        }

        await using (var repo = new OrganizationRepository(_factory))
        {
            var joined = await new AcceptInviteHandler(repo, new User("novo"), TimeProvider.System).Handle(new AcceptInviteCommand(token), Ct);
            Assert.Equal("abt", joined.Value);
        }

        var members = (await GetAsync("sensei")).Value;
        Assert.Equal(OrganizationRole.Member, members.Members.Single(m => m.UserId == "novo").Role);
        Assert.Equal(1, Assert.Single(members.Invites).Uses);
        Assert.Empty((await GetAsync("novo")).Value.Invites);
    }

    [Fact]
    public async Task Attendance_is_saved_and_students_see_only_their_own_count()
    {
        await CreateAsync(org => org.AddMember("aluno", "Aluno", OrganizationRole.Member, Today.AddDays(-10)));
        await using (var repo = new OrganizationRepository(_factory))
        {
            var org = (await repo.FindAsync(Slug.From("abt"), Ct))!;
            var aluno = org.MemberFor("aluno")!;
            org.RecordTraining(Today.AddDays(-3), [aluno.Id], null, "Sensei", Today);
            org.RecordTraining(Today, [], null, "Sensei", Today);
            await repo.SaveChangesAsync(Ct);
        }

        var asStudent = (await GetAsync("aluno")).Value;
        Assert.Equal((1, 2, 50), (asStudent.Me.Attendance.Present, asStudent.Me.Attendance.Total, asStudent.Me.Attendance.Percent));
        Assert.Empty(asStudent.Trainings);
        Assert.Equal(2, (await GetAsync("sensei")).Value.Trainings.Count);
    }

    [Fact]
    public async Task Upgrader_adds_missing_tables_to_an_existing_database()
    {
        await using (var db = await _factory.CreateDbContextAsync(Ct))
        {
            foreach (var table in new[] { "OrganizationTrainings", "OrganizationInvites", "OrganizationExamItems", "OrganizationExams", "OrganizationMembers", "OrganizationRanks", "Organizations" })
            {
#pragma warning disable EF1002
                await db.Database.ExecuteSqlRawAsync($"DROP TABLE \"{table}\"", Ct);
#pragma warning restore EF1002
            }

            await SchemaUpgrader.UpgradeAsync(db, Ct);
            Assert.True(await db.Styles.AnyAsync(Ct));
        }

        await CreateAsync();
        await using var repo = new OrganizationRepository(_factory);
        Assert.NotNull(await repo.FindAsync(Slug.From("abt"), Ct));
    }

    [Fact]
    public async Task Upgrader_adds_a_new_indexed_column_before_its_index()
    {
        await using var db = await _factory.CreateDbContextAsync(Ct);
        await db.Database.ExecuteSqlRawAsync("DROP INDEX \"IX_HistoryEvents_StyleSlug\"", Ct);
        await db.Database.ExecuteSqlRawAsync("ALTER TABLE \"HistoryEvents\" DROP COLUMN \"StyleSlug\"", Ct);

        await SchemaUpgrader.UpgradeAsync(db, Ct);

        Assert.False(await db.HistoryEvents.AnyAsync(e => e.StyleSlug != null, Ct));
    }

    private async Task CreateAsync(Action<Organization>? setup = null)
    {
        await using var repo = new OrganizationRepository(_factory);
        Assert.False(await repo.ExistsAsync(Slug.From("abt"), Ct));
        var org = OrganizationTests.NewOrganization();
        setup?.Invoke(org);
        repo.Add(org);
        await repo.SaveChangesAsync(Ct);
    }

    private async Task<Result<OrganizationDetailsDto>> GetAsync(string userId)
    {
        await using var repo = new OrganizationRepository(_factory);
        return await new GetOrganizationHandler(new OrganizationAccess(repo, new User(userId))).Handle(new GetOrganizationQuery("abt"), Ct);
    }

    private async Task<Result> ImportAsync(ImportProgramCommand command, string userId)
    {
        await using var repo = new OrganizationRepository(_factory);
        return await new ImportProgramHandler(new OrganizationAccess(repo, new User(userId)), repo).Handle(command, Ct);
    }

    private async Task<Result> UpdateAsync(UpdateOrganizationCommand command, string userId)
    {
        await using var repo = new OrganizationRepository(_factory);
        return await new UpdateOrganizationHandler(new OrganizationAccess(repo, new User(userId)), repo).Handle(command, Ct);
    }

    private sealed class User(string id) : ICurrentUser
    {
        public Task<CurrentUserInfo?> GetAsync(CancellationToken cancellationToken) =>
            Task.FromResult<CurrentUserInfo?>(new CurrentUserInfo(id, id, new HashSet<string>()));
    }

    private sealed class Factory(DbContextOptions<KaratepediaDbContext> options) : IDbContextFactory<KaratepediaDbContext>
    {
        public KaratepediaDbContext CreateDbContext() => new(options);
    }
}
