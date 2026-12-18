using Karatepedia.Domain.Common;
using Karatepedia.Domain.Editorial;
using Karatepedia.Domain.Glossary;

namespace Karatepedia.UnitTests.Domain;

public sealed class EditorialWorkflowTests
{
    private static GlossaryTerm NewTerm(bool cited = true)
    {
        var term = new GlossaryTerm(Guid.NewGuid(), Slug.From("zanshin"), new JapaneseTerm("残心", "Zanshin", "Mente que permanece"),
            GlossaryCategory.Concepts, 1, "Atenção mantida depois da técnica.");
        if (cited)
        {
            term.Cite(Guid.NewGuid());
        }

        return term;
    }

    [Fact]
    public void Full_cycle_submit_request_changes_resubmit_approve()
    {
        var term = NewTerm();

        Assert.True(term.SubmitForReview().IsSuccess);
        Assert.True(term.RequestChanges().IsSuccess);
        Assert.Equal(ReviewStatus.Draft, term.ReviewStatus);

        Assert.True(term.SubmitForReview().IsSuccess);
        Assert.True(term.MarkAsReviewed("Sensei Fulano").IsSuccess);
        Assert.Equal(ReviewStatus.Reviewed, term.ReviewStatus);
        Assert.Equal("Sensei Fulano", term.ReviewedBy);
    }

    [Fact]
    public void Cannot_approve_a_draft()
    {
        var result = NewTerm().MarkAsReviewed("Sensei");

        Assert.Equal(ContentErrors.NotPendingReview, result.Error);
    }

    [Fact]
    public void Cannot_submit_twice()
    {
        var term = NewTerm();
        term.SubmitForReview();

        Assert.Equal(ContentErrors.AlreadyPending, term.SubmitForReview().Error);
    }

    [Fact]
    public void Reopening_reviewed_content_clears_the_reviewer()
    {
        var term = NewTerm();
        term.SubmitForReview();
        term.MarkAsReviewed("Sensei");

        Assert.True(term.RequestChanges().IsSuccess);
        Assert.Null(term.ReviewedBy);
    }

    [Fact]
    public void Draft_cannot_be_sent_back_again() =>
        Assert.Equal(ContentErrors.AlreadyDraft, NewTerm().RequestChanges().Error);

    [Fact]
    public void Requesting_changes_requires_a_comment()
    {
        var result = EditorialEvent.Record(ContentType.Glossary, Guid.NewGuid(), "Zanshin", EditorialAction.ChangesRequested,
            ReviewStatus.Draft, "Sensei", DateTimeOffset.UtcNow, "  ");

        Assert.Equal(EditorialErrors.CommentRequired, result.Error);
    }

    [Fact]
    public void Event_needs_a_user() =>
        Assert.Equal(EditorialErrors.MissingUser, EditorialEvent.Record(ContentType.Kata, Guid.NewGuid(), "Heian Shodan",
            EditorialAction.Approved, ReviewStatus.Reviewed, "", DateTimeOffset.UtcNow, null).Error);

    [Fact]
    public void Editing_approved_content_sends_it_back_to_review()
    {
        var term = NewTerm();
        term.SubmitForReview();
        term.MarkAsReviewed("Sensei");

        var result = term.MarkEdited();

        Assert.True(result.IsSuccess);
        Assert.Equal(ReviewStatus.PendingReview, term.ReviewStatus);
        Assert.Null(term.ReviewedBy);
    }

    [Fact]
    public void Content_cannot_lose_all_its_sources()
    {
        var term = NewTerm();

        var result = term.ReplaceCitations([]);

        Assert.True(result.IsFailure);
        Assert.NotEmpty(term.Citations);
    }

    [Fact]
    public void An_edit_must_say_what_changed()
    {
        var recorded = EditorialEvent.Record(ContentType.Kata, Guid.NewGuid(), "Heian Shodan", EditorialAction.Edited,
            ReviewStatus.PendingReview, "Sensei", DateTimeOffset.UnixEpoch, " ");

        Assert.True(recorded.IsFailure);
    }
}
