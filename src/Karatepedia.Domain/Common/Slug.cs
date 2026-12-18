using System.Globalization;
using System.Text;
using System.Text.RegularExpressions;

namespace Karatepedia.Domain.Common;

/// <summary>Identificador amigável de URL (ex.: "heian-shodan").</summary>
public sealed partial record Slug
{
    private Slug(string value) => Value = value;

    public string Value { get; }

    public static Slug From(string text)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(text);

        var normalized = text.Trim().ToLowerInvariant().Normalize(NormalizationForm.FormD);
        var builder = new StringBuilder(normalized.Length);
        foreach (var c in normalized)
        {
            if (CharUnicodeInfo.GetUnicodeCategory(c) != UnicodeCategory.NonSpacingMark)
            {
                builder.Append(c);
            }
        }

        var slug = NonAlphanumeric().Replace(builder.ToString(), "-").Trim('-');
        if (slug.Length == 0)
        {
            throw new ArgumentException("Não foi possível gerar um slug a partir do texto.", nameof(text));
        }

        return new Slug(slug);
    }

    public override string ToString() => Value;

    [GeneratedRegex("[^a-z0-9]+")]
    private static partial Regex NonAlphanumeric();
}
