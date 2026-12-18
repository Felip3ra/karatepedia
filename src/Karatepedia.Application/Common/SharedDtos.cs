using Karatepedia.Domain.Sources;

namespace Karatepedia.Application.Common;

public sealed record JapaneseTermDto(string Kanji, string Romaji, string Translation);

/// <summary>Referência curta a uma técnica (para links).</summary>
public sealed record TechniqueRefDto(string Slug, string Romaji, string Kanji, string Translation);

public sealed record CitationDto(
    Guid SourceId,
    string Title,
    string Author,
    int? Year,
    SourceReliability Reliability,
    string? Locator);

/// <summary>Foto de licença livre da Wikimedia Commons, com o crédito que a licença exige.</summary>
public sealed record PictureDto(string Url, string SourcePage, string Author, string License, string? LicenseUrl, string Caption)
{
    public static PictureDto? From(Karatepedia.Domain.Common.Picture? picture) =>
        picture is null ? null : new(picture.Url, picture.SourcePage, picture.Author, picture.License, picture.LicenseUrl, picture.Caption);
}

/// <summary>Pessoa citada no conteúdo; Slug é nulo quando ela ainda não tem verbete.</summary>
public sealed record PersonRefDto(string? Slug, string Name);
