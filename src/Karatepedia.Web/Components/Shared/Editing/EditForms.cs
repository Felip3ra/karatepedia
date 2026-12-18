using Karatepedia.Application.Common;
using Karatepedia.Application.Features.Editing;
using Karatepedia.Domain.Katas;

namespace Karatepedia.Web.Components.Shared.Editing;

/// <summary>Modelos mutáveis dos formulários de edição (o Blazor precisa de propriedades com set).</summary>
public sealed class TermForm
{
    public string Kanji { get; set; } = string.Empty;

    public string Romaji { get; set; } = string.Empty;

    public string Translation { get; set; } = string.Empty;

    public static TermForm From(JapaneseTermDto dto) => new() { Kanji = dto.Kanji, Romaji = dto.Romaji, Translation = dto.Translation };

    public JapaneseTermDto ToDto() => new(Kanji.Trim(), Romaji.Trim(), Translation.Trim());
}

public sealed class CitationRow
{
    public Guid SourceId { get; set; }

    public string? Locator { get; set; }

    public static List<CitationRow> From(IEnumerable<CitationInput> citations) =>
        [.. citations.Select(c => new CitationRow { SourceId = c.SourceId, Locator = c.Locator })];

    public static IReadOnlyList<CitationInput> ToInputs(IEnumerable<CitationRow> rows) =>
        [.. rows.Select(r => new CitationInput(r.SourceId, string.IsNullOrWhiteSpace(r.Locator) ? null : r.Locator.Trim()))];
}

public sealed class MovementRow
{
    public string Technique { get; set; } = string.Empty;

    public string Stance { get; set; } = string.Empty;

    public BodySide Side { get; set; } = BodySide.Left;

    public TargetLevel Level { get; set; } = TargetLevel.Chudan;

    public Direction Facing { get; set; } = Direction.N;

    public double X { get; set; }

    public double Y { get; set; }

    public bool IsKiai { get; set; }

    public string? Notes { get; set; }

    public static MovementRow From(MovementInput m) => new()
    {
        Technique = m.Technique, Stance = m.Stance, Side = m.Side, Level = m.Level, Facing = m.Facing,
        X = m.X, Y = m.Y, IsKiai = m.IsKiai, Notes = m.Notes,
    };

    public MovementInput ToInput() => new(Technique, Stance, Side, Level, Facing, X, Y, IsKiai, Notes);

    public MovementRow CopyForNext() => new() { Stance = Stance, Side = Side, Level = Level, Facing = Facing, X = X, Y = Y };
}

/// <summary>Listas de texto editadas como uma linha por item.</summary>
public static class Lines
{
    public static string Join(IEnumerable<string> items) => string.Join('\n', items);

    public static IReadOnlyList<string> Split(string? text) =>
        [.. (text ?? string.Empty).Split('\n').Select(l => l.Trim()).Where(l => l.Length > 0)];
}

/// <summary>Campos da foto de licença livre (Wikimedia Commons). Endereço vazio = sem foto.</summary>
public sealed class PictureForm
{
    public string Url { get; set; } = string.Empty;

    public string SourcePage { get; set; } = string.Empty;

    public string Author { get; set; } = string.Empty;

    public string License { get; set; } = string.Empty;

    public string? LicenseUrl { get; set; }

    public string Caption { get; set; } = string.Empty;

    public bool IsEmpty => string.IsNullOrWhiteSpace(Url);

    public static PictureForm From(PictureDto? dto) => dto is null
        ? new PictureForm()
        : new PictureForm
        {
            Url = dto.Url,
            SourcePage = dto.SourcePage,
            Author = dto.Author,
            License = dto.License,
            LicenseUrl = dto.LicenseUrl,
            Caption = dto.Caption,
        };

    public PictureDto? ToDto() => IsEmpty ? null : new PictureDto(Url, SourcePage, Author, License, LicenseUrl, Caption);
}
