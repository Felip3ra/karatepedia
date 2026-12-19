using Karatepedia.Application.Abstractions;
using Karatepedia.Application.Features.Chat;
using Karatepedia.Application.Features.Search;

namespace Karatepedia.UnitTests.Application;

public sealed class SiteChatTests
{
    private static readonly SearchDocument[] Documents =
    [
        new(SearchKind.Glossary, "Kime", "決め · Decisão", "/glossario#kime", "Concentração máxima de força no instante do impacto."),
        new(SearchKind.Kata, "Heian Shodan", "平安初段", "/katas/heian-shodan", "Primeira kata da série Heian, com 21 movimentos."),
        new(SearchKind.Competition, "Pontuação no kumite", "WKF", "/regras#pontos", "Ippon vale três pontos; waza-ari vale dois; yuko vale um."),
    ];

    private static CancellationToken Ct => TestContext.Current.CancellationToken;

    [Fact]
    public void Retrieval_ignores_question_words_and_finds_the_subject()
    {
        var found = SiteChat.Retrieve(Documents, "O que é kime?");

        Assert.Equal("Kime", Assert.Single(found).Title);
    }

    [Fact]
    public void A_follow_up_uses_the_previous_question_as_context()
    {
        var found = SiteChat.Retrieve(Documents, "e quantos movimentos?", previousQuestion: "Me fala da Heian Shodan");

        Assert.Equal("Heian Shodan", found[0].Title);
    }

    [Fact]
    public void Instructions_number_the_excerpts_and_restrict_answers_to_them()
    {
        var text = SiteChat.Instructions(Documents);

        Assert.Contains("[1] Kime", text, StringComparison.Ordinal);
        Assert.Contains("[3] Pontuação no kumite", text, StringComparison.Ordinal);
        Assert.Contains("SOMENTE", text, StringComparison.Ordinal);
    }

    [Fact]
    public async Task Without_a_model_the_answer_lists_the_excerpts()
    {
        var handler = new AskSiteHandler(new Index(), new Model(configured: false, reply: null));

        var answer = (await handler.Handle(new AskSiteQuery("quanto vale ippon", []), Ct)).Value;

        Assert.False(answer.FromModel);
        Assert.Contains("Pontuação no kumite", answer.Text, StringComparison.Ordinal);
        Assert.Equal("/regras#pontos", answer.Sources[0].Url);
    }

    [Fact]
    public async Task With_a_model_the_answer_is_its_text_and_falls_back_when_it_fails()
    {
        var ok = await new AskSiteHandler(new Index(), new Model(true, "Ippon vale três pontos [1]."))
            .Handle(new AskSiteQuery("quanto vale ippon", []), Ct);
        var failed = await new AskSiteHandler(new Index(), new Model(true, null))
            .Handle(new AskSiteQuery("quanto vale ippon", []), Ct);

        Assert.True(ok.Value.FromModel);
        Assert.Equal("Ippon vale três pontos [1].", ok.Value.Text);
        Assert.False(failed.Value.FromModel);
    }

    [Fact]
    public async Task Questions_outside_the_site_get_no_model_call()
    {
        var model = new Model(true, "inventado");
        var answer = (await new AskSiteHandler(new Index(), model).Handle(new AskSiteQuery("receita de bolo", []), Ct)).Value;

        Assert.Equal(SiteChat.NothingFound, answer.Text);
        Assert.Equal(0, model.Calls);
    }

    private sealed class Index : ISearchIndexSource
    {
        public Task<IReadOnlyList<SearchDocument>> GetDocumentsAsync(CancellationToken cancellationToken) =>
            Task.FromResult<IReadOnlyList<SearchDocument>>(Documents);
    }

    private sealed class Model(bool configured, string? reply) : IChatModel
    {
        public int Calls { get; private set; }

        public bool IsConfigured => configured;

        public Task<string?> CompleteAsync(string instructions, IReadOnlyList<ChatTurn> conversation, CancellationToken cancellationToken)
        {
            Calls++;
            return Task.FromResult(reply);
        }
    }
}
