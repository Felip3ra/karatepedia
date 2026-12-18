using Karatepedia.Domain.Sources;

namespace Karatepedia.Infrastructure.Persistence.Seed;

/// <summary>
/// Bibliografia de referência. Apenas metadados bibliográficos: nenhum texto das obras é reproduzido.
/// Páginas e edições exatas devem ser preenchidas na revisão técnica.
/// </summary>
internal static class SeedSources
{
    public static readonly Guid Kyohan = SeedIds.Source("funakoshi-kyohan");
    public static readonly Guid MyWayOfLife = SeedIds.Source("funakoshi-my-way");
    public static readonly Guid Jka = SeedIds.Source("jka-site");
    public static readonly Guid DynamicKarate = SeedIds.Source("nakayama-dynamic");
    public static readonly Guid BestKarate2 = SeedIds.Source("nakayama-best-2");
    public static readonly Guid BestKarate5 = SeedIds.Source("nakayama-best-5");
    public static readonly Guid BestKarateSeries = SeedIds.Source("nakayama-best-series");
    public static readonly Guid Cook = SeedIds.Source("cook-history");
    public static readonly Guid JkaHistory = SeedIds.Source("jka-history");
    public static readonly Guid JkaDanRanking = SeedIds.Source("jka-dan-ranking");
    public static readonly Guid TwentyPrinciples = SeedIds.Source("funakoshi-twenty-principles");
    public static readonly Guid Wikipedia = SeedIds.Source("wikipedia-biographies");

    public static IEnumerable<Source> All() =>
    [
        new(Kyohan, "Karate-dō Kyōhan (空手道教範)", "Gichin Funakoshi", SourceKind.Book, SourceReliability.Primary, 1935,
            notes: "Obra técnica do fundador do Shotokan. Usar o original japonês ou tradução autorizada, citando a edição."),
        new(MyWayOfLife, "Karate-dō: My Way of Life", "Gichin Funakoshi", SourceKind.Book, SourceReliability.Primary, 1975, "Kodansha International",
            notes: "Autobiografia de Funakoshi (tradução para o inglês)."),
        new(Jka, "Japan Karate Association: site oficial", "Japan Karate Association (JKA)", SourceKind.Website, SourceReliability.Primary,
            url: "https://www.jka.or.jp", notes: "Referência para a lista oficial de katas e a organização do Shotokan JKA."),
        new(DynamicKarate, "Dynamic Karate", "Masatoshi Nakayama", SourceKind.Book, SourceReliability.TechnicalReference, 1966, "Kodansha International"),
        new(BestKarate2, "Best Karate, Vol. 2: Fundamentals", "Masatoshi Nakayama", SourceKind.Book, SourceReliability.TechnicalReference, publisher: "Kodansha International",
            notes: "Fundamentos: bases, socos, chutes e defesas. Confirmar ano da edição consultada."),
        new(BestKarate5, "Best Karate, Vol. 5: Heian, Tekki", "Masatoshi Nakayama", SourceKind.Book, SourceReliability.TechnicalReference, publisher: "Kodansha International",
            notes: "Katas Heian e Tekki. Confirmar ano da edição consultada."),
        new(BestKarateSeries, "Best Karate (série, vols. 6 a 11)", "Masatoshi Nakayama", SourceKind.Book, SourceReliability.TechnicalReference, publisher: "Kodansha International",
            notes: "Katas intermediárias e superiores. Citar o volume específico na revisão."),
        new(Cook, "Shotokan Karate: A Precise History", "Harry Cook", SourceKind.Book, SourceReliability.Historical, 2001),
        new(JkaHistory, "JKA: History", "Japan Karate Association (JKA)", SourceKind.Website, SourceReliability.Primary,
            url: "https://www.jka.or.jp/en/about-jka/history/", notes: "Histórico oficial da JKA: fundação, reconhecimento oficial e campeonatos."),
        new(JkaDanRanking, "JKA: DAN Ranking (exames de kyū e dan)", "Japan Karate Association (JKA)", SourceKind.OfficialDocument, SourceReliability.Primary,
            url: "https://www.jka.or.jp/en/about-jka/dan-ranking/", notes: "Programa oficial de exames da sede da JKA, em vigor desde 1º de abril de 2022. Não define cores de faixa."),
        new(TwentyPrinciples, "The Twenty Guiding Principles of Karate", "Gichin Funakoshi (com comentários de Genwa Nakasone; trad. John Teramoto)", SourceKind.Book, SourceReliability.Primary, 2003, "Kodansha International",
            notes: "Os vinte princípios (Shōtō Nijū Kun) com o texto original em japonês."),
        new(Wikipedia, "Wikipédia: verbetes biográficos e históricos", "Wikipédia (en)", SourceKind.Website, SourceReliability.Complementary,
            url: "https://en.wikipedia.org/wiki/Shotokan", notes: "Usada apenas para cruzar datas e locais com as fontes primárias. Divergências ficam registradas em cada verbete."),
    ];
}
