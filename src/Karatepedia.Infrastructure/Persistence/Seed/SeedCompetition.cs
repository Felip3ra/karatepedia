using Karatepedia.Domain.Common;
using Karatepedia.Domain.Competition;
using Karatepedia.Domain.Sources;

namespace Karatepedia.Infrastructure.Persistence.Seed;

/// <summary>
/// Regras de competição da WKF (edição em vigor desde 1º/1/2026) e da JKA (revisão de 2015), resumidas com palavras próprias.
/// Nenhum trecho dos regulamentos é reproduzido; os artigos ficam no localizador de cada citação.
/// </summary>
internal static class SeedCompetition
{
    public static readonly Guid WkfKumite = SeedIds.Source("wkf-kumite-2026");
    public static readonly Guid WkfKata = SeedIds.Source("wkf-kata-2026");
    public static readonly Guid WkfBulletin = SeedIds.Source("wkf-bulletin-2026");
    public static readonly Guid JkaRules = SeedIds.Source("jka-tournament-rules");

    public static IEnumerable<Source> Sources() =>
    [
        new(WkfKumite, "WKF Kumite Competition Rules 2026", "World Karate Federation (WKF)", SourceKind.OfficialDocument, SourceReliability.Primary, 2026,
            url: "https://www.wkf.net/files/pdf/documents/WKF%202026%20Kumite%20Competition%20Rules%20MASTER%20COPY_V8.pdf",
            notes: "Em vigor desde 1º/1/2026. Conferido na tradução para o português publicada pela CBK (karatedobrasil.com), porque o site da WKF bloqueia acesso automatizado."),
        new(WkfKata, "WKF Kata Competition Rules 2026", "World Karate Federation (WKF)", SourceKind.OfficialDocument, SourceReliability.Primary, 2026,
            url: "https://www.wkf.net/files/pdf/documents/WKF%20Kata%20Competition%20Rules%202026%20MASTER%20COPY_V2.pdf",
            notes: "Em vigor desde 1º/1/2026. Conferido na tradução para o português publicada pela CBK (karatedobrasil.com)."),
        new(WkfBulletin, "WKF Competition Rules Bulletin 2026", "World Karate Federation (WKF), Comissão de Regras", SourceKind.OfficialDocument, SourceReliability.Primary, 2025,
            url: "https://www.wkf.net/files/pdf/documents/WKF%20Competition%20Rules%20Bulletin%202026_V2.pdf",
            notes: "Boletim de dezembro de 2025 que explica as mudanças de 2026 (voto da maioria na kata, toque na pele, vídeo por pontuação)."),
        new(JkaRules, "JKA Tournament Rules & Regulations", "Japan Karate Association (JKA)", SourceKind.OfficialDocument, SourceReliability.Primary, 2015,
            url: "https://www.jka.or.jp/wp/wp-content/uploads/2017/04/Tournament-Rules-Regulations-Text-2015rev.pdf",
            notes: "Revisão de 31/8/2015, a última publicada no site da JKA. Existe uma revisão de abril de 2018, vista só em cópia de terceiros; os pontos resumidos aqui são iguais nas duas."),
    ];

    /// <summary>A ordem de leitura é a posição na lista.</summary>
    public static IEnumerable<CompetitionRule> Rules() => Definitions().Select((define, i) => define(i + 1));

    private static IEnumerable<Func<int, CompetitionRule>> Definitions() =>
    [
        // ---------- WKF ----------
        R("wkf-area-e-tempo", RuleBook.Wkf, RuleTopic.General, "Área e tempo de luta",
            "Kumite e kata usam o mesmo quadrado de tatame. O tempo de luta é contado só enquanto a luta corre: o relógio para a cada interrupção.",
            ["Tatame de 8 × 8 m, com uma faixa externa de 1 m de outra cor, e mais 2 m de área de segurança em volta.",
             "Sênior e Sub-21: 3 minutos. Júnior e Cadete: 2 minutos. Sub-14: 1 minuto e meio.",
             "Em torneios abertos, as lutas eliminatórias podem ser encurtadas em um degrau (de 3 para 2 minutos, de 2 para 1 e meio)."],
            [(WkfKumite, "Art. 1 e 5")]),
        R("wkf-arbitragem", RuleBook.Wkf, RuleTopic.General, "Arbitragem e vídeo",
            "Cada luta tem um árbitro central e quatro juízes nos cantos, acompanhados por um supervisor. Um ponto só vale com a sinalização de pelo menos dois juízes, ou do juiz de vídeo.",
            ["Árbitro (shushin), quatro juízes (fukushin), supervisor da luta (kansa) e supervisor do placar.",
             "Nos grandes eventos há revisão por vídeo: o técnico pede, e o juiz de vídeo revê os últimos segundos do lance.",
             "Desde 2026, o técnico indica no pedido se reclama 1, 2 ou 3 pontos, e a revisão procura só essa pontuação."],
            [(WkfKumite, "Art. 4, 8 e 14"), (WkfBulletin, null)]),
        R("wkf-categorias", RuleBook.Wkf, RuleTopic.General, "Categorias",
            "Há kata individual e por equipes e kumite individual, dividido por peso, e por equipes, em cada faixa etária.",
            ["Kumite sênior masculino: -60, -67, -75, -84 e +84 kg.",
             "Kumite sênior feminino: -50, -55, -61, -68 e +68 kg.",
             "Nas equipes de kumite, o masculino disputa 5 lutas e o feminino, 3.",
             "Faixas etárias: Sênior, Sub-21, Júnior, Cadete e Sub-14."],
            [(WkfKumite, "Art. 3 e Apêndice 3"), (WkfKata, "Apêndice 2")]),

        R("wkf-pontuacao", RuleBook.Wkf, RuleTopic.Kumite, "Yuko, waza-ari e ippon",
            "O kumite da WKF é por pontos acumulados, e o valor depende da técnica e da altura do golpe.",
            ["Yuko, 1 ponto: soco (tsuki) ou golpe de mão (uchi) numa área válida.",
             "Waza-ari, 2 pontos: chute no tronco (chudan).",
             "Ippon, 3 pontos: chute na cabeça ou no pescoço (jodan), ou técnica de mão no adversário que está no chão.",
             "Áreas válidas: chudan, o tronco da pelve até a clavícula (sem o ombro), e jodan, acima da clavícula."],
            [(WkfKumite, "Art. 8")]),
        R("wkf-criterios", RuleBook.Wkf, RuleTopic.Kumite, "Os seis critérios de um ponto",
            "Acertar não basta: a técnica precisa cumprir todos os critérios ao mesmo tempo para ser marcada.",
            ["Boa forma.", "Atitude esportiva.", "Aplicação vigorosa.", "Zanshin, a atenção mantida depois do golpe.", "Momento certo.", "Distância correta."],
            [(WkfKumite, "Art. 8"), (WkfBulletin, null)],
            "Desde 2026 a regra deixa claro que virar de costas ou cair depois da técnica é falta de zanshin, e o ponto não vale."),
        R("wkf-contato", RuleBook.Wkf, RuleTopic.Kumite, "Contato controlado",
            "O golpe tem que chegar com controle. No rosto, ele para perto do alvo; contato forte é falta.",
            ["Adultos: o chute no jodan para a até 5 cm e o golpe de mão a até 2 cm.",
             "Cadetes e Sub-14: até 10 cm no chute e 5 cm na mão.",
             "Desde 2026, o toque leve na pele é aceito em todas as categorias, e o capacete é obrigatório no Sub-14.",
             "Na garganta não pode haver contato nenhum."],
            [(WkfKumite, "Art. 8"), (WkfBulletin, null)]),
        R("wkf-vencedor", RuleBook.Wkf, RuleTopic.Kumite, "Como se vence",
            "A luta acaba antes do tempo com 8 pontos de diferença. Se o tempo acabar, ganha quem tem mais pontos, e os desempates seguem uma ordem fixa.",
            ["Diferença de 8 pontos encerra a luta.",
             "No fim do tempo, vence quem tem mais pontos.",
             "Empatados: vence quem tem o senshu; depois, quem marcou mais ippons; depois, mais waza-aris.",
             "Persistindo o empate, o árbitro e os juízes decidem por maioria (hantei).",
             "Também vence quem tem o adversário desclassificado (hansoku, shikkaku) ou desistente (kiken). Nas eliminatórias individuais não há empate."],
            [(WkfKumite, "Art. 7 e 12")]),
        R("wkf-senshu", RuleBook.Wkf, RuleTopic.Kumite, "Senshu, a vantagem do primeiro ponto",
            "Quem marca primeiro, sem resposta do adversário, ganha o senshu, que decide a luta empatada.",
            ["Se os dois pontuam no mesmo lance, ninguém recebe o senshu, e ele continua em disputa.",
             "O senshu é retirado se o atleta for punido por fugir do combate (sair da área, correr, agarrar) nos últimos 15 segundos.",
             "Também é anulado se o vídeo mostrar que o adversário pontuou no mesmo lance.",
             "Retirado nos últimos 15 segundos, não volta a ser dado a ninguém."],
            [(WkfKumite, "Art. 12")]),

        R("wkf-kata-julgamento", RuleBook.Wkf, RuleTopic.Kata, "Como a kata é julgada",
            "Os atletas se apresentam um de cada vez, em duelo. Cada juiz dá uma nota de 5,0 a 10,0 aos dois, e quem recebe a nota maior leva o voto daquele juiz. Vence quem tem a maioria dos votos, como 4 a 3.",
            ["Sete juízes, sorteados por computador.",
             "As notas não são somadas: cada juiz é um voto.",
             "Sem o equipamento eletrônico, o julgamento é com bandeiras e cinco juízes."],
            [(WkfKata, "Art. 4 e 5"), (WkfBulletin, null)],
            "O sistema mudou muito: bandeiras até 2018, notas somadas a partir de 2020, descarte da maior e da menor nota em 2024 e voto da maioria em 2026. A tradução consultada cita cinco juízes nas eliminatórias num ponto e sete em outros: falta conferir no original em inglês."),
        R("wkf-kata-criterios", RuleBook.Wkf, RuleTopic.Kata, "O que os juízes observam",
            "A nota pesa a técnica e o desempenho atlético, comparando a execução com o estilo de origem da kata.",
            ["Bases, técnicas, transições, ritmo e sincronia, respiração e kime.",
             "Fidelidade ao kihon do estilo, força, velocidade e equilíbrio.",
             "Desde 2026, teatralidade (bater o pé, bater no peito ou no gi, respiração exagerada) é falta grave, e a repetição desclassifica.",
             "O kiai é obrigatório, e o nome da kata deve ser anunciado com clareza depois do cumprimento."],
            [(WkfKata, "Art. 5"), (WkfBulletin, null)]),
        R("wkf-kata-lista", RuleBook.Wkf, RuleTopic.Kata, "Lista oficial e repetição",
            "Só valem as katas da lista oficial da WKF, que reúne 102 katas de vários estilos, entre elas as do Shotokan.",
            ["Exemplos da lista: Heian Shodan a Godan, Tekki Shodan, Bassai Dai, Kankū Dai, Enpi, Jion, Unsu e Gojūshiho Shō, ao lado de katas do Gōjū, Shitō e Wadō.",
             "Para chegar à disputa de medalha são precisos até 5 katas diferentes (4 no Sub-14).",
             "A mesma kata não pode ser feita em duas rodadas seguidas, nem mais de duas vezes no torneio."],
            [(WkfKata, "Art. 5 e Apêndice 1")]),
        R("wkf-kata-equipes", RuleBook.Wkf, RuleTopic.Kata, "Kata por equipes e bunkai",
            "Três atletas fazem a kata juntos, em sincronia. Nas disputas de medalha, a equipe emenda a kata com a demonstração do bunkai.",
            ["Equipe de 3 ou 4 atletas, com 3 em cada rodada.",
             "Kata e bunkai somados têm até 5 minutos, sem cumprimento entre os dois.",
             "No bunkai é proibida a tesoura no pescoço (kani basami)."],
            [(WkfKata, "Art. 3")]),

        R("wkf-penalidades", RuleBook.Wkf, RuleTopic.Penalties, "Escala de penalidades",
            "As faltas sobem por uma escala única, do aviso à desclassificação do torneio.",
            ["Chui: advertência, até três vezes.",
             "Hansoku-chui: último aviso antes da desclassificação.",
             "Hansoku: desclassificação da luta.",
             "Shikkaku: desclassificação do torneio inteiro."],
            [(WkfKumite, "Art. 10")],
            "Até 2020 eram duas escalas separadas, uma para contato e outra para comportamento (chukoku, keikoku, hansoku-chui, hansoku). Em 2024 já era a escala única; o ano exato da mudança falta conferir."),
        R("wkf-faltas", RuleBook.Wkf, RuleTopic.Penalties, "Exemplos de faltas",
            "Além do contato excessivo, a regra pune o perigo, a simulação e a fuga do combate.",
            ["Contato excessivo, e qualquer contato na garganta.",
             "Golpes nos braços, pernas, virilha, articulações ou peito do pé; mão aberta no rosto; cabeçada, joelhada e cotovelada.",
             "Projeções perigosas e, desde 2026, chutar o adversário caído.",
             "Simular ou exagerar uma lesão.",
             "Sair da área (jogai) sem ser empurrado; atacar sem se proteger (mubobi).",
             "Fugir do combate, agarrar ou empurrar sem técnica, e passividade. Fugir nos 15 segundos finais (ato shibaraku) dá no mínimo hansoku-chui e custa o senshu."],
            [(WkfKumite, "Art. 9 e 10"), (WkfBulletin, null)]),

        // ---------- JKA ----------
        R("jka-area-e-tempo", RuleBook.Jka, RuleTopic.General, "Área, tempo e arbitragem",
            "A quadra tem o mesmo tamanho da WKF, mas a luta é mais curta, e cada quadra tem um juiz-chefe além do árbitro.",
            ["Quadra de 8 × 8 m, com 2 m de área de segurança.",
             "Luta de 2 minutos; a final masculina adulta dos campeonatos mundiais e nacionais tem 5 minutos.",
             "Por quadra: um árbitro, um juiz-chefe e quatro juízes."],
            [(JkaRules, "Itens 17, 30 e 31")]),

        R("jka-shobu-ippon", RuleBook.Jka, RuleTopic.Kumite, "Shobu ippon",
            "A competição tradicional do Shotokan imita a ideia de um combate real: um único golpe decisivo encerra a luta.",
            ["Vence quem marca primeiro um ippon, ou dois waza-ari.",
             "É permitido um toque leve.",
             "O regulamento prevê também o shobu sanbon, uma luta mais longa por pontos."],
            [(JkaRules, "Item 19")],
            "O texto da JKA descreve o shobu sanbon de um jeito que não bate com o nome (\"três pontos\"): falta conferir."),
        R("jka-pontuacao", RuleBook.Jka, RuleTopic.Kumite, "Ippon e waza-ari",
            "Não importa se é soco ou chute: o que decide é a qualidade da técnica.",
            ["Alvos: jodan (cabeça e pescoço) e chudan (abdômen, lados e costas).",
             "Critérios: execução e potência, distância e momento, postura e atitude, espírito concentrado e alvo correto.",
             "Ippon: técnica que cumpre todos os critérios, ou casos especiais, como o contra-ataque no instante do ataque (deai), atacar depois de desequilibrar o adversário, uma combinação toda certeira ou o adversário sem defesa.",
             "Waza-ari: técnica boa, mas aquém do ippon. Dois waza-ari valem um ippon.",
             "Ataques simultâneos (aiuchi) não pontuam."],
            [(JkaRules, "Item 21")]),
        R("jka-sem-decisao", RuleBook.Jka, RuleTopic.Kumite, "Luta sem decisão",
            "Se ninguém marca o ippon no tempo, os juízes decidem; havendo empate, a luta se repete.",
            ["Decisão dos juízes (hantei).",
             "Empate leva a uma nova luta (sai-shiai) e, se preciso, a outra (sai-sai-shiai), que pode ser de morte súbita.",
             "Nas finais, a luta continua até haver um vencedor."],
            [(JkaRules, "Itens 22 e 23")]),

        R("jka-kata-bandeiras", RuleBook.Jka, RuleTopic.Kata, "Kata por bandeiras",
            "Os dois atletas fazem ao mesmo tempo a mesma kata, escolhida na hora pelo juiz-chefe, e os juízes votam com bandeiras.",
            ["Juiz-chefe e quatro juízes.",
             "Kata shitei (designadas): Heian Nidan a Godan e Tekki Shodan.",
             "Kata sentei (escolhidas): Bassai Dai, Kankū Dai, Enpi e Jion."],
            [(JkaRules, "Itens 34 a 36")]),
        R("jka-kata-pontos", RuleBook.Jka, RuleTopic.Kata, "Kata por pontos",
            "Um atleta de cada vez, com notas: a maior e a menor são descartadas e as outras, somadas.",
            ["Nota máxima 10.",
             "Juiz-chefe e seis ou quatro juízes.",
             "A kata livre (tokui) sai das 26 katas do Shotokan.",
             "A kata por equipes, com três atletas, é sempre por pontos."],
            [(JkaRules, "Itens 34 a 36")]),

        R("jka-faltas", RuleBook.Jka, RuleTopic.Penalties, "Faltas",
            "As faltas da JKA têm os mesmos nomes da WKF, mas o regulamento é mais curto.",
            ["Hansoku: contato excessivo, projeções perigosas, cabeçada ou nukite nos olhos, por exemplo.",
             "Jogai: sair da área.",
             "Mubobi: atacar sem cuidar da própria defesa.",
             "Shikkaku: desclassificação; kiken: desistência."],
            [(JkaRules, "Itens 24 a 28")]),
    ];

    public static IEnumerable<RuleComparison> Comparison() =>
    [
        C(1, "Kumite", "Pontos acumulados: yuko (1), waza-ari (2) e ippon (3).", "Shobu ippon: um ippon ou dois waza-ari encerram a luta."),
        C(2, "O que vale mais", "A técnica e a altura: chute vale mais que soco, e jodan mais que chudan.", "A qualidade: um soco perfeito vale tanto quanto um chute."),
        C(3, "Tempo de luta (adulto)", "3 minutos.", "2 minutos; 5 na final masculina dos grandes campeonatos."),
        C(4, "Fim antecipado", "8 pontos de diferença.", "O primeiro ippon."),
        C(5, "Empate", "Senshu, depois mais ippons, mais waza-aris e, por fim, decisão (hantei).", "Decisão dos juízes ou nova luta; a final vai até haver vencedor."),
        C(6, "Julgamento da kata", "Duelo com notas de 5 a 10; cada juiz é um voto e vence a maioria.", "Bandeiras, com os dois fazendo a mesma kata ao mesmo tempo, ou notas somadas."),
        C(7, "Repertório de kata", "102 katas de vários estilos.", "Só as katas do Shotokan, com listas designadas (shitei e sentei)."),
        C(8, "Arbitragem", "Árbitro, quatro juízes, supervisor e vídeo nos grandes eventos.", "Árbitro, juiz-chefe e quatro juízes."),
    ];

    private static Func<int, CompetitionRule> R(
        string slug, RuleBook book, RuleTopic topic, string title, string summary, string[] points,
        (Guid Source, string? Locator)[] citations, string? note = null) =>
        order =>
        {
            var rule = new CompetitionRule(SeedIds.For($"rule:{slug}"), Slug.From(slug), book, topic, order, title, summary, points, note);
            foreach (var (source, locator) in citations)
            {
                rule.Cite(source, locator);
            }

            rule.SubmitForReview();
            return rule;
        };

    private static RuleComparison C(int order, string aspect, string wkf, string jka)
    {
        var row = new RuleComparison(SeedIds.For($"rule-comparison:{order}"), order, aspect, wkf, jka);
        row.Cite(WkfKumite);
        row.Cite(WkfKata);
        row.Cite(JkaRules);
        row.SubmitForReview();
        return row;
    }
}
