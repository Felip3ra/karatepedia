using Karatepedia.Domain.Common;

namespace Karatepedia.Domain.Sources;

public enum SourceKind
{
    Book,
    OfficialDocument,
    Website,
    Video,
    Article,
}

/// <summary>Hierarquia de confiabilidade das fontes (1 = mais confiável).</summary>
public enum SourceReliability
{
    /// <summary>Os próprios mestres e órgãos oficiais (Funakoshi, JKA, WKF).</summary>
    Primary = 1,

    /// <summary>Livros técnicos de mestres reconhecidos (ex.: Nakayama).</summary>
    TechnicalReference = 2,

    /// <summary>Pesquisa histórica / acadêmica.</summary>
    Historical = 3,

    /// <summary>Vídeos oficiais, entrevistas, revistas especializadas.</summary>
    Complementary = 4,
}

/// <summary>Fonte bibliográfica ou documental citada pelo conteúdo.</summary>
public sealed class Source : Entity
{
    private Source()
    {
        Title = string.Empty;
        Author = string.Empty;
    }

    public Source(
        Guid id,
        string title,
        string author,
        SourceKind kind,
        SourceReliability reliability,
        int? year = null,
        string? publisher = null,
        string? url = null,
        string? notes = null)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(title);
        ArgumentException.ThrowIfNullOrWhiteSpace(author);

        Id = id;
        Title = title.Trim();
        Author = author.Trim();
        Kind = kind;
        Reliability = reliability;
        Year = year;
        Publisher = publisher;
        Url = url;
        Notes = notes;
    }

    public string Title { get; private set; }

    public string Author { get; private set; }

    public SourceKind Kind { get; private set; }

    public SourceReliability Reliability { get; private set; }

    public int? Year { get; private set; }

    public string? Publisher { get; private set; }

    public string? Url { get; private set; }

    public string? Notes { get; private set; }

    public Result Edit(
        string title,
        string author,
        SourceKind kind,
        SourceReliability reliability,
        int? year,
        string? publisher,
        string? url,
        string? notes)
    {
        if (string.IsNullOrWhiteSpace(title) || string.IsNullOrWhiteSpace(author))
        {
            return Result.Failure(Error.Validation("Source.MissingText", "Informe o título e o autor da fonte."));
        }

        Title = title.Trim();
        Author = author.Trim();
        Kind = kind;
        Reliability = reliability;
        Year = year;
        Publisher = string.IsNullOrWhiteSpace(publisher) ? null : publisher.Trim();
        Url = string.IsNullOrWhiteSpace(url) ? null : url.Trim();
        Notes = string.IsNullOrWhiteSpace(notes) ? null : notes.Trim();
        return Result.Success();
    }
}
