namespace Karatepedia.Domain.Common;

/// <summary>
/// Conteúdo enciclopédico: toda informação precisa de fonte e passa por revisão.
/// Regra central da Karatepedia: sem citação, o conteúdo não pode ser revisado.
/// </summary>
public abstract class CitedContent : Entity
{
    private readonly List<Citation> _citations = [];

    public IReadOnlyCollection<Citation> Citations => _citations.AsReadOnly();

    public ReviewStatus ReviewStatus { get; private set; } = ReviewStatus.Draft;

    public string? ReviewedBy { get; private set; }

    /// <summary>Foto ou ilustração de licença livre; opcional.</summary>
    public Picture? Picture { get; private set; }

    /// <summary>Troca (ou remove, com nulo) a foto. Quem edita pelo site chama MarkEdited depois.</summary>
    public void ShowPicture(Picture? picture) => Picture = picture;

    public void Cite(Guid sourceId, string? locator = null)
    {
        if (_citations.Any(c => c.SourceId == sourceId && c.Locator == locator))
        {
            return;
        }

        _citations.Add(new Citation(sourceId, locator));
    }

    /// <summary>Troca todas as citações. Conteúdo sem fonte não é aceito.</summary>
    public Result ReplaceCitations(IEnumerable<Citation> citations)
    {
        ArgumentNullException.ThrowIfNull(citations);
        var distinct = citations
            .GroupBy(c => (c.SourceId, c.Locator))
            .Select(g => g.First())
            .ToList();
        if (distinct.Count == 0)
        {
            return Result.Failure(ContentErrors.MissingCitation);
        }

        _citations.Clear();
        _citations.AddRange(distinct);
        return Result.Success();
    }

    /// <summary>
    /// Registra que o conteúdo foi editado: volta para a fila de revisão, mesmo se já estava aprovado.
    /// </summary>
    public Result MarkEdited()
    {
        if (_citations.Count == 0)
        {
            return Result.Failure(ContentErrors.MissingCitation);
        }

        ReviewStatus = ReviewStatus.PendingReview;
        ReviewedBy = null;
        return Result.Success();
    }

    public Result SubmitForReview()
    {
        if (_citations.Count == 0)
        {
            return Result.Failure(ContentErrors.MissingCitation);
        }

        if (ReviewStatus == ReviewStatus.PendingReview)
        {
            return Result.Failure(ContentErrors.AlreadyPending);
        }

        ReviewStatus = ReviewStatus.PendingReview;
        ReviewedBy = null;
        return Result.Success();
    }

    public Result MarkAsReviewed(string reviewer)
    {
        if (string.IsNullOrWhiteSpace(reviewer))
        {
            return Result.Failure(ContentErrors.MissingReviewer);
        }

        if (_citations.Count == 0)
        {
            return Result.Failure(ContentErrors.MissingCitation);
        }

        if (ReviewStatus != ReviewStatus.PendingReview)
        {
            return Result.Failure(ContentErrors.NotPendingReview);
        }

        ReviewStatus = ReviewStatus.Reviewed;
        ReviewedBy = reviewer.Trim();
        return Result.Success();
    }

    /// <summary>Devolve o conteúdo para escrita: a revisão encontrou algo a corrigir.</summary>
    public Result RequestChanges()
    {
        if (ReviewStatus == ReviewStatus.Draft)
        {
            return Result.Failure(ContentErrors.AlreadyDraft);
        }

        ReviewStatus = ReviewStatus.Draft;
        ReviewedBy = null;
        return Result.Success();
    }
}

public static class ContentErrors
{
    public static readonly Error MissingCitation =
        Error.Validation("Content.MissingCitation", "Todo conteúdo precisa de pelo menos uma fonte citada.");

    public static readonly Error MissingReviewer =
        Error.Validation("Content.MissingReviewer", "Informe quem fez a revisão técnica.");

    public static readonly Error NotPendingReview =
        Error.Conflict("Content.NotPendingReview", "Só é possível aprovar conteúdo que está aguardando revisão.");

    public static readonly Error AlreadyPending =
        Error.Conflict("Content.AlreadyPending", "Este conteúdo já está aguardando revisão.");

    public static readonly Error AlreadyDraft =
        Error.Conflict("Content.AlreadyDraft", "Este conteúdo já está em escrita.");
}
