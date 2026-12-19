using Karatepedia.Domain.Common;

namespace Karatepedia.Domain.Editorial;

/// <summary>Tipos de conteúdo que passam pelo fluxo editorial.</summary>
public enum ContentType
{
    Kata = 1,
    Technique,
    Kihon,
    Master,
    History,
    Precept,
    Grading,
    Glossary,
    Style,
    Competition,
    Kumite,
}

public enum EditorialAction
{
    /// <summary>Enviado para revisão.</summary>
    Submitted = 1,

    /// <summary>Aprovado por um revisor.</summary>
    Approved,

    /// <summary>Devolvido para correção.</summary>
    ChangesRequested,

    /// <summary>Conteúdo editado; volta para a fila de revisão.</summary>
    Edited,
}

/// <summary>
/// Registro imutável de uma decisão editorial: quem fez o quê, quando e por quê.
/// É o histórico de revisões de cada conteúdo.
/// </summary>
public sealed class EditorialEvent : Entity
{
    private EditorialEvent()
    {
        ContentTitle = string.Empty;
        UserName = string.Empty;
    }

    private EditorialEvent(Guid id, ContentType contentType, Guid contentId, string contentTitle, EditorialAction action,
        ReviewStatus resultingStatus, string userName, DateTimeOffset at, string? comment)
    {
        Id = id;
        ContentType = contentType;
        ContentId = contentId;
        ContentTitle = contentTitle;
        Action = action;
        ResultingStatus = resultingStatus;
        UserName = userName;
        At = at;
        Comment = comment;
    }

    public ContentType ContentType { get; private set; }

    public Guid ContentId { get; private set; }

    /// <summary>Título no momento da decisão, para o histórico continuar legível mesmo se o título mudar.</summary>
    public string ContentTitle { get; private set; }

    public EditorialAction Action { get; private set; }

    public ReviewStatus ResultingStatus { get; private set; }

    public string UserName { get; private set; }

    public DateTimeOffset At { get; private set; }

    public string? Comment { get; private set; }

    public static Result<EditorialEvent> Record(
        ContentType contentType, Guid contentId, string contentTitle, EditorialAction action,
        ReviewStatus resultingStatus, string userName, DateTimeOffset at, string? comment)
    {
        if (string.IsNullOrWhiteSpace(userName))
        {
            return EditorialErrors.MissingUser;
        }

        if (action is EditorialAction.ChangesRequested or EditorialAction.Edited && string.IsNullOrWhiteSpace(comment))
        {
            return EditorialErrors.CommentRequired;
        }

        return new EditorialEvent(Guid.NewGuid(), contentType, contentId, contentTitle.Trim(), action, resultingStatus,
            userName.Trim(), at, string.IsNullOrWhiteSpace(comment) ? null : comment.Trim());
    }
}

public static class EditorialErrors
{
    public static readonly Error MissingUser =
        Error.Validation("Editorial.MissingUser", "A decisão editorial precisa de um responsável.");

    public static readonly Error CommentRequired =
        Error.Validation("Editorial.CommentRequired", "Explique o que precisa ser corrigido.");

    public static readonly Error Forbidden =
        Error.Forbidden("Editorial.Forbidden", "Você não tem permissão para esta ação.");

    public static Error ContentNotFound(ContentType type, Guid id) =>
        Error.NotFound("Editorial.ContentNotFound", $"Conteúdo {type} '{id}' não encontrado.");
}
