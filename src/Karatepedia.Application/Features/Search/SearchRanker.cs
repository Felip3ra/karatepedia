using System.Globalization;
using System.Text;

namespace Karatepedia.Application.Features.Search;

public enum SearchKind
{
    Kata = 1,
    Technique,
    Glossary,
    Master,
    Kihon,
    History,
    Philosophy,
    Competition,
}

/// <summary>Documento indexável: o que a busca enxerga de cada conteúdo.</summary>
public sealed record SearchDocument(SearchKind Kind, string Title, string? Subtitle, string Url, string Text);

/// <summary>
/// Ranking da busca: função pura, sem dependências, para ser testada isoladamente.
/// Ignora acentos, maiúsculas e hífens ("oi zuki" encontra "Oi-zuki"; "kokutsu" encontra "Kōkutsu-dachi").
/// Todos os termos da consulta precisam aparecer no documento.
/// </summary>
public static class SearchRanker
{
    private const int SnippetLength = 160;

    public static IReadOnlyList<SearchResultDto> Rank(IEnumerable<SearchDocument> documents, string query, int limit)
    {
        ArgumentNullException.ThrowIfNull(documents);
        var tokens = Tokenize(query);
        if (tokens.Count == 0)
        {
            return [];
        }

        var phrase = string.Join(' ', tokens);

        return documents
            .Select(d => (Document: d, Score: Score(d, tokens, phrase)))
            .Where(x => x.Score > 0)
            .OrderByDescending(x => x.Score)
            .ThenBy(x => x.Document.Kind)
            .ThenBy(x => x.Document.Title, StringComparer.OrdinalIgnoreCase)
            .Take(limit)
            .Select(x => new SearchResultDto(x.Document.Kind, x.Document.Title, x.Document.Subtitle, x.Document.Url, Snippet(x.Document.Text, tokens)))
            .ToList();
    }

    /// <summary>Remove acentos e pontuação, deixando palavras minúsculas separadas por espaço.</summary>
    public static string Normalize(string? text)
    {
        if (string.IsNullOrWhiteSpace(text))
        {
            return string.Empty;
        }

        var decomposed = text.ToLowerInvariant().Normalize(NormalizationForm.FormD);
        var builder = new StringBuilder(decomposed.Length);
        var lastWasSpace = true;
        foreach (var c in decomposed)
        {
            var category = CharUnicodeInfo.GetUnicodeCategory(c);
            if (category == UnicodeCategory.NonSpacingMark)
            {
                continue;
            }

            if (char.IsLetterOrDigit(c))
            {
                builder.Append(c);
                lastWasSpace = false;
            }
            else if (!lastWasSpace)
            {
                builder.Append(' ');
                lastWasSpace = true;
            }
        }

        return builder.ToString().Trim().Normalize(NormalizationForm.FormC);
    }

    private static List<string> Tokenize(string? query) =>
        Normalize(query).Split(' ', StringSplitOptions.RemoveEmptyEntries).Distinct().ToList();

    private static int Score(SearchDocument document, IReadOnlyList<string> tokens, string phrase)
    {
        var title = Normalize(document.Title);
        var subtitle = Normalize(document.Subtitle);
        var text = Normalize(document.Text);
        var titleWords = title.Split(' ');

        var score = 0;
        foreach (var token in tokens)
        {
            var tokenScore =
                titleWords.Contains(token) ? 40 :
                titleWords.Any(w => w.StartsWith(token, StringComparison.Ordinal)) ? 25 :
                title.Contains(token, StringComparison.Ordinal) ? 15 :
                subtitle.Contains(token, StringComparison.Ordinal) ? 10 :
                text.Contains(token, StringComparison.Ordinal) ? 3 :
                0;

            if (tokenScore == 0)
            {
                return 0; // todos os termos precisam aparecer
            }

            score += tokenScore;
        }

        // Bônus quando a consulta inteira bate com o título.
        if (title == phrase)
        {
            score += 100;
        }
        else if (title.StartsWith(phrase, StringComparison.Ordinal))
        {
            score += 50;
        }

        return score;
    }

    /// <summary>Trecho do texto em torno da primeira ocorrência, para dar contexto ao resultado.</summary>
    private static string Snippet(string text, IReadOnlyList<string> tokens)
    {
        if (text.Length <= SnippetLength)
        {
            return text;
        }

        var normalized = Normalize(text);
        var hit = tokens.Select(t => normalized.IndexOf(t, StringComparison.Ordinal)).Where(i => i >= 0).DefaultIfEmpty(0).Min();

        // A normalização encurta pouco o texto; a posição aproximada basta para um trecho.
        var start = Math.Clamp(hit - 40, 0, text.Length - SnippetLength);
        if (start > 0)
        {
            var nextSpace = text.IndexOf(' ', start);
            start = nextSpace < 0 ? start : nextSpace + 1;
        }

        var length = Math.Min(SnippetLength, text.Length - start);

        return (start > 0 ? "…" : string.Empty) + text.Substring(start, length).TrimEnd() + (start + length < text.Length ? "…" : string.Empty);
    }
}
