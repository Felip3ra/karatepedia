using Karatepedia.Domain.Grading;

namespace Karatepedia.Infrastructure.Persistence.Seed;

/// <summary>
/// Programa de exames da sede da JKA (em vigor desde 1º/04/2022).
/// A JKA não define cores de faixa: elas variam por país e organização, por isso não estão aqui.
/// </summary>
internal static class SeedGrading
{
    public const string Jka = "JKA (sede, Japão)";

    private const string GohonKumite = "Gohon kumite (jōdan e chūdan)";
    private const string KihonIppon = "Kihon ippon kumite";
    private const string JiyuIppon = "Jiyū ippon kumite";
    private const string JiyuKumite = "Jiyū kumite";

    public static IEnumerable<GradingRank> All() =>
    [
        R(1, "10º kyū", false, notes: "Somente kihon, no lugar (hachiji-dachi)."),
        R(2, "9º kyū", false, notes: "Somente kihon, no lugar."),
        R(3, "8º kyū", false, GohonKumite, "Kihon em deslocamento.", "Taikyoku Shodan"),
        R(4, "7º kyū", false, GohonKumite, null, "heian-shodan"),
        R(5, "6º kyū", false, KihonIppon, null, "heian-nidan"),
        R(6, "5º kyū", false, KihonIppon, null, "heian-sandan"),
        R(7, "4º kyū", false, KihonIppon, null, "heian-yondan"),
        R(8, "3º kyū", false, JiyuIppon, null, "heian-godan"),
        R(9, "2º kyū", false, JiyuIppon, null, "tekki-shodan"),
        R(10, "1º kyū", false, JiyuIppon, null, "bassai-dai"),
        R(11, "1º dan", true, JiyuIppon, "Bassai Dai e Kanku Dai, mais Empi ou Jion à escolha do candidato. Mínimo de 1 ano de treino como kyū.",
            "bassai-dai", "kanku-dai", "empi", "jion"),
        R(12, "2º a 4º dan", true, JiyuKumite, "Kata preferida (tokui-gata), com perguntas do examinador sobre ela."),
        R(13, "5º dan", true, JiyuKumite, "Katas entre Heian Shodan e Tekki Sandan, à escolha do examinador, mais a kata preferida."),
        R(14, "6º dan", true, JiyuKumite,
            "Katas entre Heian Shodan e Tekki Sandan à escolha do examinador; Bassai Dai, Kanku Dai, Empi ou Jion; a kata preferida; e um relatório técnico entregue uma semana antes."),
        R(15, "7º dan", true, JiyuKumite, "Kata preferida e relatório técnico."),
        R(16, "8º a 10º dan", true, null, "Concedidos por recomendação do Shihankai (conselho de mestres), sem exame."),
    ];

    private static GradingRank R(int order, string rank, bool isDan, string? kumite = null, string? notes = null, params string[] katas)
    {
        var r = new GradingRank(SeedIds.For($"grading:jka:{order}"), Jka, order, rank, isDan, kumite, notes).RequiresKatas(katas);
        r.Cite(SeedSources.JkaDanRanking);
        r.SubmitForReview();
        return r;
    }
}
