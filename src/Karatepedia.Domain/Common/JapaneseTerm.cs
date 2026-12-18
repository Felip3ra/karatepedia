namespace Karatepedia.Domain.Common;

/// <summary>Termo japonês completo: escrita, leitura romanizada e tradução.</summary>
public sealed record JapaneseTerm
{
    public JapaneseTerm(string kanji, string romaji, string translation)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(romaji);
        Kanji = kanji?.Trim() ?? string.Empty;
        Romaji = romaji.Trim();
        Translation = translation?.Trim() ?? string.Empty;
    }

    public string Kanji { get; init; }

    public string Romaji { get; init; }

    public string Translation { get; init; }
}
