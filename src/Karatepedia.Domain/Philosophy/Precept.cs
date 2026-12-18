using Karatepedia.Domain.Common;

namespace Karatepedia.Domain.Philosophy;

public enum PreceptSet
{
    /// <summary>Dōjō Kun: os cinco preceitos do dojo.</summary>
    DojoKun = 1,

    /// <summary>Shōtō Nijū Kun: os vinte princípios de Funakoshi.</summary>
    NijuKun,
}

/// <summary>Preceito filosófico, com o original em japonês e uma tradução própria.</summary>
public sealed class Precept : CitedContent
{
    private Precept()
    {
        Japanese = string.Empty;
        Romaji = string.Empty;
        Translation = string.Empty;
    }

    public Precept(Guid id, PreceptSet set, int number, string japanese, string romaji, string translation, string? explanation = null)
    {
        ArgumentOutOfRangeException.ThrowIfLessThan(number, 1);
        ArgumentException.ThrowIfNullOrWhiteSpace(japanese);
        ArgumentException.ThrowIfNullOrWhiteSpace(translation);

        Id = id;
        Set = set;
        Number = number;
        Japanese = japanese;
        Romaji = romaji;
        Translation = translation;
        Explanation = explanation;
    }

    public PreceptSet Set { get; private set; }

    public int Number { get; private set; }

    public string Japanese { get; private set; }

    public string Romaji { get; private set; }

    public string Translation { get; private set; }

    /// <summary>Comentário com palavras próprias sobre o sentido do preceito.</summary>
    public string? Explanation { get; private set; }
}
