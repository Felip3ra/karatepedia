namespace Karatepedia.Domain.Common;

/// <summary>
/// Foto ou ilustração de licença livre, hospedada na Wikimedia Commons.
/// A Karatepedia não guarda imagens de terceiros: mostra o arquivo da Commons com autor, licença e link,
/// como a licença exige. Só entram domínio público, CC0, CC BY e CC BY-SA.
/// </summary>
public sealed record Picture
{
    public const string ImageHost = "https://upload.wikimedia.org/wikipedia/commons/";
    public const string PagePrefix = "https://commons.wikimedia.org/wiki/File:";

    private static readonly string[] FreeLicenses = ["Domínio público", "Public domain", "CC0", "CC BY"];

    public Picture(string url, string sourcePage, string author, string license, string? licenseUrl, string caption)
    {
        Url = url.Trim();
        SourcePage = sourcePage.Trim();
        Author = author.Trim();
        License = license.Trim();
        LicenseUrl = string.IsNullOrWhiteSpace(licenseUrl) ? null : licenseUrl.Trim();
        Caption = caption.Trim();
    }

    /// <summary>Endereço do arquivo em upload.wikimedia.org.</summary>
    public string Url { get; init; }

    /// <summary>Página do arquivo na Commons, com a licença e o histórico.</summary>
    public string SourcePage { get; init; }

    public string Author { get; init; }

    /// <summary>Nome curto da licença, como a Commons mostra (ex.: "CC BY-SA 4.0", "Domínio público").</summary>
    public string License { get; init; }

    public string? LicenseUrl { get; init; }

    /// <summary>Legenda e texto alternativo: o que a imagem mostra.</summary>
    public string Caption { get; init; }

    public bool IsDrawing => Caption.Contains("desenh", StringComparison.OrdinalIgnoreCase)
        || Caption.Contains("ilustra", StringComparison.OrdinalIgnoreCase);

    public static Result<Picture> Create(string url, string sourcePage, string author, string license, string? licenseUrl, string caption)
    {
        if (string.IsNullOrWhiteSpace(url) || !url.Trim().StartsWith(ImageHost, StringComparison.Ordinal))
        {
            return Result.Failure<Picture>(PictureErrors.NotFromCommons);
        }

        if (string.IsNullOrWhiteSpace(sourcePage) || !sourcePage.Trim().StartsWith(PagePrefix, StringComparison.Ordinal))
        {
            return Result.Failure<Picture>(PictureErrors.MissingSourcePage);
        }

        if (string.IsNullOrWhiteSpace(author))
        {
            return Result.Failure<Picture>(PictureErrors.MissingAuthor);
        }

        if (!IsFree(license))
        {
            return Result.Failure<Picture>(PictureErrors.NotFree);
        }

        if (string.IsNullOrWhiteSpace(caption))
        {
            return Result.Failure<Picture>(PictureErrors.MissingCaption);
        }

        return Result.Success(new Picture(url, sourcePage, author, license, licenseUrl, caption));
    }

    /// <summary>Aceita domínio público, CC0, CC BY e CC BY-SA; recusa NC (não comercial) e ND (sem derivadas).</summary>
    public static bool IsFree(string? license)
    {
        if (string.IsNullOrWhiteSpace(license))
        {
            return false;
        }

        var value = license.Trim();
        var restricted = value.Contains("NC", StringComparison.Ordinal) || value.Contains("ND", StringComparison.Ordinal);
        return !restricted && FreeLicenses.Any(l => value.StartsWith(l, StringComparison.OrdinalIgnoreCase));
    }
}

public static class PictureErrors
{
    public static readonly Error NotFromCommons =
        Error.Validation("Picture.NotFromCommons", "Use o endereço do arquivo na Wikimedia Commons (https://upload.wikimedia.org/wikipedia/commons/…).");

    public static readonly Error MissingSourcePage =
        Error.Validation("Picture.MissingSourcePage", "Informe a página do arquivo na Commons (https://commons.wikimedia.org/wiki/File:…).");

    public static readonly Error MissingAuthor =
        Error.Validation("Picture.MissingAuthor", "Informe o autor da imagem, como aparece na Commons (ou \"Autor desconhecido\").");

    public static readonly Error NotFree =
        Error.Validation("Picture.NotFree", "Só aceitamos domínio público, CC0, CC BY e CC BY-SA. Licenças NC ou ND não servem.");

    public static readonly Error MissingCaption =
        Error.Validation("Picture.MissingCaption", "Descreva o que a imagem mostra: vira a legenda e o texto alternativo.");
}
