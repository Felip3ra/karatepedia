using Karatepedia.Domain.History;

namespace Karatepedia.Infrastructure.Persistence.Seed;

/// <summary>Linha do tempo do Shotokan. Datas cruzadas entre o histórico da JKA, Harry Cook e a Wikipédia.</summary>
internal static class SeedHistory
{
    public static IEnumerable<HistoryEvent> All() =>
    [
        // ---------- Okinawa ----------
        E(1868, HistoryEra.Okinawa, "Nasce Gichin Funakoshi",
            "Funakoshi nasce em Shuri, Okinawa, em 10 de novembro. Ainda menino, começa a treinar com Asato Ankō e, depois, com Itosu Ankō.",
            "10 nov. 1868", "funakoshi-gichin", sources: [SeedSources.MyWayOfLife, SeedSources.Wikipedia]),
        E(1905, HistoryEra.Okinawa, "O karatê entra na escola",
            "Itosu passa a ensinar karatê numa escola secundária da prefeitura de Okinawa, com um método pensado para estudantes. As katas Pinan (Heian) nascem nesse contexto.",
            masterSlug: "itosu-anko", note: "A data em que o karatê virou parte oficial do currículo escolar não está bem documentada; 1905 é o registro mais próximo encontrado.",
            sources: [SeedSources.Cook, SeedSources.Wikipedia]),
        E(1908, HistoryEra.Okinawa, "Os dez preceitos de Itosu",
            "Itosu escreve uma carta às autoridades de educação e do exército com dez preceitos sobre o karatê: seus benefícios para a saúde e o caráter e o modo de ensiná-lo.",
            "Out. 1908", "itosu-anko", sources: [SeedSources.Cook, SeedSources.Wikipedia]),

        // ---------- Japão ----------
        E(1922, HistoryEra.Japan, "Funakoshi leva o karatê a Tóquio",
            "Funakoshi faz uma demonstração no Kōdōkan, a convite de Jigorō Kanō, criador do judô, acompanhado de Makoto Gima. No mesmo ano se muda para Tóquio e passa a ensinar ali.",
            masterSlug: "funakoshi-gichin", sources: [SeedSources.MyWayOfLife, SeedSources.JkaHistory, SeedSources.Wikipedia]),
        E(1922, HistoryEra.Japan, "Primeiro livro de Funakoshi",
            "Publicação de Tō-te Ryūkyū Kenpō (唐手 琉球拳法), primeiro livro de Funakoshi sobre o karatê.",
            masterSlug: "funakoshi-gichin", sources: [SeedSources.Cook, SeedSources.Wikipedia]),
        E(1935, HistoryEra.Japan, "Karate-dō Kyōhan",
            "Funakoshi publica o Karate-dō Kyōhan (空手道教範), sua principal obra técnica. O título já usa a escrita 空手, \"mão vazia\".",
            masterSlug: "funakoshi-gichin", sources: [SeedSources.Kyohan, SeedSources.Cook]),
        E(1935, HistoryEra.Japan, "De \"mão chinesa\" a \"mão vazia\"",
            "A escrita de karatê muda de 唐手 (\"mão de Tang\", isto é, da China) para 空手 (\"mão vazia\"). A pronúncia continua a mesma, e o nome ganha um sentido filosófico, ligado ao vazio do budismo zen.",
            "Anos 1930", "funakoshi-gichin", note: "As fontes não concordam sobre a data exata. Em 1935 a nova escrita já aparece no título do Kyōhan.",
            sources: [SeedSources.MyWayOfLife, SeedSources.Cook]),
        E(1936, HistoryEra.Japan, "O dojo Shōtōkan",
            "Os alunos de Funakoshi constroem o primeiro dojo dedicado ao karatê em Tóquio, em Mejiro. Ele recebe o nome de Shōtōkan, \"casa de Shōtō\", pseudônimo de poeta de Funakoshi, e o estilo herda o nome.",
            masterSlug: "funakoshi-gichin", note: "Algumas fontes indicam 1939 para a inauguração. Confirmar em Harry Cook.",
            sources: [SeedSources.Cook, SeedSources.Wikipedia]),
        E(1945, HistoryEra.Japan, "Perdas da guerra",
            "O dojo Shōtōkan é destruído nos bombardeios de Tóquio. Em novembro, Yoshitaka Funakoshi morre de tuberculose, aos 39 anos.",
            masterSlug: "funakoshi-yoshitaka", sources: [SeedSources.Cook, SeedSources.Wikipedia]),

        // ---------- JKA e expansão mundial ----------
        E(1949, HistoryEra.Modern, "Fundação da JKA",
            "Alunos de Funakoshi, entre eles Masatoshi Nakayama, Isao Obata e Hidetaka Nishiyama, organizam a Japan Karate Association. Funakoshi é o presidente de honra.",
            "Maio 1949", "nakayama-masatoshi", note: "O histórico oficial da JKA fala em fundação em novembro de 1948; a Wikipédia dá 27 de maio de 1949.",
            sources: [SeedSources.JkaHistory, SeedSources.Wikipedia]),
        E(1956, HistoryEra.Modern, "Programa de formação de instrutores",
            "A JKA cria seu programa de formação de instrutores, que preparou a geração que levaria o Shotokan a outros países.",
            masterSlug: "nakayama-masatoshi", sources: [SeedSources.JkaHistory]),
        E(1957, HistoryEra.Modern, "A JKA é reconhecida oficialmente",
            "Em 10 de abril, o Ministério da Educação do Japão reconhece a JKA como pessoa jurídica.",
            "10 abr. 1957", sources: [SeedSources.JkaHistory]),
        E(1957, HistoryEra.Modern, "Morre Gichin Funakoshi",
            "Funakoshi morre em Tóquio em 26 de abril, cerca de duas semanas após o reconhecimento oficial da JKA.",
            "26 abr. 1957", "funakoshi-gichin", sources: [SeedSources.JkaHistory, SeedSources.Wikipedia]),
        E(1957, HistoryEra.Modern, "Primeiro Campeonato Japonês da JKA",
            "Em outubro, Tóquio sedia o primeiro Campeonato Japonês da JKA. Hirokazu Kanazawa vence o kumite.",
            "Out. 1957", "kanazawa-hirokazu", sources: [SeedSources.JkaHistory, SeedSources.Wikipedia]),
        E(1961, HistoryEra.Modern, "O Shotokan cruza o oceano",
            "Instrutores formados pela JKA começam a se estabelecer no exterior: Hidetaka Nishiyama nos Estados Unidos e Hirokazu Kanazawa no Havaí, entre outros.",
            masterSlug: "nishiyama-hidetaka", sources: [SeedSources.JkaHistory, SeedSources.Wikipedia]),
        E(1970, HistoryEra.Modern, "Primeiro Campeonato Mundial",
            "É fundada a WUKO (World Union of Karate-do Organizations), que realiza em Tóquio o primeiro Campeonato Mundial de Karatê, reunindo vários estilos.",
            sources: [SeedSources.Wikipedia]),
        E(1987, HistoryEra.Modern, "Morre Masatoshi Nakayama",
            "Nakayama morre em Tóquio em 15 de abril, deixando a série Best Karate como referência técnica do Shotokan.",
            "15 abr. 1987", "nakayama-masatoshi", note: "Algumas fontes indicam 14 de abril.",
            sources: [SeedSources.JkaHistory, SeedSources.Wikipedia]),
        E(1992, HistoryEra.Modern, "Nasce a WKF",
            "A WUKO passa a se chamar World Karate Federation (WKF), entidade reconhecida pelo Comitê Olímpico Internacional.",
            sources: [SeedSources.Wikipedia]),
        E(2021, HistoryEra.Modern, "Estreia olímpica",
            "O karatê estreia nos Jogos Olímpicos de Tóquio 2020, realizados em 2021 por causa da pandemia, com disputas de kata e kumite no Nippon Budōkan.",
            "Ago. 2021", sources: [SeedSources.Wikipedia]),
    ];

    private static HistoryEvent E(int year, HistoryEra era, string title, string description,
        string? dateLabel = null, string? masterSlug = null, string? note = null, Guid[]? sources = null)
    {
        var e = new HistoryEvent(SeedIds.For($"history:{year}:{title}"), year, era, title, description, dateLabel, masterSlug, note);
        foreach (var source in sources ?? [])
        {
            e.Cite(source);
        }

        e.SubmitForReview();
        return e;
    }
}
