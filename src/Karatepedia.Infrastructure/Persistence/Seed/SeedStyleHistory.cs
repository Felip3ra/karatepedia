using Karatepedia.Domain.History;

namespace Karatepedia.Infrastructure.Persistence.Seed;

/// <summary>
/// Linhas do tempo dos outros estilos, escritas com palavras próprias a partir das fontes citadas.
/// Gōjū, Shitō, Wadō e Kyokushin seguem as páginas oficiais (IOGKF, Shitokai, WIKF e IKO). Uechi, Shōrin e Isshin
/// não têm página oficial consultada: ficam só os marcos em que as fontes concordam, com a divergência na nota.
/// </summary>
internal static class SeedStyleHistory
{
    public static IEnumerable<HistoryEvent> All() =>
    [
        // ---------- Gōjū-ryū ----------
        E("goju-ryu", 1853, HistoryEra.Okinawa, "Nasce Kanryō Higaonna",
            "Higaonna nasce em Naha, em 10 de março. Será o mestre que trouxe da China a base do Naha-te.",
            "10 mar. 1853", "higaonna-kanryo", sources: [SeedStyles.IogkfHistory]),
        E("goju-ryu", 1867, HistoryEra.Okinawa, "Higaonna vai estudar em Fuzhou",
            "Ainda adolescente, Higaonna parte para Fuzhou, na China, e vira aluno interno do mestre Ryū Ryū Ko. Volta a Naha anos depois com as katas que formam a base do estilo.",
            masterSlug: "higaonna-kanryo",
            note: "A IOGKF dá 1867 para a ida e 1891 para a volta, mas fala em 14 anos de estudo, o que não fecha com essas datas.",
            sources: [SeedStyles.IogkfHistory, SeedStyles.BishopOkinawan]),
        E("goju-ryu", 1902, HistoryEra.Okinawa, "Chōjun Miyagi começa com Higaonna",
            "Aos 14 anos, Miyagi passa a treinar com Higaonna, de quem será aluno até a morte do mestre.",
            masterSlug: "miyagi-chojun", sources: [SeedStyles.IogkfHistory]),
        E("goju-ryu", 1915, HistoryEra.Okinawa, "Morre Higaonna; Miyagi vai à China",
            "Com a morte do professor, Miyagi viaja a Fuzhou e passa cerca de dois meses pesquisando a origem do que tinha aprendido.",
            masterSlug: "miyagi-chojun",
            note: "As páginas da IOGKF dão 1915 e 1916 para a morte de Higaonna.",
            sources: [SeedStyles.IogkfHistory]),
        E("goju-ryu", 1926, HistoryEra.Okinawa, "Clube de pesquisa de karatê",
            "Miyagi funda em Okinawa um clube de pesquisa de karatê com Chōmo Hanashiro, Chōyū Motobu e Kenwa Mabuni, reunindo mestres de linhas diferentes.",
            masterSlug: "miyagi-chojun", sources: [SeedStyles.IogkfHistory]),
        E("goju-ryu", 1930, HistoryEra.Japan, "O estilo ganha o nome Gōjū-ryū",
            "Numa demonstração no Japão, um aluno de Miyagi, Jin'an Shinzato, é perguntado sobre o nome do estilo. Miyagi escolhe então \"Gōjū\" (duro e suave), tirado de um verso do Bubishi.",
            masterSlug: "miyagi-chojun", sources: [SeedStyles.IogkfHistory, SeedStyles.BishopOkinawan]),
        E("goju-ryu", 1934, HistoryEra.Japan, "Miyagi ensina no Havaí",
            "Miyagi passa quase um ano ensinando karatê no Havaí, uma das primeiras viagens do estilo para fora do Japão.",
            masterSlug: "miyagi-chojun", sources: [SeedStyles.IogkfHistory]),
        E("goju-ryu", 1940, HistoryEra.Japan, "Nascem as katas Gekisai",
            "Miyagi cria Gekisai Dai Ichi e Gekisai Dai Ni para ensinar os fundamentos a iniciantes.",
            masterSlug: "miyagi-chojun", sources: [SeedStyles.IogkfHistory]),
        E("goju-ryu", 1953, HistoryEra.Modern, "Morre Chōjun Miyagi",
            "Miyagi morre em outubro, em Okinawa. Na Batalha de Okinawa, anos antes, perdera alunos e as anotações de sua pesquisa na China.",
            "Out. 1953", "miyagi-chojun", sources: [SeedStyles.IogkfHistory]),
        E("goju-ryu", 1979, HistoryEra.Modern, "Nasce a IOGKF",
            "Morio Higaonna funda em Poole, na Inglaterra, a International Okinawan Goju-Ryu Karate-do Federation, que leva o Gōjū-ryū de Okinawa a dezenas de países.",
            sources: [SeedStyles.IogkfHistory]),

        // ---------- Shitō-ryū ----------
        E("shito-ryu", 1931, HistoryEra.Japan, "Mabuni cria o Shitō-ryū em Osaka",
            "Kenwa Mabuni, que se mudara para Osaka, dá ao seu karatê o nome Shitō-ryū, unindo as linhas de Itosu e Higaonna. No mesmo ano funda a Dai Nippon Karatedō-kai.",
            masterSlug: "mabuni-kenwa",
            note: "O histórico do Shitokai dá 1931; outra página do mesmo site dá 1934 para a adoção do nome.",
            sources: [SeedStyles.ShitokaiHistory]),
        E("shito-ryu", 1952, HistoryEra.Modern, "Morre Kenwa Mabuni",
            "Mabuni morre em 23 de maio. A associação passa a ser conduzida por seus alunos e por seu filho Ken'ei Mabuni.",
            "23 maio 1952", "mabuni-kenwa", sources: [SeedStyles.ShitokaiHistory]),
        E("shito-ryu", 1955, HistoryEra.Modern, "O estilo chega às Américas",
            "Nos anos 1950, o Shitō-ryū começa a sair do Japão, primeiro para a América Central e do Sul.",
            "Anos 1950", sources: [SeedStyles.ShitokaiHistory]),
        E("shito-ryu", 1964, HistoryEra.Modern, "Nasce o Shitōkai",
            "Em abril, as sedes do leste e do oeste fazem o primeiro campeonato conjunto e a entidade passa a se chamar Shitōkai. Em outubro, entra na recém-criada Federação Japonesa de Karatê (JKF).",
            sources: [SeedStyles.ShitokaiHistory]),
        E("shito-ryu", 1993, HistoryEra.Modern, "Federação mundial do Shitō-ryū",
            "Em 17 de março é fundada a World Shito-ryu Karatedo Federation, que realiza o primeiro campeonato mundial do estilo dias depois.",
            "17 mar. 1993", sources: [SeedStyles.ShitokaiHistory]),
        E("shito-ryu", 1997, HistoryEra.Modern, "Sede própria em Saitama",
            "O Shitōkai inaugura em 12 de abril seu dōjō central, em Asaka, na província de Saitama.",
            "12 abr. 1997", sources: [SeedStyles.ShitokaiHistory]),

        // ---------- Wadō-ryū ----------
        E("wado-ryu", 1892, HistoryEra.Japan, "Nasce Hironori Ōtsuka",
            "Ōtsuka nasce em 1º de junho em Shimodate, na província de Ibaraki. Começa ainda criança no jūjutsu.",
            "1º jun. 1892", "otsuka-hironori", sources: [SeedStyles.WikfAbout]),
        E("wado-ryu", 1920, HistoryEra.Japan, "Mestre de Shindō Yōshin-ryū",
            "Ōtsuka recebe o grau máximo do Shindō Yōshin-ryū jūjutsu, a base que ele levaria para o karatê.",
            "1º jun. 1920", "otsuka-hironori", sources: [SeedStyles.WikfAbout]),
        E("wado-ryu", 1922, HistoryEra.Japan, "Ōtsuka encontra o karatê",
            "Num festival de esportes em Tóquio, Ōtsuka conhece Gichin Funakoshi e passa a treinar com ele. Treina katas também com Kenwa Mabuni.",
            masterSlug: "otsuka-hironori", sources: [SeedStyles.WikfAbout, SeedStyles.OtsukaWado]),
        E("wado-ryu", 1934, HistoryEra.Japan, "O Wadō-ryū se torna um estilo próprio",
            "Ōtsuka deixa de ser assistente de Funakoshi e registra seu estilo, que une os princípios do jūjutsu ao karatê.",
            masterSlug: "otsuka-hironori",
            note: "A própria WIKF dá três datas: maio de 1934 (reconhecimento), 1938 (registro oficial) e 1939 (registro do nome na federação de artes marciais).",
            sources: [SeedStyles.WikfAbout, SeedStyles.WikipediaStyles]),
        E("wado-ryu", 1955, HistoryEra.Modern, "Primeiro campeonato japonês do Wadō-ryū",
            "É realizado o primeiro campeonato nacional do estilo.",
            sources: [SeedStyles.WikfAbout]),
        E("wado-ryu", 1966, HistoryEra.Modern, "Condecoração imperial",
            "Ōtsuka recebe uma condecoração do imperador do Japão pelo trabalho com o karatê.",
            masterSlug: "otsuka-hironori", sources: [SeedStyles.WikfAbout]),
        E("wado-ryu", 1972, HistoryEra.Modern, "Ōtsuka recebe o título de meijin",
            "A Federação Internacional de Artes Marciais lhe concede o título de meijin (mestre), com o 10º dan.",
            masterSlug: "otsuka-hironori", sources: [SeedStyles.WikfAbout]),
        E("wado-ryu", 1982, HistoryEra.Modern, "Morre Hironori Ōtsuka",
            "Em novembro de 1981, Ōtsuka passa o comando do estilo ao filho, Hironori Ōtsuka II, e morre em 19 de janeiro de 1982. A sucessão divide o Wadō-ryū em organizações diferentes.",
            "19 jan. 1982", "otsuka-hironori", sources: [SeedStyles.WikfAbout, SeedStyles.WikipediaStyles]),

        // ---------- Kyokushin ----------
        E("kyokushin", 1923, HistoryEra.Japan, "Nasce Masutatsu Ōyama",
            "Ōyama nasce em 4 de junho, na Coreia, então sob domínio japonês.",
            "4 jun. 1923", "oyama-masutatsu", sources: [SeedStyles.IkoOriginator]),
        E("kyokushin", 1947, HistoryEra.Japan, "Campeão no pós-guerra",
            "Ōyama vence em setembro, em Kyoto, o primeiro campeonato japonês de karatê realizado depois da guerra.",
            "Set. 1947", "oyama-masutatsu", sources: [SeedStyles.IkoOriginator]),
        E("kyokushin", 1948, HistoryEra.Japan, "Treino isolado na montanha",
            "Em abril, Ōyama se isola por cerca de 18 meses no monte Kiyosumi para treinar sozinho.",
            "Abr. 1948", "oyama-masutatsu", sources: [SeedStyles.IkoOriginator]),
        E("kyokushin", 1952, HistoryEra.Modern, "Viagem aos Estados Unidos",
            "Ōyama passa 11 meses nos Estados Unidos fazendo demonstrações em 32 cidades.",
            masterSlug: "oyama-masutatsu", sources: [SeedStyles.IkoOriginator]),
        E("kyokushin", 1954, HistoryEra.Modern, "O Ōyama Dōjō",
            "Ōyama abre seu dōjō em Mejiro, Tóquio. Em 1956 as aulas passam para Ikebukuro.",
            masterSlug: "oyama-masutatsu", sources: [SeedStyles.IkoOriginator]),
        E("kyokushin", 1964, HistoryEra.Modern, "Nasce o Kyokushinkaikan",
            "Com a sede de Ikebukuro pronta, Ōyama funda a International Karate Organization Kyokushinkaikan.",
            masterSlug: "oyama-masutatsu", sources: [SeedStyles.IkoOriginator]),
        E("kyokushin", 1969, HistoryEra.Modern, "Primeiro All Japan Open",
            "Acontece o 1º Campeonato Aberto do Japão, que apresenta o karatê de contato pleno (knockdown).",
            masterSlug: "oyama-masutatsu", sources: [SeedStyles.IkoOriginator]),
        E("kyokushin", 1975, HistoryEra.Modern, "Primeiro Mundial Aberto",
            "Ōyama organiza o 1º Campeonato Mundial Aberto de Karatê.",
            masterSlug: "oyama-masutatsu", sources: [SeedStyles.IkoOriginator]),
        E("kyokushin", 1994, HistoryEra.Modern, "Morre Masutatsu Ōyama",
            "Ōyama morre em 26 de abril, aos 70 anos, de câncer de pulmão.",
            "26 abr. 1994", "oyama-masutatsu", sources: [SeedStyles.IkoOriginator]),

        // ---------- Uechi-ryū ----------
        E("uechi-ryu", 1897, HistoryEra.Okinawa, "Kanbun Uechi vai para Fuzhou",
            "Uechi parte para Fuzhou, na China, onde passa cerca de 13 anos estudando o Pangai-noon com Shū Shiwa.",
            masterSlug: "uechi-kanbun", sources: [SeedStyles.MattsonUechi, SeedStyles.WikipediaStyles]),
        E("uechi-ryu", 1924, HistoryEra.Japan, "Ensino em Wakayama",
            "Nos anos 1920, Uechi se muda para Wakayama, no Japão, onde passa a ensinar a trabalhadores vindos de Okinawa.",
            "Anos 1920", "uechi-kanbun",
            note: "As fontes não concordam sobre o ano em que ele abriu a primeira escola (meados dos anos 1920).",
            sources: [SeedStyles.MattsonUechi, SeedStyles.BishopOkinawan]),
        E("uechi-ryu", 1940, HistoryEra.Japan, "O estilo passa a se chamar Uechi-ryū",
            "O ensino de Kanbun, até então chamado de Pangai-noon, recebe o nome do fundador.",
            masterSlug: "uechi-kanbun",
            note: "Há relatos que situam a mudança de nome depois da morte de Kanbun, em 1948.",
            sources: [SeedStyles.MattsonUechi, SeedStyles.WikipediaStyles]),
        E("uechi-ryu", 1948, HistoryEra.Modern, "Morre Kanbun Uechi",
            "Com a morte do fundador, o filho Kanei Uechi leva o estilo de volta a Okinawa e amplia o currículo além das três katas originais.",
            masterSlug: "uechi-kanbun", sources: [SeedStyles.MattsonUechi, SeedStyles.BishopOkinawan]),

        // ---------- Shōrin-ryū ----------
        E("shorin-ryu", 1933, HistoryEra.Okinawa, "Chibana dá nome ao seu karatê",
            "Chōshin Chibana, aluno de Itosu, chama seu karatê de Shōrin-ryū (小林流, \"floresta pequena\"). É a escola conhecida hoje como Kobayashi-ryū.",
            masterSlug: "chibana-choshin",
            note: "Algumas fontes dão 1929 para o nome.",
            sources: [SeedStyles.BishopOkinawan, SeedStyles.WikipediaStyles]),
        E("shorin-ryu", 1956, HistoryEra.Modern, "Associação de Shōrin-ryū de Okinawa",
            "Chibana funda a Associação de Karatê Shōrin-ryū de Okinawa e é o seu primeiro presidente.",
            masterSlug: "chibana-choshin", sources: [SeedStyles.WikipediaStyles]),
        E("shorin-ryu", 1969, HistoryEra.Modern, "Morre Chōshin Chibana",
            "Chibana morre em Okinawa. Seus alunos fundam várias das associações de Shōrin-ryū que existem hoje.",
            masterSlug: "chibana-choshin", sources: [SeedStyles.BishopOkinawan, SeedStyles.WikipediaStyles]),

        // ---------- Isshin-ryū ----------
        E("isshin-ryu", 1956, HistoryEra.Modern, "Nasce o Isshin-ryū",
            "Em 15 de janeiro, Tatsuo Shimabuku dá ao seu karatê o nome Isshin-ryū, \"estilo de um só coração\", juntando o que aprendeu no Shōrin-ryū e no Gōjū-ryū.",
            "15 jan. 1956", "shimabuku-tatsuo", sources: [SeedStyles.BishopOkinawan, SeedStyles.WikipediaStyles]),
        E("isshin-ryu", 1960, HistoryEra.Modern, "O estilo vai para os Estados Unidos",
            "Fuzileiros navais americanos que treinaram com Shimabuku em Okinawa abrem as primeiras escolas de Isshin-ryū nos Estados Unidos.",
            "Anos 1950–60", "shimabuku-tatsuo", sources: [SeedStyles.BishopOkinawan, SeedStyles.WikipediaStyles]),
        E("isshin-ryu", 1975, HistoryEra.Modern, "Morre Tatsuo Shimabuku",
            "Shimabuku morre em Okinawa. O estilo segue dividido entre associações em Okinawa e nos Estados Unidos.",
            masterSlug: "shimabuku-tatsuo", sources: [SeedStyles.BishopOkinawan, SeedStyles.WikipediaStyles]),
    ];

    private static HistoryEvent E(string style, int year, HistoryEra era, string title, string description,
        string? dateLabel = null, string? masterSlug = null, string? note = null, Guid[]? sources = null)
    {
        var e = new HistoryEvent(SeedIds.For($"history:{style}:{year}:{title}"), year, era, title, description, dateLabel, masterSlug, note, style);
        foreach (var source in sources ?? [])
        {
            e.Cite(source);
        }

        e.SubmitForReview();
        return e;
    }
}
