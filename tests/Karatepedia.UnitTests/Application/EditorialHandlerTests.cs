using Karatepedia.Application.Abstractions;
using Karatepedia.Application.Behaviors;
using Karatepedia.Application.Features.Editorial;
using Karatepedia.Application.Features.Users;
using Karatepedia.Domain.Common;
using Karatepedia.Domain.Editorial;
using Karatepedia.Domain.Glossary;

namespace Karatepedia.UnitTests.Application;

public sealed class EditorialHandlerTests
{
    private static readonly CurrentUserInfo Reviewer = new("1", "Sensei Revisor", new HashSet<string> { Roles.Reviewer });
    private static readonly CurrentUserInfo Editor = new("2", "Editor", new HashSet<string> { Roles.Editor });

    [Fact]
    public async Task Approving_records_who_decided_and_clears_the_cache()
    {
        var store = new FakeStore(pending: true);
        var cache = new FakeCache();
        var handler = new ReviewContentHandler(store, new FakeUser(Reviewer), cache, TimeProvider.System);

        var result = await handler.Handle(new ReviewContentCommand(ContentType.Glossary, store.Content.Id, ReviewDecision.Approve), TestContext.Current.CancellationToken);

        Assert.True(result.IsSuccess);
        var saved = Assert.Single(store.Events);
        Assert.Equal(EditorialAction.Approved, saved.Action);
        Assert.Equal("Sensei Revisor", saved.UserName);
        Assert.Equal(ReviewStatus.Reviewed, saved.ResultingStatus);
        Assert.Equal("Sensei Revisor", store.Content.ReviewedBy);
        Assert.Equal(1, cache.Invalidations);
    }

    [Fact]
    public async Task Invalid_transition_saves_nothing()
    {
        var store = new FakeStore(pending: false);
        var handler = new ReviewContentHandler(store, new FakeUser(Reviewer), new FakeCache(), TimeProvider.System);

        var result = await handler.Handle(new ReviewContentCommand(ContentType.Glossary, store.Content.Id, ReviewDecision.Approve), TestContext.Current.CancellationToken);

        Assert.True(result.IsFailure);
        Assert.Empty(store.Events);
    }

    [Theory]
    [InlineData(ReviewDecision.Approve, false)]
    [InlineData(ReviewDecision.RequestChanges, false)]
    [InlineData(ReviewDecision.Submit, true)]
    public async Task Editors_can_only_submit(ReviewDecision decision, bool allowed)
    {
        var behavior = new AuthorizationBehavior<ReviewContentCommand, Result>(new FakeUser(Editor));
        var reached = false;

        var result = await behavior.Handle(
            new ReviewContentCommand(ContentType.Kata, Guid.NewGuid(), decision, "x"),
            (_, _) => { reached = true; return ValueTask.FromResult(Result.Success()); },
            TestContext.Current.CancellationToken);

        Assert.Equal(allowed, reached);
        Assert.Equal(allowed, result.IsSuccess);
    }

    [Fact]
    public async Task Anonymous_users_are_blocked_before_the_handler()
    {
        var behavior = new AuthorizationBehavior<ListReviewQueueQuery, Result<IReadOnlyList<ReviewItemDto>>>(new FakeUser(null));

        var result = await behavior.Handle(new ListReviewQueueQuery(),
            (_, _) => throw new InvalidOperationException("O handler não deveria rodar."), TestContext.Current.CancellationToken);

        Assert.Equal(EditorialErrors.Forbidden, result.Error);
    }

    [Fact]
    public async Task Admin_cannot_remove_own_admin_role()
    {
        var admin = new CurrentUserInfo("a", "Admin", new HashSet<string> { Roles.Admin });
        var handler = new SetUserRoleHandler(new FakeDirectory(admins: 2), new FakeUser(admin));

        var result = await handler.Handle(new SetUserRoleCommand("a", Roles.Admin, false), TestContext.Current.CancellationToken);

        Assert.Equal(SetUserRoleHandler.CannotRemoveOwnAdmin, result.Error);
    }

    [Fact]
    public async Task Last_admin_is_kept()
    {
        var admin = new CurrentUserInfo("a", "Admin", new HashSet<string> { Roles.Admin });
        var handler = new SetUserRoleHandler(new FakeDirectory(admins: 1), new FakeUser(admin));

        var result = await handler.Handle(new SetUserRoleCommand("b", Roles.Admin, false), TestContext.Current.CancellationToken);

        Assert.Equal(SetUserRoleHandler.LastAdmin, result.Error);
    }

    private sealed class FakeUser(CurrentUserInfo? user) : ICurrentUser
    {
        public Task<CurrentUserInfo?> GetAsync(CancellationToken cancellationToken) => Task.FromResult(user);
    }

    private sealed class FakeCache : IContentCache
    {
        public int Invalidations { get; private set; }

        public void InvalidateAll() => Invalidations++;
    }

    private sealed class FakeDirectory(int admins) : IUserDirectory
    {
        public Task<IReadOnlyList<UserDto>> ListAsync(CancellationToken cancellationToken) => Task.FromResult<IReadOnlyList<UserDto>>([]);

        public Task<Result> SetRoleAsync(string userId, string role, bool enabled, CancellationToken cancellationToken) =>
            Task.FromResult(Result.Success());

        public Task<int> CountInRoleAsync(string role, CancellationToken cancellationToken) => Task.FromResult(admins);

        public Task<UserDto?> FindByEmailAsync(string email, CancellationToken cancellationToken) => Task.FromResult<UserDto?>(null);
    }

    private sealed class FakeStore : IEditorialStore
    {
        public FakeStore(bool pending)
        {
            Content = new GlossaryTerm(Guid.NewGuid(), Slug.From("rei"), new JapaneseTerm("礼", "Rei", "Saudação"),
                GlossaryCategory.Dojo, 1, "Cumprimento.");
            Content.Cite(Guid.NewGuid());
            if (pending)
            {
                Content.SubmitForReview();
            }
        }

        public GlossaryTerm Content { get; }

        public List<EditorialEvent> Events { get; } = [];

        public Task<EditableContent?> FindAsync(ContentType type, Guid id, CancellationToken cancellationToken) =>
            Task.FromResult<EditableContent?>(new EditableContent(type, id, "Rei", Content));

        public Task SaveAsync(EditableContent content, EditorialEvent editorialEvent, CancellationToken cancellationToken)
        {
            Events.Add(editorialEvent);
            return Task.CompletedTask;
        }

        public Task<ReviewItemDto?> GetAsync(ContentType type, Guid id, CancellationToken cancellationToken) => throw new NotSupportedException();

        public Task<IReadOnlyList<ReviewItemDto>> ListAsync(ContentType? type, ReviewStatus? status, CancellationToken cancellationToken) => throw new NotSupportedException();

        public Task<IReadOnlyList<EditorialEventDto>> HistoryAsync(ContentType? type, Guid? contentId, int take, CancellationToken cancellationToken) => throw new NotSupportedException();

        public Task<IReadOnlyList<StatusCountDto>> CountsAsync(CancellationToken cancellationToken) => throw new NotSupportedException();
    }
}
