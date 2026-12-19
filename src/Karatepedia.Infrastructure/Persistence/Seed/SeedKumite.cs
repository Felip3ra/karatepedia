using Karatepedia.Domain.Common;
using Karatepedia.Domain.Kumite;
using Karatepedia.Domain.Sources;

namespace Karatepedia.Infrastructure.Persistence.Seed;

/// <summary>
/// Kumite combinado (yakusoku kumite) do Shotokan, a partir do programa de exames da JKA (2022) e do manual técnico
/// do instrutor da JKA (2008). Texto com palavras próprias.
/// </summary>
internal static class SeedKumite
{
    public static readonly Guid JkaInstructorManual = SeedIds.Source("jka-instructor-manual");

    public static IEnumerable<Source> Sources() =>
    [
        new(JkaInstructorManual, "Technical Manual for the Instructor", "Japan Karate Association (JKA)", SourceKind.OfficialDocument, SourceReliability.Primary, 2008,
            url: "https://www.jka.or.jp/wp/wp-content/uploads/2017/04/tech_manual_instructor.pdf",
            notes: "Manual técnico do instrutor (revisão de maio de 2008). As formas de kumite estão nas seções 12 e 13, com o que o exame de kihon ippon e jiyū ippon avalia."),
    ];

    public static IEnumerable<KumiteForm> Forms() =>
    [
        F(1, "gohon-kumite", "五本組手", "Gohon kumite", "Combate de cinco passos",
            "O primeiro kumite do iniciante. O atacante avança repetindo o mesmo ataque, e o defensor recua defendendo. É uma sequência fixa: o objetivo é aprender as defesas e os ataques básicos com o deslocamento certo.",
            ["O foco é o trabalho de pés: avançar e recuar mantendo a base e a distância.",
             "Para quem já tem experiência, o exercício passa a cobrar velocidade, mudança rápida de corpo e defesa firme.",
             "No programa da JKA aparece no 8º e no 7º kyū, com oi-zuki (junzuki) jodan e chudan."],
            "Na prática dos dojos, o atacante costuma começar recuando com gedan-barai, anunciar o alvo e dar o kiai no último ataque, e o defensor contra-ataca depois do quinto. Isso não está escrito no material oficial consultado."),
        F(2, "sanbon-kumite", "三本組手", "Sanbon kumite", "Combate de três passos",
            "Variação mais curta do gohon kumite, com três ataques. Treina a mesma ligação entre deslocamento, defesa e ataque, com ritmo mais rápido.",
            ["O manual da JKA o descreve junto com o gohon kumite, como forma de treino.",
             "Não é exigido em nenhum nível do programa de exames da JKA (nem no de 2017, nem no de 2022)."]),
        F(3, "kihon-ippon-kumite", "基本一本組手", "Kihon ippon kumite", "Combate básico de um passo",
            "Um único ataque anunciado, uma defesa e um contra-ataque forte. Cada defesa e cada contra-ataque têm a sua distância certa (ma-ai).",
            ["O contra-ataque é escolhido pela distância e pela posição do corpo depois da defesa.",
             "A defesa começa no último instante possível, depois de observar o adversário, e é rápida.",
             "Vale treinar a defesa a partir de bases diferentes.",
             "No programa da JKA vai do 6º ao 4º kyū, somando ataques a cada nível."]),
        F(4, "jiyu-ippon-kumite", "自由一本組手", "Jiyū ippon kumite", "Combate semilivre de um passo",
            "A ponte para o combate livre. Os dois se movem livremente, sem distância fixa; há uma única chance de atacar e de defender.",
            ["Defesa e contra-ataque saem num só fôlego.",
             "Trabalho de pés, mudança de corpo e troca de técnica entram no treino.",
             "No programa da JKA vai do 3º kyū ao 1º dan. O mawashi-geri precisa ser anunciado como jodan ou chudan."]),
        F(5, "jiyu-kumite", "自由組手", "Jiyū kumite", "Combate livre",
            "Combate sem técnicas combinadas, com controle dos golpes. É o kumite do exame a partir do 2º dan.",
            ["Controlar a distância e atrair o adversário.",
             "Aproveitar a oportunidade, encadear combinações e transformar a defesa em ataque.",
             "Saber quando tomar a iniciativa e quando responder."]),
        F(6, "avaliacao", "審査", "Shinsa", "O que o exame observa",
            "O que o manual da JKA manda o examinador observar no kihon ippon e no jiyū ippon kumite.",
            ["Atitude: cortesia, espírito, olhar no adversário e atenção constante.",
             "Distância e ângulo do ataque.",
             "Momento da defesa, tirando o corpo da linha do soco ou do chute.",
             "Contra-ataque adequado à distância criada pela defesa, num só fôlego.",
             "Nada de movimento a mais na perna de apoio; força do corpo inteiro, com o quadril nivelado.",
             "Kiai forte, com corpo e mente concentrados."]),
    ];

    public static IEnumerable<KumiteRequirement> Requirements() =>
    [
        Q(1, "10º e 9º kyū", "nenhum", ["Sem kumite: o exame é só de kihon."]),
        Q(2, "8º e 7º kyū", "gohon-kumite", ["Oi-zuki jodan", "Oi-zuki chudan"]),
        Q(3, "6º kyū", "kihon-ippon-kumite", ["Oi-zuki jodan", "Oi-zuki chudan"], "Os dois lados."),
        Q(4, "5º kyū", "kihon-ippon-kumite", ["Oi-zuki jodan", "Oi-zuki chudan", "Mae-geri chudan"],
            "Os dois lados. O programa cita o mae-geri junto com gedan kakiwake; ler isso como a defesa indicada é interpretação nossa."),
        Q(5, "4º kyū", "kihon-ippon-kumite", ["Oi-zuki jodan", "Oi-zuki chudan", "Mae-geri chudan", "Yoko-geri kekomi chudan"], "Os dois lados."),
        Q(6, "3º kyū", "jiyu-ippon-kumite", ["Oi-zuki jodan", "Oi-zuki chudan", "Mae-geri chudan"], "Os dois lados."),
        Q(7, "2º e 1º kyū", "jiyu-ippon-kumite", ["Oi-zuki jodan", "Oi-zuki chudan", "Mae-geri chudan", "Yoko-geri kekomi chudan", "Mawashi-geri (anunciar jodan ou chudan)"], "Os dois lados."),
        Q(8, "1º dan", "jiyu-ippon-kumite", ["Oi-zuki jodan", "Oi-zuki chudan", "Mae-geri chudan", "Yoko-geri kekomi chudan", "Mawashi-geri jodan"],
            "Os dois lados. O programa lista o mawashi-geri como jodan, mas repete a nota de anunciar jodan ou chudan."),
        Q(9, "2º ao 7º dan", "jiyu-kumite", ["Combate livre."], "A partir dos 60 anos, o candidato pode fazer jiyū ippon kumite no lugar do jiyū kumite."),
        Q(10, "8º ao 10º dan", "nenhum", ["Sem exame técnico: por indicação do conselho de mestres (Shihankai)."]),
    ];

    private static KumiteForm F(int order, string slug, string kanji, string romaji, string translation, string summary, string[] points, string? note = null)
    {
        var form = new KumiteForm(SeedIds.For($"kumite:{slug}"), Slug.From(slug), new JapaneseTerm(kanji, romaji, translation), order, summary, points, note);
        form.Cite(JkaInstructorManual, "Seções 12 e 13");
        if (slug is not "sanbon-kumite" and not "avaliacao")
        {
            form.Cite(SeedSources.JkaDanRanking);
        }

        form.SubmitForReview();
        return form;
    }

    private static KumiteRequirement Q(int order, string level, string formSlug, string[] attacks, string? note = null)
    {
        var requirement = new KumiteRequirement(SeedIds.For($"kumite-requirement:{order}"), order, level, formSlug, attacks, note);
        requirement.Cite(SeedSources.JkaDanRanking);
        requirement.SubmitForReview();
        return requirement;
    }
}
