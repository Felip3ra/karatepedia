using Karatepedia.Application.Features.Search;

namespace Karatepedia.UnitTests.Application;

public sealed class SearchRankerTests
{
    private static readonly SearchDocument[] Docs =
    [
        new(SearchKind.Kata, "Heian Shodan", "平安初段 · Mente pacífica, primeiro nível", "/katas/heian-shodan", "Primeira kata da série Heian."),
        new(SearchKind.Kata, "Heian Nidan", "平安二段 · Mente pacífica, segundo nível", "/katas/heian-nidan", "Segunda kata da série."),
        new(SearchKind.Technique, "Oi-zuki", "追い突き · Soco em perseguição", "/tecnicas/oi-zuki", "Soco com o mesmo lado da perna que avança."),
        new(SearchKind.Technique, "Kōkutsu-dachi", "後屈立ち · Base recuada", "/tecnicas/kokutsu-dachi", "Base com o peso na perna de trás."),
        new(SearchKind.Glossary, "Kiai", "気合 · Grito de concentração", "/glossario#kiai", "Grito curto no momento decisivo. Cada kata tem pontos de kiai."),
        new(SearchKind.Master, "Funakoshi Gichin", "船越義珍 · Fundador do Shotokan", "/mestres/funakoshi-gichin", "Levou o karatê a Tóquio em 1922."),
    ];

    [Theory]
    [InlineData("Kōkutsu-dachi", "kokutsu dachi")]
    [InlineData("Ação, à prova!", "acao a prova")]
    [InlineData("  OI--ZUKI ", "oi zuki")]
    public void Normalize_ignores_accents_case_and_punctuation(string input, string expected) =>
        Assert.Equal(expected, SearchRanker.Normalize(input));

    [Fact]
    public void Exact_title_match_comes_first()
    {
        var results = SearchRanker.Rank(Docs, "kiai", 10);

        Assert.Equal("/glossario#kiai", results[0].Url);
    }

    [Fact]
    public void Accents_and_hyphens_do_not_matter() =>
        Assert.Equal("/tecnicas/kokutsu-dachi", SearchRanker.Rank(Docs, "kokutsu", 10).Single().Url);

    [Fact]
    public void All_terms_must_match()
    {
        var results = SearchRanker.Rank(Docs, "heian segundo", 10);

        Assert.Equal("/katas/heian-nidan", Assert.Single(results).Url);
    }

    [Fact]
    public void Japanese_script_is_searchable() =>
        Assert.Equal("/mestres/funakoshi-gichin", SearchRanker.Rank(Docs, "船越", 10).Single().Url);

    [Fact]
    public void Title_prefix_beats_text_mention()
    {
        var results = SearchRanker.Rank(Docs, "heian", 10);

        Assert.Equal(2, results.Count);
        Assert.All(results, r => Assert.Equal(SearchKind.Kata, r.Kind));
    }

    [Fact]
    public void Limit_is_respected() =>
        Assert.Single(SearchRanker.Rank(Docs, "kata", 1));

    [Theory]
    [InlineData("")]
    [InlineData("   ")]
    [InlineData("---")]
    public void Empty_query_returns_nothing(string query) =>
        Assert.Empty(SearchRanker.Rank(Docs, query, 10));

    [Fact]
    public void Long_text_gets_a_snippet_around_the_match()
    {
        var text = string.Concat(Enumerable.Repeat("palavra qualquer ", 30)) + "zanshin no fim do texto.";
        var doc = new SearchDocument(SearchKind.Glossary, "Termo", null, "/x", text);

        var snippet = SearchRanker.Rank([doc], "zanshin", 10).Single().Snippet;

        Assert.Contains("zanshin", snippet, StringComparison.Ordinal);
        Assert.StartsWith("…", snippet, StringComparison.Ordinal);
        Assert.True(snippet.Length <= 170);
    }
}
