using Karatepedia.Domain.Common;
using Karatepedia.Domain.Katas;

namespace Karatepedia.Infrastructure.Persistence.Seed;

/// <summary>
/// As 26 katas do Shotokan (JKA). O número de movimentos e os significados seguem a bibliografia de referência,
/// mas estão marcados como "aguardando revisão técnica" até serem conferidos com as páginas das obras.
/// </summary>
internal static class SeedKatas
{
    private sealed record KataSeed(string Slug, string Kanji, string Romaji, string Meaning, KataGroup Group, int Moves, string Description, string? Shape = null);

    private static readonly KataSeed[] Katas =
    [
        new("heian-shodan", "平安初段", "Heian Shodan", "Mente pacífica, primeiro nível", KataGroup.Heian, 21,
            "Primeira kata do Shotokan. Ensina gedan-barai, oi-zuki, age-uke e shutō-uke, além das viradas básicas do embusen.", "Forma de I"),
        new("heian-nidan", "平安二段", "Heian Nidan", "Mente pacífica, segundo nível", KataGroup.Heian, 26,
            "Introduz defesas simultâneas, o uraken e o yoko-geri keage.", "Forma de I"),
        new("heian-sandan", "平安三段", "Heian Sandan", "Mente pacífica, terceiro nível", KataGroup.Heian, 20,
            "Trabalha defesas combinadas, o kiba-dachi e técnicas de cotovelo a curta distância.", "Forma de T"),
        new("heian-yondan", "平安四段", "Heian Yondan", "Mente pacífica, quarto nível", KataGroup.Heian, 27,
            "Movimentos mais amplos, com chutes, golpes de cotovelo e mudanças de ritmo.", "Forma de I"),
        new("heian-godan", "平安五段", "Heian Godan", "Mente pacífica, quinto nível", KataGroup.Heian, 23,
            "Encerra a série Heian com um salto e defesas variadas.", "Forma de T"),
        new("tekki-shodan", "鉄騎初段", "Tekki Shodan", "Cavaleiro de ferro, primeiro nível", KataGroup.Tekki, 29,
            "Executada inteiramente em kiba-dachi, em linha lateral. Desenvolve a base e a força do quadril.", "Linha lateral"),
        new("tekki-nidan", "鉄騎二段", "Tekki Nidan", "Cavaleiro de ferro, segundo nível", KataGroup.Tekki, 24,
            "Continua o trabalho lateral em kiba-dachi, com agarrões e defesas a curta distância.", "Linha lateral"),
        new("tekki-sandan", "鉄騎三段", "Tekki Sandan", "Cavaleiro de ferro, terceiro nível", KataGroup.Tekki, 36,
            "A mais longa das Tekki, com sequências rápidas de defesa e contra-ataque.", "Linha lateral"),
        new("bassai-dai", "抜塞大", "Bassai Dai", "Penetrar a fortaleza (maior)", KataGroup.Intermediate, 42,
            "Kata de caráter forte, com mudanças de direção e transições da defesa para o ataque."),
        new("kanku-dai", "観空大", "Kankū Dai", "Contemplar o céu (maior)", KataGroup.Intermediate, 65,
            "Kata longa, considerada uma das preferidas de Funakoshi. Contém muitas das técnicas das Heian."),
        new("jion", "慈恩", "Jion", "Nome de templo (amor e bondade)", KataGroup.Intermediate, 47,
            "Movimentos firmes e diretos, com forte trabalho de base."),
        new("empi", "燕飛", "Empi", "Voo da andorinha", KataGroup.Intermediate, 37,
            "Movimentos rápidos, mudanças de altura e um salto, como uma andorinha."),
        new("hangetsu", "半月", "Hangetsu", "Meia-lua", KataGroup.Intermediate, 41,
            "Movimentos lentos com respiração controlada, em hangetsu-dachi, com passos em meia-lua."),
        new("jitte", "十手", "Jitte", "Dez mãos", KataGroup.Intermediate, 24,
            "Técnicas de defesa contra ataques com bastão, com movimentos sólidos e poderosos."),
        new("gankaku", "岩鶴", "Gankaku", "Garça sobre a rocha", KataGroup.Intermediate, 42,
            "Contém posturas de equilíbrio sobre uma perna, como uma garça."),
        new("bassai-sho", "抜塞小", "Bassai Shō", "Penetrar a fortaleza (menor)", KataGroup.Advanced, 27,
            "Versão menor da Bassai, com técnicas de mão aberta e defesas contra bastão. Conferir a contagem: outro material consultado indica 29 movimentos; aqui seguimos a bibliografia de referência (27)."),
        new("kanku-sho", "観空小", "Kankū Shō", "Contemplar o céu (menor)", KataGroup.Advanced, 47,
            "Versão menor da Kankū, com saltos e mudanças rápidas de direção."),
        new("chinte", "珍手", "Chinte", "Mãos incomuns", KataGroup.Advanced, 33,
            "Contém técnicas pouco usuais, como golpes com a ponta dos dedos e com a base da mão. Conferir a contagem: outro material consultado indica 34 movimentos; aqui seguimos a bibliografia de referência (33)."),
        new("sochin", "壮鎮", "Sōchin", "Força tranquila", KataGroup.Advanced, 40,
            "Executada em grande parte em fudō-dachi (sōchin-dachi), transmitindo estabilidade. Conferir a contagem: outro material consultado indica 37 movimentos; aqui seguimos a bibliografia de referência (40)."),
        new("nijushiho", "二十四歩", "Nijūshiho", "Vinte e quatro passos", KataGroup.Advanced, 24,
            "Alterna movimentos fluidos e explosivos, com um ritmo característico. Conferir a contagem: outro material consultado indica 25 movimentos; aqui seguimos a bibliografia de referência (24)."),
        new("meikyo", "明鏡", "Meikyō", "Espelho polido", KataGroup.Advanced, 33,
            "Conhecida como Rōhai em outros estilos. Termina com um salto."),
        new("wankan", "王冠", "Wankan", "Coroa do rei", KataGroup.Advanced, 24,
            "A kata mais curta do Shotokan. Conferir a contagem: outro material consultado indica 16 movimentos; aqui seguimos a bibliografia de referência (24)."),
        new("jiin", "慈陰", "Jiin", "Nome de templo", KataGroup.Advanced, 35,
            "Da mesma família de Jion e Jitte, compartilha com elas a saudação e o estilo de movimento. Conferir a contagem: outro material consultado indica 34 movimentos; aqui seguimos a bibliografia de referência (35)."),
        new("unsu", "雲手", "Unsu", "Mãos de nuvem", KataGroup.Advanced, 48,
            "Kata avançada e acrobática, com um giro no ar e técnicas com a ponta dos dedos. Conferir a contagem: outro material consultado indica 53 movimentos; aqui seguimos a bibliografia de referência (48)."),
        new("gojushiho-dai", "五十四歩大", "Gojūshiho Dai", "Cinquenta e quatro passos (maior)", KataGroup.Advanced, 67,
            "Uma das katas mais longas e complexas, com muitas técnicas de mão aberta. Conferir a contagem: outro material consultado indica 62 movimentos; aqui seguimos a bibliografia de referência (67)."),
        new("gojushiho-sho", "五十四歩小", "Gojūshiho Shō", "Cinquenta e quatro passos (menor)", KataGroup.Advanced, 65,
            "Variação da Gojūshiho, com técnicas de mão aberta e ritmo diferenciado. Conferir a contagem: outro material consultado indica 55 movimentos; aqui seguimos a bibliografia de referência (65)."),
    ];

    public static IEnumerable<Kata> All(Guid styleId)
    {
        for (var i = 0; i < Katas.Length; i++)
        {
            var seed = Katas[i];
            var kata = new Kata(
                SeedIds.For("kata:" + seed.Slug), styleId, Slug.From(seed.Slug),
                new JapaneseTerm(seed.Kanji, seed.Romaji, seed.Meaning),
                seed.Group, i + 1, seed.Moves, seed.Description, seed.Shape);

            kata.Cite(seed.Group is KataGroup.Heian or KataGroup.Tekki ? SeedSources.BestKarate5 : SeedSources.BestKarateSeries);
            kata.Cite(SeedSources.Jka);

            if (StepByStep.TryGetValue(seed.Slug, out var movements))
            {
                var result = kata.DefineMovements(movements());
                if (result.IsFailure)
                {
                    throw new InvalidOperationException(result.Error.Message);
                }
            }

            if (Videos.TryGetValue(seed.Slug, out var video))
            {
                kata.ShowVideo(video);
            }

            kata.SubmitForReview();
            yield return kata;
        }
    }

    private const string JkaChannel = "Japan Karate Association 公益社団法人日本空手協会";

    /// <summary>Canal oficial da Federação Japonesa de Karatê (JKF), ligado a partir de jkf.ne.jp.</summary>
    private const string JkfChannel = "全日本空手道連盟 [Japan Karatedo Federation] 公式チャンネル";

    /// <summary>Canal oficial da World Karate Federation (selo de verificado no YouTube).</summary>
    private const string WkfChannel = "World Karate Federation";

    /// <summary>
    /// Vídeos de canais oficiais no YouTube, só onde a kata aparece inteira: JKA (youtube.com/@japankarateassociation2049),
    /// JKF (youtube.com/@JKFOFFICIALCHANNEL, série "空手道形教範", demonstração de frente) e WKF (youtube.com/@WKFKarateWorldChamps).
    /// São demonstrações em campeonato, não aulas: a JKA vende o material de ensino em DVD.
    /// </summary>
    private static readonly Dictionary<string, KataVideo> Videos = new()
    {
        ["gojushiho-sho"] = new("m_w694ANE5Y", JkaChannel, "Gojūshiho Shō em campeonato da JKA.", isVertical: true),
        ["unsu"] = new("ekoLETp6j6k", JkaChannel, "Unsu da campeã feminina de kata num campeonato da JKA.", isVertical: true),
        ["sochin"] = new("Bu91GfKvGKE", JkaChannel, "Sōchin de um finalista masculino (4º a 8º lugar) num campeonato da JKA.", isVertical: true),
        ["meikyo"] = new("T3dqKFnhIQ8", JkaChannel, "Meikyō da equipe masculina da República Tcheca, 2º lugar por equipes num campeonato da JKA.", isVertical: true),
        ["bassai-sho"] = new("uKN4HX482cU", JkaChannel, "Bassai Shō em demonstração da JKA.", isVertical: true),
        ["heian-shodan"] = new("_TKccmdk-wc", JkfChannel, "Heian Shodan no manual de katas da Federação Japonesa de Karatê (JKF).", isVertical: false),
        ["heian-nidan"] = new("Ol2a-k-jaPQ", JkfChannel, "Heian Nidan no manual de katas da Federação Japonesa de Karatê (JKF).", isVertical: false),
        ["heian-sandan"] = new("6J5aPAWWHZg", JkfChannel, "Heian Sandan no manual de katas da Federação Japonesa de Karatê (JKF).", isVertical: false),
        ["heian-yondan"] = new("JHmsIaJP7RI", JkfChannel, "Heian Yondan no manual de katas da Federação Japonesa de Karatê (JKF).", isVertical: false),
        ["heian-godan"] = new("h1XeDIABQNc", JkfChannel, "Heian Godan no manual de katas da Federação Japonesa de Karatê (JKF).", isVertical: false),
        ["kanku-dai"] = new("q4CirEcx5bc", JkfChannel, "Kankū Dai no manual de katas designadas da JKF.", isVertical: false),
        ["kanku-sho"] = new("h5Gg8gXzjpk", JkfChannel, "Kankū Shō no manual de katas designadas da JKF.", isVertical: false),
        ["empi"] = new("6E020F9wPBM", JkfChannel, "Enpi no manual de katas designadas da JKF.", isVertical: false),
        ["jion"] = new("R_fH5ABmi84", JkfChannel, "Jion no manual de katas designadas da JKF.", isVertical: false),
        ["gankaku"] = new("GkSSK3r8Kzo", WkfChannel, "Gankaku de Jasmin Bleul (Alemanha) no Campeonato Europeu de 2015.", isVertical: false),
    };

    /// <summary>Vídeo cadastrado no código para cada kata, para atualizar bancos já existentes.</summary>
    public static IEnumerable<(Guid KataId, KataVideo Video)> SeedVideos() =>
        Videos.Select(pair => (SeedIds.For("kata:" + pair.Key), pair.Value));

    /// <summary>Passo a passo atual de cada kata que o tem, para atualizar bancos já existentes.</summary>
    public static IEnumerable<(Guid KataId, List<KataMovement> Movements)> StepByStepMovements() =>
        StepByStep.Select(pair => (SeedIds.For("kata:" + pair.Key), pair.Value()));

    /// <summary>Katas com passo a passo cadastrado.</summary>
    private static readonly Dictionary<string, Func<List<KataMovement>>> StepByStep = new()
    {
        ["heian-shodan"] = HeianShodan,
        ["heian-nidan"] = HeianNidan,
        ["heian-sandan"] = HeianSandan,
        ["heian-yondan"] = HeianYondan,
        ["heian-godan"] = HeianGodan,
        ["tekki-shodan"] = TekkiShodan,
        ["tekki-nidan"] = TekkiNidan,
        ["tekki-sandan"] = TekkiSandan,
        ["bassai-dai"] = BassaiDai,
        ["kanku-dai"] = KankuDai,
    };

    private static KataMovement M(int n, string technique, string stance, BodySide side, TargetLevel level, Direction facing, double x, double y, bool kiai = false, string? notes = null) =>
        new(n, SeedIds.Technique(technique), SeedIds.Technique(stance), side, level, facing, x, y, kiai, notes);

    /// <summary>
    /// Heian Shodan: 21 movimentos, kiai no 9 e no 17. "N" é a frente no início (shomen).
    /// As coordenadas do embusen marcam o centro da base, em passos; conferir na revisão técnica.
    /// </summary>
    private static List<KataMovement> HeianShodan() =>
    [
        M(1, "gedan-barai", "zenkutsu-dachi", BodySide.Left, TargetLevel.Gedan, Direction.W, -0.5, 0, notes: "Vire para a esquerda, avançando o pé esquerdo."),
        M(2, "oi-zuki", "zenkutsu-dachi", BodySide.Right, TargetLevel.Chudan, Direction.W, -1.5, 0),
        M(3, "gedan-barai", "zenkutsu-dachi", BodySide.Right, TargetLevel.Gedan, Direction.E, -0.5, 0, notes: "Giro de 180° pela direita: o pé direito passa para o outro lado do esquerdo."),
        M(4, "tettsui-uchi", "zenkutsu-dachi", BodySide.Right, TargetLevel.None, Direction.E, -0.5, 0, notes: "Recue meio passo com o pé direito e golpeie em arco, de cima para baixo, avançando de novo."),
        M(5, "oi-zuki", "zenkutsu-dachi", BodySide.Left, TargetLevel.Chudan, Direction.E, 0.5, 0),
        M(6, "gedan-barai", "zenkutsu-dachi", BodySide.Left, TargetLevel.Gedan, Direction.N, 0, 0.5, notes: "Vire 90° para a esquerda, levando o pé esquerdo para a linha central, de frente para o shōmen."),
        M(7, "age-uke", "zenkutsu-dachi", BodySide.Right, TargetLevel.Jodan, Direction.N, 0, 1.5, notes: "A mão esquerda abre e sobe antes do age-uke direito."),
        M(8, "age-uke", "zenkutsu-dachi", BodySide.Left, TargetLevel.Jodan, Direction.N, 0, 2.5),
        M(9, "age-uke", "zenkutsu-dachi", BodySide.Right, TargetLevel.Jodan, Direction.N, 0, 3.5, kiai: true),
        M(10, "gedan-barai", "zenkutsu-dachi", BodySide.Left, TargetLevel.Gedan, Direction.E, 0.5, 4, notes: "Giro de 270° para a esquerda, sobre o pé direito."),
        M(11, "oi-zuki", "zenkutsu-dachi", BodySide.Right, TargetLevel.Chudan, Direction.E, 1.5, 4),
        M(12, "gedan-barai", "zenkutsu-dachi", BodySide.Right, TargetLevel.Gedan, Direction.W, 0.5, 4, notes: "Giro de 180° pela direita: o pé direito passa para o outro lado do esquerdo."),
        M(13, "oi-zuki", "zenkutsu-dachi", BodySide.Left, TargetLevel.Chudan, Direction.W, -0.5, 4),
        M(14, "gedan-barai", "zenkutsu-dachi", BodySide.Left, TargetLevel.Gedan, Direction.S, 0, 3.5, notes: "Vire 90° para a esquerda, levando o pé esquerdo de volta à linha central, em direção ao ponto de partida."),
        M(15, "oi-zuki", "zenkutsu-dachi", BodySide.Right, TargetLevel.Chudan, Direction.S, 0, 2.5),
        M(16, "oi-zuki", "zenkutsu-dachi", BodySide.Left, TargetLevel.Chudan, Direction.S, 0, 1.5),
        M(17, "oi-zuki", "zenkutsu-dachi", BodySide.Right, TargetLevel.Chudan, Direction.S, 0, 0.5, kiai: true),
        M(18, "shuto-uke", "kokutsu-dachi", BodySide.Left, TargetLevel.Chudan, Direction.W, -0.5, 0, notes: "Giro de 270° para a esquerda, sobre o pé direito."),
        M(19, "shuto-uke", "kokutsu-dachi", BodySide.Right, TargetLevel.Chudan, Direction.NW, -1.2, 0.7, notes: "Passo a 45°, na diagonal."),
        M(20, "shuto-uke", "kokutsu-dachi", BodySide.Right, TargetLevel.Chudan, Direction.E, 0.5, 0, notes: "Giro de 135° pela direita, levando o pé direito para o outro lado."),
        M(21, "shuto-uke", "kokutsu-dachi", BodySide.Left, TargetLevel.Chudan, Direction.NE, 1.2, 0.7, notes: "Passo a 45°, na diagonal. Depois, yame: retorne à posição inicial."),
    ];

    // As sequências abaixo seguem a contagem da JKA e foram cruzadas entre duas descrições públicas.
    // Onde as descrições divergem, a nota do movimento diz o que conferir no Best Karate, Vol. 5.

    /// <summary>Heian Nidan: 26 movimentos, kiai no 11 e no 26.</summary>
    private static List<KataMovement> HeianNidan() =>
    [
        M(1, "haiwan-uke", "kokutsu-dachi", BodySide.Left, TargetLevel.Jodan, Direction.W, -0.5, 0, notes: "Vire 90° para a esquerda. O antebraço direito fica à frente da testa (hitai-gamae)."),
        M(2, "tettsui-uchi", "kokutsu-dachi", BodySide.Right, TargetLevel.Jodan, Direction.W, -0.5, 0, notes: "No lugar: a mão esquerda desvia (nagashi-uke) enquanto o punho direito golpeia em arco. Conferir: uma das fontes descreve como ura-zuki."),
        M(3, "yoko-zuki", "kokutsu-dachi", BodySide.Left, TargetLevel.Chudan, Direction.W, -0.5, 0, notes: "Soco lateral com a esquerda (sokumen-zuki); a direita volta ao quadril."),
        M(4, "haiwan-uke", "kokutsu-dachi", BodySide.Right, TargetLevel.Jodan, Direction.E, 0.5, 0, notes: "Giro de 180° pela direita."),
        M(5, "tettsui-uchi", "kokutsu-dachi", BodySide.Left, TargetLevel.Jodan, Direction.E, 0.5, 0, notes: "Espelho do movimento 2."),
        M(6, "yoko-zuki", "kokutsu-dachi", BodySide.Right, TargetLevel.Chudan, Direction.E, 0.5, 0),
        M(7, "yoko-geri-keage", "kata-ashi-dachi", BodySide.Right, TargetLevel.Chudan, Direction.E, 0.5, 0, notes: "Punhos no quadril esquerdo (koshi-gamae); depois chute lateral com a direita e uraken direito ao mesmo tempo."),
        M(8, "shuto-uke", "kokutsu-dachi", BodySide.Left, TargetLevel.Chudan, Direction.N, 0, 0.5, notes: "Após o chute, vire 90° para a esquerda, de frente para o shōmen."),
        M(9, "shuto-uke", "kokutsu-dachi", BodySide.Right, TargetLevel.Chudan, Direction.N, 0, 1.5),
        M(10, "shuto-uke", "kokutsu-dachi", BodySide.Left, TargetLevel.Chudan, Direction.N, 0, 2.5),
        M(11, "nukite", "zenkutsu-dachi", BodySide.Right, TargetLevel.Chudan, Direction.N, 0, 3.5, kiai: true, notes: "Shihon-nukite com a direita; a mão esquerda pressiona para baixo (osae-uke)."),
        M(12, "shuto-uke", "kokutsu-dachi", BodySide.Left, TargetLevel.Chudan, Direction.E, 0.5, 4, notes: "Giro de 270° para a esquerda."),
        M(13, "shuto-uke", "kokutsu-dachi", BodySide.Right, TargetLevel.Chudan, Direction.SE, 1.2, 3.3, notes: "Passo a 45°, na diagonal."),
        M(14, "shuto-uke", "kokutsu-dachi", BodySide.Right, TargetLevel.Chudan, Direction.W, -0.5, 4, notes: "Giro de 135° pela direita."),
        M(15, "shuto-uke", "kokutsu-dachi", BodySide.Left, TargetLevel.Chudan, Direction.SW, -1.2, 3.3, notes: "Passo a 45°, na diagonal."),
        M(16, "uchi-uke", "zenkutsu-dachi", BodySide.Right, TargetLevel.Chudan, Direction.S, 0, 3.5, notes: "Vire em direção ao ponto de partida. Defesa com o braço oposto à perna da frente (gyaku-hanmi)."),
        M(17, "mae-geri", "kata-ashi-dachi", BodySide.Right, TargetLevel.Chudan, Direction.S, 0, 3.5),
        M(18, "gyaku-zuki", "zenkutsu-dachi", BodySide.Left, TargetLevel.Chudan, Direction.S, 0, 2.5, notes: "Assente o pé direito à frente e soque com a esquerda."),
        M(19, "uchi-uke", "zenkutsu-dachi", BodySide.Left, TargetLevel.Chudan, Direction.S, 0, 2.5, notes: "No lugar, girando o quadril (gyaku-hanmi)."),
        M(20, "mae-geri", "kata-ashi-dachi", BodySide.Left, TargetLevel.Chudan, Direction.S, 0, 2.5),
        M(21, "gyaku-zuki", "zenkutsu-dachi", BodySide.Right, TargetLevel.Chudan, Direction.S, 0, 1.5, notes: "Assente o pé esquerdo à frente e soque com a direita."),
        M(22, "morote-uke", "zenkutsu-dachi", BodySide.Right, TargetLevel.Chudan, Direction.S, 0, 0.5, notes: "Avance o pé direito; o punho esquerdo apoia o cotovelo direito."),
        M(23, "gedan-barai", "zenkutsu-dachi", BodySide.Left, TargetLevel.Gedan, Direction.W, -0.5, 0, notes: "Giro para a esquerda. Conferir o ângulo: uma das fontes descreve 90°."),
        M(24, "age-uke", "zenkutsu-dachi", BodySide.Right, TargetLevel.Jodan, Direction.NW, -1.2, 0.7, notes: "Passo a 45°. Conferir: uma das fontes descreve antes um age-uke com a mão esquerda aberta."),
        M(25, "gedan-barai", "zenkutsu-dachi", BodySide.Right, TargetLevel.Gedan, Direction.E, 0.5, 0, notes: "Giro de 135° pela direita."),
        M(26, "age-uke", "zenkutsu-dachi", BodySide.Left, TargetLevel.Jodan, Direction.NE, 1.2, 0.7, kiai: true, notes: "Passo a 45°. Depois, yame."),
    ];

    /// <summary>Heian Sandan: 20 movimentos, kiai no 10 e no 20.</summary>
    private static List<KataMovement> HeianSandan() =>
    [
        M(1, "uchi-uke", "kokutsu-dachi", BodySide.Left, TargetLevel.Chudan, Direction.W, -1, 0, notes: "Vire 90° para a esquerda."),
        M(2, "uchi-uke", "heisoku-dachi", BodySide.Right, TargetLevel.Chudan, Direction.W, -1, 0, notes: "Una os pés: uchi-uke com a direita e gedan-barai com a esquerda, ao mesmo tempo."),
        M(3, "uchi-uke", "heisoku-dachi", BodySide.Left, TargetLevel.Chudan, Direction.W, -1, 0, notes: "Inverta: uchi-uke com a esquerda e gedan-barai com a direita."),
        M(4, "uchi-uke", "kokutsu-dachi", BodySide.Right, TargetLevel.Chudan, Direction.E, 1, 0, notes: "Giro de 180° pela direita."),
        M(5, "uchi-uke", "heisoku-dachi", BodySide.Left, TargetLevel.Chudan, Direction.E, 1, 0, notes: "Uchi-uke com a esquerda e gedan-barai com a direita."),
        M(6, "uchi-uke", "heisoku-dachi", BodySide.Right, TargetLevel.Chudan, Direction.E, 1, 0, notes: "Uchi-uke com a direita e gedan-barai com a esquerda."),
        M(7, "morote-uke", "kokutsu-dachi", BodySide.Left, TargetLevel.Chudan, Direction.N, 0, 1, notes: "Vire 90° para a esquerda, de frente para o shōmen."),
        M(8, "nukite", "zenkutsu-dachi", BodySide.Right, TargetLevel.Chudan, Direction.N, 0, 2, notes: "Shihon-nukite com a direita; a esquerda pressiona (osae-uke)."),
        M(9, "tettsui-uchi", "kiba-dachi", BodySide.Left, TargetLevel.Chudan, Direction.N, 0, 3, notes: "Leve a mão direita às costas e gire 180° pela esquerda, avançando para kiba-dachi; golpe circular com a esquerda."),
        M(10, "oi-zuki", "zenkutsu-dachi", BodySide.Right, TargetLevel.Chudan, Direction.N, 0, 4, kiai: true),
        M(11, "koshi-gamae", "heisoku-dachi", BodySide.Both, TargetLevel.None, Direction.S, 0, 4, notes: "Lento: gire 180° pela esquerda, una os pés e leve os punhos ao quadril."),
        M(12, "empi-uchi", "kiba-dachi", BodySide.Right, TargetLevel.Chudan, Direction.E, 0, 3, notes: "Pisada (fumikomi) com o pé direito e cotovelada lateral, avançando em direção ao ponto de partida."),
        M(13, "uraken-uchi", "kiba-dachi", BodySide.Right, TargetLevel.Jodan, Direction.E, 0, 3, notes: "Uraken vertical com a mesma mão; o punho volta ao quadril."),
        M(14, "empi-uchi", "kiba-dachi", BodySide.Left, TargetLevel.Chudan, Direction.W, 0, 2, notes: "Giro de 180° pela direita, pisada com o pé esquerdo."),
        M(15, "uraken-uchi", "kiba-dachi", BodySide.Left, TargetLevel.Jodan, Direction.W, 0, 2),
        M(16, "empi-uchi", "kiba-dachi", BodySide.Right, TargetLevel.Chudan, Direction.E, 0, 1, notes: "Giro de 180° pela esquerda, pisada com o pé direito."),
        M(17, "uraken-uchi", "kiba-dachi", BodySide.Right, TargetLevel.Jodan, Direction.E, 0, 1),
        M(18, "oi-zuki", "zenkutsu-dachi", BodySide.Left, TargetLevel.Chudan, Direction.S, 0, 0, notes: "Antes, a mão direita faz tate-shutō-uke lentamente; depois avance com oi-zuki esquerdo. Conferir: uma das fontes conta isso como dois movimentos."),
        M(19, "tsukiage", "kiba-dachi", BodySide.Right, TargetLevel.Jodan, Direction.W, 0, -1, notes: "Avance o pé direito e gire 180° pela esquerda para kiba-dachi: soco com a direita por cima do ombro e cotovelada para trás (ushiro-empi) com a esquerda."),
        M(20, "tsukiage", "kiba-dachi", BodySide.Left, TargetLevel.Jodan, Direction.W, 0, -0.5, kiai: true, notes: "Deslize (yori-ashi) e inverta os braços. Depois, yame."),
    ];

    /// <summary>Heian Yondan: 27 movimentos, kiai no 13 e no 25.</summary>
    private static List<KataMovement> HeianYondan() =>
    [
        M(1, "haiwan-uke", "kokutsu-dachi", BodySide.Left, TargetLevel.Jodan, Direction.W, -0.5, 0, notes: "Lento. Vire 90° para a esquerda com as mãos abertas; a direita protege a testa. Uma das fontes chama de tate-haishu-uke."),
        M(2, "haiwan-uke", "kokutsu-dachi", BodySide.Right, TargetLevel.Jodan, Direction.E, -0.5, 0, notes: "Lento. Giro de 180° no lugar, pela direita: os pés só giram."),
        M(3, "juji-uke", "zenkutsu-dachi", BodySide.Both, TargetLevel.Gedan, Direction.N, 0, 0.5, notes: "Vire para a frente, avançando o pé esquerdo para a linha central: defesa em X para baixo, com os punhos."),
        M(4, "morote-uke", "kokutsu-dachi", BodySide.Right, TargetLevel.Chudan, Direction.N, 0, 1.5),
        M(5, "koshi-gamae", "kata-ashi-dachi", BodySide.Both, TargetLevel.None, Direction.W, 0, 2, notes: "Punhos no quadril direito e pé esquerdo junto ao joelho; olhe para a esquerda."),
        M(6, "yoko-geri-keage", "kata-ashi-dachi", BodySide.Left, TargetLevel.Chudan, Direction.W, 0, 2, notes: "Chute lateral com uraken esquerdo ao mesmo tempo. Conferir a altura: uma das fontes indica jōdan."),
        M(7, "empi-uchi", "zenkutsu-dachi", BodySide.Right, TargetLevel.Chudan, Direction.W, -1, 2, notes: "Assente o pé esquerdo e golpeie com o cotovelo direito na palma da mão esquerda (mae-empi)."),
        M(8, "koshi-gamae", "kata-ashi-dachi", BodySide.Both, TargetLevel.None, Direction.E, 0, 2, notes: "Punhos no quadril esquerdo e pé direito junto ao joelho; olhe para a direita."),
        M(9, "yoko-geri-keage", "kata-ashi-dachi", BodySide.Right, TargetLevel.Chudan, Direction.E, 0, 2, notes: "Chute lateral com uraken direito ao mesmo tempo."),
        M(10, "empi-uchi", "zenkutsu-dachi", BodySide.Left, TargetLevel.Chudan, Direction.E, 1, 2, notes: "Cotovelo esquerdo na palma da mão direita."),
        M(11, "shuto-uchi", "zenkutsu-dachi", BodySide.Right, TargetLevel.Jodan, Direction.N, 0, 3, notes: "Vire para a frente: a mão esquerda faz defesa alta com shutō enquanto a direita golpeia o pescoço."),
        M(12, "mae-geri", "kata-ashi-dachi", BodySide.Right, TargetLevel.Jodan, Direction.N, 0, 3, notes: "Conferir a altura: uma das fontes indica chūdan."),
        M(13, "uraken-uchi", "kosa-dachi", BodySide.Right, TargetLevel.Jodan, Direction.N, 0, 4, kiai: true, notes: "Assente o pé direito à frente, cruzando o esquerdo por trás; uraken vertical."),
        M(14, "kakiwake-uke", "kokutsu-dachi", BodySide.Both, TargetLevel.Chudan, Direction.SW, -0.7, 3.3, notes: "Lento. Giro de 135° pela esquerda."),
        M(15, "mae-geri", "kata-ashi-dachi", BodySide.Right, TargetLevel.Jodan, Direction.SW, -0.7, 3.3),
        M(16, "oi-zuki", "zenkutsu-dachi", BodySide.Right, TargetLevel.Chudan, Direction.SW, -1.4, 2.6),
        M(17, "gyaku-zuki", "zenkutsu-dachi", BodySide.Left, TargetLevel.Chudan, Direction.SW, -1.4, 2.6),
        M(18, "kakiwake-uke", "kokutsu-dachi", BodySide.Both, TargetLevel.Chudan, Direction.SE, 0.7, 3.3, notes: "Lento. Gire para a outra diagonal."),
        M(19, "mae-geri", "kata-ashi-dachi", BodySide.Left, TargetLevel.Jodan, Direction.SE, 0.7, 3.3),
        M(20, "oi-zuki", "zenkutsu-dachi", BodySide.Left, TargetLevel.Chudan, Direction.SE, 1.4, 2.6),
        M(21, "gyaku-zuki", "zenkutsu-dachi", BodySide.Right, TargetLevel.Chudan, Direction.SE, 1.4, 2.6),
        M(22, "morote-uke", "kokutsu-dachi", BodySide.Left, TargetLevel.Chudan, Direction.S, 0, 1.5, notes: "Vire em direção ao ponto de partida."),
        M(23, "morote-uke", "kokutsu-dachi", BodySide.Right, TargetLevel.Chudan, Direction.S, 0, 0.5),
        M(24, "morote-uke", "kokutsu-dachi", BodySide.Left, TargetLevel.Chudan, Direction.S, 0, -0.5),
        M(25, "hiza-geri", "kata-ashi-dachi", BodySide.Right, TargetLevel.Jodan, Direction.S, 0, -1, kiai: true, notes: "Agarre com as duas mãos à altura do rosto e puxe para baixo enquanto sobe o joelho direito."),
        M(26, "shuto-uke", "kokutsu-dachi", BodySide.Left, TargetLevel.Chudan, Direction.N, 0, -1, notes: "Assente o pé e gire 180° pela esquerda."),
        M(27, "shuto-uke", "kokutsu-dachi", BodySide.Right, TargetLevel.Chudan, Direction.N, 0, 0, notes: "Passo à frente. Depois, yame."),
    ];

    /// <summary>Heian Godan: 23 movimentos, kiai no 12 e no 19.</summary>
    private static List<KataMovement> HeianGodan() =>
    [
        M(1, "uchi-uke", "kokutsu-dachi", BodySide.Left, TargetLevel.Chudan, Direction.W, -0.5, 0, notes: "Vire 90° para a esquerda."),
        M(2, "gyaku-zuki", "kokutsu-dachi", BodySide.Right, TargetLevel.Chudan, Direction.W, -0.5, 0),
        M(3, "kagi-zuki", "heisoku-dachi", BodySide.Right, TargetLevel.Chudan, Direction.N, 0, 0, notes: "Lento: traga o pé esquerdo para junto do direito e leve o punho direito à frente do corpo, olhando para a direita. Conferir: uma das fontes descreve como postura (mizu-nagare-no-kamae)."),
        M(4, "uchi-uke", "kokutsu-dachi", BodySide.Right, TargetLevel.Chudan, Direction.E, 0.5, 0, notes: "Avance o pé direito para a direita."),
        M(5, "gyaku-zuki", "kokutsu-dachi", BodySide.Left, TargetLevel.Chudan, Direction.E, 0.5, 0),
        M(6, "kagi-zuki", "heisoku-dachi", BodySide.Left, TargetLevel.Chudan, Direction.N, 0, 0, notes: "Lento: traga o pé direito para junto do esquerdo; espelho do movimento 3."),
        M(7, "morote-uke", "kokutsu-dachi", BodySide.Right, TargetLevel.Chudan, Direction.N, 0, 0.5, notes: "Avance o pé direito para a linha central."),
        M(8, "juji-uke", "zenkutsu-dachi", BodySide.Both, TargetLevel.Gedan, Direction.N, 0, 1.5, notes: "Avance o pé esquerdo: defesa em X para baixo, com os punhos."),
        M(9, "juji-uke", "zenkutsu-dachi", BodySide.Both, TargetLevel.Jodan, Direction.N, 0, 1.5, notes: "No lugar: abra as mãos e eleve o X acima da cabeça."),
        M(10, "osae-uke", "zenkutsu-dachi", BodySide.Both, TargetLevel.Chudan, Direction.N, 0, 1.5, notes: "Gire as mãos cruzadas e traga-as ao quadril direito, pressionando."),
        M(11, "choku-zuki", "zenkutsu-dachi", BodySide.Left, TargetLevel.Chudan, Direction.N, 0, 1.5, notes: "Soco esquerdo no lugar (uke-zuki). Conferir: uma das fontes une este movimento ao anterior."),
        M(12, "oi-zuki", "zenkutsu-dachi", BodySide.Right, TargetLevel.Chudan, Direction.N, 0, 2.5, kiai: true),
        M(13, "gedan-barai", "kiba-dachi", BodySide.Right, TargetLevel.Gedan, Direction.S, 0, 1.5, notes: "Gire 180° pela esquerda sobre o pé esquerdo e pise com o direito em kiba-dachi: gedan-barai com a direita, olhando para trás, em direção ao ponto de partida."),
        M(14, "haishu-uke", "kiba-dachi", BodySide.Left, TargetLevel.Chudan, Direction.N, 0, 1.5, notes: "Lento: defesa com o dorso da mão esquerda para o lado esquerdo. As fontes chamam de kake-uke ou haishu-uke."),
        M(15, "mikazuki-geri", "kata-ashi-dachi", BodySide.Right, TargetLevel.Chudan, Direction.N, 0, 1.5, notes: "Chute em meia-lua, com a sola acertando a palma esquerda."),
        M(16, "empi-uchi", "kiba-dachi", BodySide.Right, TargetLevel.Chudan, Direction.N, 0, 2.5, notes: "Assente o pé direito em kiba-dachi (o corpo fica virado para o outro lado) e golpeie com o cotovelo direito na palma esquerda."),
        M(17, "morote-uke", "kosa-dachi", BodySide.Right, TargetLevel.Chudan, Direction.N, 0, 2.5, notes: "Cruze o pé esquerdo por trás do direito; defesa reforçada para o lado direito."),
        M(18, "tsukiage", "renoji-dachi", BodySide.Right, TargetLevel.Jodan, Direction.N, 0, 2.5, notes: "Soco ascendente com a direita, preparando o salto. Conferir: uma das fontes indica chūdan."),
        M(19, "juji-uke", "kosa-dachi", BodySide.Both, TargetLevel.Gedan, Direction.S, 0, 1, kiai: true, notes: "Gire sobre o pé esquerdo e salte (tobikomi) em direção ao ponto de partida, aterrissando em kosa-dachi com defesa em X para baixo. Conferir: uma das fontes põe o kiai no movimento 20."),
        M(20, "morote-uke", "zenkutsu-dachi", BodySide.Right, TargetLevel.Chudan, Direction.W, -0.5, 1, notes: "Avance o pé direito para o lado, 90° em relação ao salto."),
        M(21, "manji-uke", "kokutsu-dachi", BodySide.Both, TargetLevel.None, Direction.E, -0.5, 1, notes: "Gire 180°: nagashi-uke e shutō-uchikomi, terminando em manji-uke (gedan-barai à frente e defesa alta atrás). As fontes descrevem esta passagem de formas diferentes: conferir."),
        M(22, "manji-uke", "heisoku-dachi", BodySide.Both, TargetLevel.None, Direction.N, -1, 1, notes: "Lento: una os pés mantendo o tronco como está (jōtai sonomama)."),
        M(23, "manji-uke", "kokutsu-dachi", BodySide.Both, TargetLevel.None, Direction.W, -1.5, 1, notes: "Mesmo movimento do 21, para o outro lado. Depois, yame."),
    ];

    // Tekki: a kata inteira acontece numa linha lateral, de frente para o shōmen.
    // Aqui, "Direção" indica para onde o olhar e a técnica apontam (direita = leste, esquerda = oeste).
    // A contagem segue a tabela JKA; o lado de cada técnica e os kiais vêm do conhecimento corrente
    // e estão marcados para conferência no Best Karate, Vol. 5.

    /// <summary>Tekki Shodan: 29 movimentos, kiai no 15 e no 29.</summary>
    private static List<KataMovement> TekkiShodan() =>
    [
        M(1, "kao-muki", "kosa-dachi", BodySide.None, TargetLevel.None, Direction.E, 0.5, 0, notes: "Olhe para a direita e cruze o pé esquerdo à frente do direito (kōsa-ashi)."),
        M(2, "haishu-uke", "kiba-dachi", BodySide.Right, TargetLevel.Chudan, Direction.E, 1, 0, notes: "Pisada (fumikomi) do pé direito para kiba-dachi, com defesa da mão direita para a direita. A tabela chama de kake-uke, com variação em haishu."),
        M(3, "empi-uchi", "kiba-dachi", BodySide.Left, TargetLevel.Chudan, Direction.E, 1, 0, notes: "Cotovelo esquerdo na palma da mão direita (sokumen mae-empi)."),
        M(4, "koshi-gamae", "kiba-dachi", BodySide.Both, TargetLevel.None, Direction.W, 1, 0, notes: "Olhe para a esquerda e leve os punhos ao quadril direito."),
        M(5, "gedan-barai", "kiba-dachi", BodySide.Left, TargetLevel.Gedan, Direction.W, 1, 0),
        M(6, "kagi-zuki", "kiba-dachi", BodySide.Right, TargetLevel.Chudan, Direction.W, 1, 0, notes: "Soco em gancho com a direita, cruzando à frente do corpo."),
        M(7, "jotai-sonomama", "kosa-dachi", BodySide.None, TargetLevel.None, Direction.W, 0, 0, notes: "Lento: cruze o pé direito à frente do esquerdo, sem mexer os braços."),
        M(8, "uchi-uke", "kiba-dachi", BodySide.Right, TargetLevel.Chudan, Direction.W, -1, 0, notes: "Pisada (fumikomi) do pé esquerdo para kiba-dachi, com uchi-uke da direita."),
        M(9, "uraken-uchi", "kiba-dachi", BodySide.Left, TargetLevel.Jodan, Direction.W, -1, 0, notes: "A esquerda desvia para cima (haiwan nagashi-uke) enquanto a direita desce em gedan-uke; em seguida, uraken vertical da esquerda com o antebraço direito na horizontal sob o cotovelo. A tabela indica variação com ura-zuki."),
        M(10, "kao-muki", "kiba-dachi", BodySide.None, TargetLevel.None, Direction.W, -1, 0, notes: "Olhe para a esquerda."),
        M(11, "nami-gaeshi", "kiba-dachi", BodySide.Left, TargetLevel.Gedan, Direction.W, -1, 0, notes: "Nami-gaeshi com o pé esquerdo e defesa lateral com o antebraço (zenwan sokumen-uke)."),
        M(12, "kao-muki", "kiba-dachi", BodySide.None, TargetLevel.None, Direction.E, -1, 0, notes: "Olhe para a direita."),
        M(13, "nami-gaeshi", "kiba-dachi", BodySide.Right, TargetLevel.Gedan, Direction.E, -1, 0, notes: "Nami-gaeshi com o pé direito e defesa lateral com o antebraço."),
        M(14, "koshi-gamae", "kiba-dachi", BodySide.Both, TargetLevel.None, Direction.W, -1, 0, notes: "Olhe para a esquerda e leve os punhos ao quadril direito."),
        M(15, "yoko-zuki", "kiba-dachi", BodySide.Both, TargetLevel.Chudan, Direction.W, -1, 0, kiai: true, notes: "Soco duplo (morote-zuki): a esquerda soca para o lado (sokumen-zuki) e a direita faz kagi-zuki."),
        M(16, "haishu-uke", "kiba-dachi", BodySide.Left, TargetLevel.Chudan, Direction.W, -1, 0, notes: "Lento: defesa com a mão esquerda para a esquerda. Daqui em diante, a kata espelha a primeira metade."),
        M(17, "empi-uchi", "kiba-dachi", BodySide.Right, TargetLevel.Chudan, Direction.W, -1, 0, notes: "Cotovelo direito na palma da mão esquerda."),
        M(18, "koshi-gamae", "kiba-dachi", BodySide.Both, TargetLevel.None, Direction.E, -1, 0, notes: "Olhe para a direita e leve os punhos ao quadril esquerdo."),
        M(19, "gedan-barai", "kiba-dachi", BodySide.Right, TargetLevel.Gedan, Direction.E, -1, 0),
        M(20, "kagi-zuki", "kiba-dachi", BodySide.Left, TargetLevel.Chudan, Direction.E, -1, 0),
        M(21, "jotai-sonomama", "kosa-dachi", BodySide.None, TargetLevel.None, Direction.E, 0, 0, notes: "Lento: cruze o pé esquerdo à frente do direito."),
        M(22, "uchi-uke", "kiba-dachi", BodySide.Left, TargetLevel.Chudan, Direction.E, 1, 0, notes: "Pisada do pé direito para kiba-dachi, com uchi-uke da esquerda."),
        M(23, "uraken-uchi", "kiba-dachi", BodySide.Right, TargetLevel.Jodan, Direction.E, 1, 0, notes: "Espelho do movimento 9."),
        M(24, "kao-muki", "kiba-dachi", BodySide.None, TargetLevel.None, Direction.E, 1, 0, notes: "Olhe para a direita."),
        M(25, "nami-gaeshi", "kiba-dachi", BodySide.Right, TargetLevel.Gedan, Direction.E, 1, 0),
        M(26, "kao-muki", "kiba-dachi", BodySide.None, TargetLevel.None, Direction.W, 1, 0, notes: "Olhe para a esquerda."),
        M(27, "nami-gaeshi", "kiba-dachi", BodySide.Left, TargetLevel.Gedan, Direction.W, 1, 0),
        M(28, "koshi-gamae", "kiba-dachi", BodySide.Both, TargetLevel.None, Direction.E, 1, 0, notes: "Olhe para a direita e leve os punhos ao quadril esquerdo."),
        M(29, "yoko-zuki", "kiba-dachi", BodySide.Both, TargetLevel.Chudan, Direction.E, 1, 0, kiai: true, notes: "Soco duplo para a direita. Depois, yame."),
    ];

    /// <summary>Tekki Nidan: 24 movimentos, kiai no 16 e no 24.</summary>
    private static List<KataMovement> TekkiNidan() =>
    [
        M(1, "suihei-kamae", "kosa-dachi", BodySide.Both, TargetLevel.None, Direction.E, 0.5, 0, notes: "Lento: erga os antebraços na horizontal e cruze o pé (kōsa-ashi), olhando para a direita."),
        M(2, "sokumen-uke", "kiba-dachi", BodySide.Right, TargetLevel.Chudan, Direction.E, 1, 0, notes: "Pisada (fumikomi) para kiba-dachi, com defesa lateral do antebraço; o outro antebraço fica na horizontal à frente do peito."),
        M(3, "gedan-kensei", "kosa-dachi", BodySide.Right, TargetLevel.Gedan, Direction.E, 1.5, 0, notes: "Cruze o pé novamente enquanto o antebraço desce à frente."),
        M(4, "oshi-uke", "kiba-dachi", BodySide.Right, TargetLevel.Gedan, Direction.E, 2, 0, notes: "Defesa baixa empurrando para o lado (zenwan sokumen gedan-uke)."),
        M(5, "suihei-kamae", "heisoku-dachi", BodySide.Both, TargetLevel.None, Direction.W, 1.5, 0, notes: "Lento: una os pés e erga os antebraços na horizontal, olhando para a esquerda."),
        M(6, "sokumen-uke", "kiba-dachi", BodySide.Left, TargetLevel.Chudan, Direction.W, 0.5, 0, notes: "Espelho do movimento 2, para a esquerda."),
        M(7, "gedan-kensei", "kosa-dachi", BodySide.Left, TargetLevel.Gedan, Direction.W, 0, 0),
        M(8, "oshi-uke", "kiba-dachi", BodySide.Left, TargetLevel.Gedan, Direction.W, -0.5, 0),
        M(9, "koshi-gamae", "kiba-dachi", BodySide.Both, TargetLevel.None, Direction.E, -0.5, 0, notes: "Olhe para a direita e leve os punhos ao quadril."),
        M(10, "uchi-uke", "kiba-dachi", BodySide.Right, TargetLevel.Chudan, Direction.E, -0.5, 0, notes: "Uchi-uke com a mão de apoio junto ao braço (soete uchi-uke)."),
        M(11, "empi-uchi", "kiba-dachi", BodySide.Right, TargetLevel.Chudan, Direction.E, 0, 0, notes: "Erga o pé (koshi-gamae sobre uma perna) e pise (fumikomi) com mae-empi."),
        M(12, "tsukami-uke", "kiba-dachi", BodySide.Right, TargetLevel.Chudan, Direction.E, 0, 0, notes: "Lento: defesa agarrando, com a mão em boca de tigre."),
        M(13, "kagi-zuki", "kiba-dachi", BodySide.Left, TargetLevel.Chudan, Direction.E, 0, 0),
        M(14, "jotai-sonomama", "kosa-dachi", BodySide.None, TargetLevel.None, Direction.E, 0.5, 0, notes: "Lento: passo cruzado sem mexer os braços."),
        M(15, "uchi-uke", "kiba-dachi", BodySide.Left, TargetLevel.Chudan, Direction.E, 1, 0, notes: "Pisada (fumikomi) com uchi-uke."),
        M(16, "uraken-uchi", "kiba-dachi", BodySide.Right, TargetLevel.Jodan, Direction.E, 1, 0, kiai: true, notes: "Haiwan nagashi-uke e gedan-uke, depois uraken vertical. Conferir a posição do kiai no Best Karate."),
        M(17, "koshi-gamae", "kiba-dachi", BodySide.Both, TargetLevel.None, Direction.W, 1, 0, notes: "Olhe para a esquerda e leve os punhos ao quadril. A segunda metade espelha a primeira."),
        M(18, "uchi-uke", "kiba-dachi", BodySide.Left, TargetLevel.Chudan, Direction.W, 1, 0, notes: "Soete uchi-uke."),
        M(19, "empi-uchi", "kiba-dachi", BodySide.Left, TargetLevel.Chudan, Direction.W, 0.5, 0, notes: "Erga o pé e pise com mae-empi."),
        M(20, "tsukami-uke", "kiba-dachi", BodySide.Left, TargetLevel.Chudan, Direction.W, 0.5, 0, notes: "Lento."),
        M(21, "kagi-zuki", "kiba-dachi", BodySide.Right, TargetLevel.Chudan, Direction.W, 0.5, 0),
        M(22, "jotai-sonomama", "kosa-dachi", BodySide.None, TargetLevel.None, Direction.W, 0, 0, notes: "Lento: passo cruzado sem mexer os braços."),
        M(23, "uchi-uke", "kiba-dachi", BodySide.Right, TargetLevel.Chudan, Direction.W, -0.5, 0, notes: "Pisada com uchi-uke."),
        M(24, "uraken-uchi", "kiba-dachi", BodySide.Left, TargetLevel.Jodan, Direction.W, -0.5, 0, kiai: true, notes: "Haiwan nagashi-uke e uraken vertical. Depois, yame."),
    ];

    /// <summary>Tekki Sandan: 36 movimentos, kiai no 16 e no 36.</summary>
    private static List<KataMovement> TekkiSandan() =>
    [
        M(1, "uchi-uke", "kiba-dachi", BodySide.Right, TargetLevel.Chudan, Direction.N, 0, 0, notes: "Abra para kiba-dachi, de frente para o shōmen. A Sandan começa olhando para a frente e tem poucos deslocamentos."),
        M(2, "uchi-uke", "kiba-dachi", BodySide.Left, TargetLevel.Chudan, Direction.N, 0, 0, notes: "Uchi-uke com uma mão e gedan-uke com a outra, ao mesmo tempo."),
        M(3, "uchi-otoshi", "kiba-dachi", BodySide.Right, TargetLevel.Chudan, Direction.N, 0, 0, notes: "Antebraço descendo, com a outra mão pressionando (osae-uke)."),
        M(4, "haiwan-uke", "kiba-dachi", BodySide.Right, TargetLevel.Jodan, Direction.N, 0, 0, notes: "Haiwan uchi-nagashi-uke."),
        M(5, "uraken-uchi", "kiba-dachi", BodySide.Right, TargetLevel.Jodan, Direction.N, 0, 0, notes: "Uraken vertical."),
        M(6, "koshi-gamae", "kiba-dachi", BodySide.Both, TargetLevel.None, Direction.N, 0, 0),
        M(7, "choku-zuki", "kiba-dachi", BodySide.Right, TargetLevel.Chudan, Direction.N, 0, 0),
        M(8, "zenwan-hineri", "kiba-dachi", BodySide.Right, TargetLevel.Chudan, Direction.N, 0, 0),
        M(9, "jotai-sonomama", "kosa-dachi", BodySide.None, TargetLevel.None, Direction.E, 0.5, 0, notes: "Lento: passo cruzado para a direita."),
        M(10, "oshi-uke", "kiba-dachi", BodySide.Right, TargetLevel.Gedan, Direction.E, 1, 0),
        M(11, "gedan-furisute", "kiba-dachi", BodySide.Right, TargetLevel.Gedan, Direction.E, 1, 0, notes: "A tabela indica variação com nakadaka-ken."),
        M(12, "koshi-gamae", "kiba-dachi", BodySide.Both, TargetLevel.None, Direction.N, 1, 0),
        M(13, "choku-zuki", "kiba-dachi", BodySide.Left, TargetLevel.Chudan, Direction.N, 1, 0),
        M(14, "uchi-uke", "kiba-dachi", BodySide.Left, TargetLevel.Chudan, Direction.N, 1, 0, notes: "Uchi-uke e gedan-uke ao mesmo tempo."),
        M(15, "uchi-uke", "kiba-dachi", BodySide.Right, TargetLevel.Chudan, Direction.N, 1, 0, notes: "Inverta os braços."),
        M(16, "uraken-uchi", "kiba-dachi", BodySide.Right, TargetLevel.Jodan, Direction.N, 1, 0, kiai: true, notes: "Haiwan nagashi-uke e uraken vertical. Conferir a posição do kiai no Best Karate."),
        M(17, "kao-muki", "kiba-dachi", BodySide.None, TargetLevel.None, Direction.W, 1, 0, notes: "Olhe para a esquerda."),
        M(18, "jotai-sonomama", "kosa-dachi", BodySide.None, TargetLevel.None, Direction.W, 0.5, 0, notes: "Lento: passo cruzado para a esquerda."),
        M(19, "uchi-otoshi", "kiba-dachi", BodySide.Left, TargetLevel.Gedan, Direction.W, 0, 0, notes: "Pisada (fumikomi) para kiba-dachi."),
        M(20, "uchi-otoshi", "kiba-dachi", BodySide.Left, TargetLevel.Chudan, Direction.W, 0, 0, notes: "Antebraço descendo (zenwan uchi-otoshi, também chamado zenwan-barai)."),
        M(21, "haiwan-uke", "kiba-dachi", BodySide.Left, TargetLevel.Jodan, Direction.W, 0, 0),
        M(22, "uraken-uchi", "kiba-dachi", BodySide.Left, TargetLevel.Jodan, Direction.W, 0, 0),
        M(23, "koshi-gamae", "kiba-dachi", BodySide.Both, TargetLevel.None, Direction.N, 0, 0),
        M(24, "choku-zuki", "kiba-dachi", BodySide.Left, TargetLevel.Chudan, Direction.N, 0, 0),
        M(25, "zenwan-hineri", "kiba-dachi", BodySide.Left, TargetLevel.Chudan, Direction.N, 0, 0),
        M(26, "jotai-sonomama", "kosa-dachi", BodySide.None, TargetLevel.None, Direction.W, -0.5, 0, notes: "Lento: passo cruzado."),
        M(27, "oshi-uke", "kiba-dachi", BodySide.Left, TargetLevel.Gedan, Direction.W, -1, 0),
        M(28, "gedan-furisute", "kiba-dachi", BodySide.Left, TargetLevel.Gedan, Direction.W, -1, 0),
        M(29, "koshi-gamae", "kiba-dachi", BodySide.Both, TargetLevel.None, Direction.N, -1, 0),
        M(30, "choku-zuki", "kiba-dachi", BodySide.Right, TargetLevel.Chudan, Direction.N, -1, 0),
        M(31, "tsukami-uke", "kiba-dachi", BodySide.Right, TargetLevel.Chudan, Direction.E, -1, 0, notes: "Lento."),
        M(32, "kagi-zuki", "kiba-dachi", BodySide.Left, TargetLevel.Chudan, Direction.E, -1, 0),
        M(33, "jotai-sonomama", "kosa-dachi", BodySide.None, TargetLevel.None, Direction.E, -0.5, 0, notes: "Lento: passo cruzado para a direita."),
        M(34, "uchi-uke", "kiba-dachi", BodySide.Left, TargetLevel.Chudan, Direction.E, 0, 0, notes: "Pisada (fumikomi) com uchi-uke."),
        M(35, "uchi-uke", "kiba-dachi", BodySide.Right, TargetLevel.Chudan, Direction.E, 0, 0, notes: "Uchi-uke e gedan-uke ao mesmo tempo."),
        M(36, "uraken-uchi", "kiba-dachi", BodySide.Right, TargetLevel.Jodan, Direction.E, 0, 0, kiai: true, notes: "Haiwan nagashi-uke e uraken vertical. Depois, yame."),
    ];

    /// <summary>
    /// Bassai Dai: 42 movimentos, kiai no 19 e no 42 (asteriscos da tabela do zeppe, que marcam os kiai também nas Heian e nas Tekki).
    /// A sequência de técnicas e bases segue essa tabela, baseada na versão da JKA. As fontes abertas não dão as direções:
    /// direção, lado e posição no embusen são uma PROPOSTA, marcada "a conferir" e pendente de revisão com o Best Karate vol. 6.
    /// </summary>
    private static List<KataMovement> BassaiDai() =>
    [
        M(1, "morote-uke", "kosa-dachi", BodySide.Right, TargetLevel.Chudan, Direction.N, 0, 1.5, notes: "Salte à frente com o pé direito; o esquerdo cruza atrás (kōsa-dachi). Uchi-uke da direita com a mão esquerda apoiando o antebraço (soete uchi-uke, a defesa típica da Bassai)."),
        M(2, "uchi-uke", "zenkutsu-dachi", BodySide.Left, TargetLevel.Chudan, Direction.S, 0, 1, notes: "A conferir: gire 180° pela esquerda e avance o pé esquerdo para trás do embusen, com uchi-uke da esquerda."),
        M(3, "uchi-uke", "zenkutsu-dachi", BodySide.Right, TargetLevel.Chudan, Direction.S, 0, 1, notes: "No lugar: uchi-uke da direita, com o quadril em gyaku-hanmi."),
        M(4, "soto-uke", "zenkutsu-dachi", BodySide.Left, TargetLevel.Chudan, Direction.N, 0, 1, notes: "A conferir: gire 180° e volte para a frente; soto-uke da esquerda em gyaku-hanmi."),
        M(5, "uchi-uke", "zenkutsu-dachi", BodySide.Right, TargetLevel.Chudan, Direction.N, 0, 1, notes: "No lugar: uchi-uke da direita."),
        M(6, "soto-uke", "zenkutsu-dachi", BodySide.Right, TargetLevel.Chudan, Direction.E, 0.5, 1, notes: "A conferir: recolha o pé direito olhando para a direita, com sukui-uke baixo em velocidade natural; avance o pé direito para a direita com soto-uke da direita."),
        M(7, "uchi-uke", "zenkutsu-dachi", BodySide.Left, TargetLevel.Chudan, Direction.E, 0.5, 1, notes: "No lugar: uchi-uke da esquerda em gyaku-hanmi."),
        M(8, "koshi-gamae", "hachiji-dachi", BodySide.Both, TargetLevel.None, Direction.N, 0, 1, notes: "A conferir: recolha o pé direito e fique de frente em hachiji-dachi, com os punhos no quadril (ryōken koshi-gamae)."),
        M(9, "shuto-uke", "hachiji-dachi", BodySide.Left, TargetLevel.Chudan, Direction.N, 0, 1, notes: "Lento: tate-shutō-uke da esquerda (mão aberta na vertical)."),
        M(10, "choku-zuki", "hachiji-dachi", BodySide.Right, TargetLevel.Chudan, Direction.N, 0, 1),
        M(11, "uchi-uke", "hachiji-dachi", BodySide.Right, TargetLevel.Chudan, Direction.N, 0, 1, notes: "Gire o quadril para a esquerda dobrando o joelho para dentro (hiza-kutsu), com uchi-uke da direita."),
        M(12, "choku-zuki", "hachiji-dachi", BodySide.Left, TargetLevel.Chudan, Direction.N, 0, 1),
        M(13, "uchi-uke", "hachiji-dachi", BodySide.Left, TargetLevel.Chudan, Direction.N, 0, 1, notes: "Espelho do 11: quadril para a direita (hiza-kutsu), uchi-uke da esquerda."),
        M(14, "shuto-uke", "kokutsu-dachi", BodySide.Right, TargetLevel.Chudan, Direction.N, 0, 2, notes: "Avance o pé direito."),
        M(15, "shuto-uke", "kokutsu-dachi", BodySide.Left, TargetLevel.Chudan, Direction.N, 0, 3, notes: "Avance o pé esquerdo."),
        M(16, "shuto-uke", "kokutsu-dachi", BodySide.Right, TargetLevel.Chudan, Direction.N, 0, 4, notes: "Avance o pé direito."),
        M(17, "shuto-uke", "kokutsu-dachi", BodySide.Left, TargetLevel.Chudan, Direction.N, 0, 3, notes: "Recue o pé direito: shutō-uke da esquerda, voltando um passo."),
        M(18, "tsukami-uke", "zenkutsu-dachi", BodySide.Both, TargetLevel.Chudan, Direction.N, 0, 3, notes: "Lento: passe para zenkutsu-dachi e agarre à frente com as duas mãos abertas (ryōshō tsukami-uke), em gyaku-hanmi."),
        M(19, "yoko-geri-kekomi", "kata-ashi-dachi", BodySide.Right, TargetLevel.Gedan, Direction.N, 0, 3, kiai: true, notes: "Puxe as mãos fechadas ao quadril (ryōshō tsukami-yose) enquanto o pé direito chuta baixo com o cutelo (gedan sokutō kekomi)."),
        M(20, "shuto-uke", "kokutsu-dachi", BodySide.Left, TargetLevel.Chudan, Direction.S, 0, 3, notes: "A conferir: pouse o pé direito e gire 180° pela esquerda, com shutō-uke da esquerda."),
        M(21, "shuto-uke", "kokutsu-dachi", BodySide.Right, TargetLevel.Chudan, Direction.S, 0, 2, notes: "A conferir: avance o pé direito, ainda de costas para o shōmen."),
        M(22, "age-uke", "heisoku-dachi", BodySide.Both, TargetLevel.Jodan, Direction.N, 0, 2, notes: "A conferir: vire para a frente juntando os pés (heisoku-dachi) e erga as duas mãos abertas acima da cabeça (morote age-uke)."),
        M(23, "tettsui-uchi", "zenkutsu-dachi", BodySide.Both, TargetLevel.Chudan, Direction.N, 0, 3, notes: "A conferir: avance o pé direito; os dois punhos em martelo golpeiam dos lados para o centro (ryō-kentsui hasami-uchi)."),
        M(24, "oi-zuki", "zenkutsu-dachi", BodySide.Right, TargetLevel.Chudan, Direction.N, 0, 3.5, notes: "Soco da direita deslizando os dois pés à frente (yori-ashi), sem trocar a perna da frente."),
        M(25, "manji-uke", "heisoku-dachi", BodySide.Both, TargetLevel.Gedan, Direction.S, 0, 3.5, notes: "A conferir: gire 180° pela esquerda com nagashi-uke da esquerda e shutō baixo da direita (velocidade natural); depois, lento, junte os pés em heisoku-dachi com manji-uke."),
        M(26, "gedan-barai", "kiba-dachi", BodySide.Right, TargetLevel.Gedan, Direction.E, -0.5, 3.5, notes: "A conferir: erga o joelho direito e pise de lado (fumikomi) em kiba-dachi, com gedan-barai da direita."),
        M(27, "haishu-uke", "kiba-dachi", BodySide.Right, TargetLevel.Chudan, Direction.E, -0.5, 3.5, notes: "Lento: kake-uke da direita. A tabela indica variação com haishu."),
        M(28, "mikazuki-geri", "kiba-dachi", BodySide.Right, TargetLevel.Chudan, Direction.E, 0.5, 3.5, notes: "Mikazuki-geri do pé direito na palma da mão esquerda e, ao pousar em kiba-dachi, empi da direita na palma esquerda (mae-empi)."),
        M(29, "gedan-barai", "kiba-dachi", BodySide.Right, TargetLevel.Gedan, Direction.E, 0.5, 3.5, notes: "Gedan-uke da direita com o antebraço esquerdo à frente do peito (zenwan mune-kamae)."),
        M(30, "gedan-barai", "kiba-dachi", BodySide.Left, TargetLevel.Gedan, Direction.W, 0.5, 3.5, notes: "A conferir: olhe para a esquerda; gedan-uke da esquerda com o antebraço direito à frente do peito."),
        M(31, "gedan-barai", "kiba-dachi", BodySide.Right, TargetLevel.Gedan, Direction.E, 0.5, 3.5, notes: "A conferir: olhe para a direita; gedan-uke da direita com o antebraço esquerdo à frente do peito."),
        M(32, "koshi-gamae", "zenkutsu-dachi", BodySide.Both, TargetLevel.None, Direction.S, 0, 3, notes: "A conferir: punhos no quadril (ryōken koshi-gamae), preparando o yama-zuki."),
        M(33, "yama-zuki", "zenkutsu-dachi", BodySide.Both, TargetLevel.Jodan, Direction.S, 0, 2.5, notes: "A conferir: yama-zuki, um punho em jōdan e o outro em gedan."),
        M(34, "koshi-gamae", "heisoku-dachi", BodySide.Both, TargetLevel.None, Direction.S, 0, 2, notes: "Lento: junte os pés em heisoku-dachi, com os punhos no quadril."),
        M(35, "yama-zuki", "zenkutsu-dachi", BodySide.Both, TargetLevel.Jodan, Direction.S, 0, 1.5, notes: "A conferir: yama-zuki para o outro lado do corpo."),
        M(36, "koshi-gamae", "heisoku-dachi", BodySide.Both, TargetLevel.None, Direction.S, 0, 1, notes: "Lento: junte os pés em heisoku-dachi, com os punhos no quadril."),
        M(37, "yama-zuki", "zenkutsu-dachi", BodySide.Both, TargetLevel.Jodan, Direction.S, 0, 0.5, notes: "A conferir: terceiro yama-zuki."),
        M(38, "sukui-uke", "hachiji-dachi", BodySide.Right, TargetLevel.Gedan, Direction.S, 0, 0.5, notes: "A conferir: sukui-uke da direita com o joelho dobrado para dentro (hiza-kutsu)."),
        M(39, "sukui-uke", "hachiji-dachi", BodySide.Left, TargetLevel.Gedan, Direction.S, 0, 0.5, notes: "A conferir: espelho do 38, com a esquerda."),
        M(40, "shuto-uke", "kokutsu-dachi", BodySide.Right, TargetLevel.Chudan, Direction.NE, 0.5, 0, notes: "A conferir: recue em diagonal e faça shutō-uke da direita na diagonal."),
        M(41, "jotai-sonomama", "kokutsu-dachi", BodySide.None, TargetLevel.Chudan, Direction.NE, 0.5, 0, notes: "Lento: mude os pés sem mexer o tronco (jōtai sonomama), em kōkutsu-dachi invertido."),
        M(42, "shuto-uke", "kokutsu-dachi", BodySide.Left, TargetLevel.Chudan, Direction.NW, -0.5, 0, kiai: true, notes: "A conferir: shutō-uke da esquerda na outra diagonal. Depois, yame."),
    ];

    /// <summary>
    /// Kankū Dai: 65 movimentos, kiai no 15 e no 65 (asteriscos da tabela do zeppe).
    /// A sequência de técnicas e bases segue essa tabela (versão da JKA). As direções, os lados e as posições no embusen
    /// são uma PROPOSTA ainda mais incerta que a da Bassai Dai: estão marcados "a conferir" e pendentes de revisão técnica.
    /// </summary>
    private static List<KataMovement> KankuDai() =>
    [
        M(1, "age-uke", "hachiji-dachi", BodySide.Both, TargetLevel.Jodan, Direction.N, 0, 0, notes: "Lento: as duas mãos abertas sobem juntas à frente da testa, com polegares e indicadores formando um triângulo; os olhos acompanham as mãos (olhar o céu, kankū). Sem verbete próprio: usamos age-uke."),
        M(2, "osae-uke", "hachiji-dachi", BodySide.Both, TargetLevel.None, Direction.N, 0, 0, notes: "Lento: os braços se abrem em círculo e descem, e as mãos param à frente do baixo-ventre, a direita sobre a esquerda."),
        M(3, "haiwan-uke", "kokutsu-dachi", BodySide.Left, TargetLevel.Jodan, Direction.W, -1, 0, notes: "A conferir: olhe e vire para a esquerda, com haiwan-uke da esquerda."),
        M(4, "haiwan-uke", "kokutsu-dachi", BodySide.Right, TargetLevel.Jodan, Direction.E, 1, 0, notes: "A conferir: vire para a direita, com haiwan-uke da direita."),
        M(5, "shuto-uke", "hachiji-dachi", BodySide.Left, TargetLevel.Chudan, Direction.N, 0, 0, notes: "Lento: de frente, tate-shutō-uke da esquerda (mão aberta na vertical)."),
        M(6, "choku-zuki", "hachiji-dachi", BodySide.Right, TargetLevel.Chudan, Direction.N, 0, 0, notes: "Soco da direita."),
        M(7, "uchi-uke", "hachiji-dachi", BodySide.Right, TargetLevel.Chudan, Direction.N, 0, 0, notes: "Gire o quadril dobrando o joelho para dentro (hiza-kutsu), com uchi-uke da direita."),
        M(8, "choku-zuki", "hachiji-dachi", BodySide.Left, TargetLevel.Chudan, Direction.N, 0, 0, notes: "Soco da esquerda."),
        M(9, "uchi-uke", "hachiji-dachi", BodySide.Left, TargetLevel.Chudan, Direction.N, 0, 0, notes: "Espelho do 7: uchi-uke da esquerda com hiza-kutsu."),
        M(10, "koshi-gamae", "kata-ashi-dachi", BodySide.Both, TargetLevel.None, Direction.E, 0, 0, notes: "A conferir: punhos no quadril esquerdo (ryōken koshi-gamae), pé direito erguido, olhando para a direita."),
        M(11, "yoko-geri-keage", "kata-ashi-dachi", BodySide.Right, TargetLevel.Chudan, Direction.E, 1, 0, notes: "A conferir: yoko-geri-keage da direita com uraken lateral da direita, ao mesmo tempo."),
        M(12, "shuto-uke", "kokutsu-dachi", BodySide.Left, TargetLevel.Chudan, Direction.N, 0, 1, notes: "A conferir: pouse o pé e vire para a frente, com shutō-uke da esquerda."),
        M(13, "shuto-uke", "kokutsu-dachi", BodySide.Right, TargetLevel.Chudan, Direction.N, 0, 3, notes: "Avance o pé direito."),
        M(14, "shuto-uke", "kokutsu-dachi", BodySide.Left, TargetLevel.Chudan, Direction.N, 0, 5, notes: "Avance o pé esquerdo."),
        M(15, "nukite", "zenkutsu-dachi", BodySide.Right, TargetLevel.Chudan, Direction.N, 0, 7, kiai: true, notes: "Avance o pé direito: shihon-nukite da direita, com a mão esquerda pressionando para baixo (osae-uke)."),
        M(16, "shuto-uchi", "zenkutsu-dachi", BodySide.Right, TargetLevel.Jodan, Direction.S, 0, 6, notes: "A conferir: gire 180° pela esquerda; a mão esquerda faz shutō gedan-barai e sobe em jōdan-uke, e a direita golpeia com shutō de fora para dentro (soto-mawashi), em gyaku-hanmi."),
        M(17, "mae-geri", "kata-ashi-dachi", BodySide.Right, TargetLevel.Jodan, Direction.S, 0, 6, notes: "Mae-geri jōdan da direita."),
        M(18, "manji-uke", "kokutsu-dachi", BodySide.Left, TargetLevel.Gedan, Direction.N, 0, 5, notes: "A conferir: ao pousar, gire 180° pela esquerda com manji-uke (uchi-uke jōdan e gedan-uke ao mesmo tempo)."),
        M(19, "shuto-uchi", "zenkutsu-dachi", BodySide.Right, TargetLevel.Gedan, Direction.N, 0, 6, notes: "A conferir: avance com nagashi-uke da esquerda e shutō baixo da direita (shutō-uchikomi)."),
        M(20, "gedan-barai", "renoji-dachi", BodySide.Left, TargetLevel.Gedan, Direction.N, 0, 6, notes: "Lento: recolha para renoji-dachi com gedan-barai da esquerda."),
        M(21, "shuto-uchi", "zenkutsu-dachi", BodySide.Left, TargetLevel.Jodan, Direction.S, 0, 5, notes: "A conferir: espelho do 16, girando pela direita."),
        M(22, "mae-geri", "kata-ashi-dachi", BodySide.Left, TargetLevel.Jodan, Direction.S, 0, 5, notes: "Mae-geri jōdan da esquerda."),
        M(23, "manji-uke", "kokutsu-dachi", BodySide.Right, TargetLevel.Gedan, Direction.N, 0, 4, notes: "A conferir: espelho do 18."),
        M(24, "shuto-uchi", "zenkutsu-dachi", BodySide.Left, TargetLevel.Gedan, Direction.N, 0, 5, notes: "A conferir: espelho do 19."),
        M(25, "gedan-barai", "renoji-dachi", BodySide.Right, TargetLevel.Gedan, Direction.N, 0, 5, notes: "Lento: espelho do 20, com a direita."),
        M(26, "koshi-gamae", "kata-ashi-dachi", BodySide.Both, TargetLevel.None, Direction.W, 0, 5, notes: "A conferir: punhos no quadril direito, pé esquerdo erguido, olhando para a esquerda."),
        M(27, "yoko-geri-keage", "kata-ashi-dachi", BodySide.Left, TargetLevel.Chudan, Direction.W, -1, 5, notes: "A conferir: yoko-geri-keage e uraken da esquerda."),
        M(28, "empi-uchi", "zenkutsu-dachi", BodySide.Right, TargetLevel.Chudan, Direction.W, -2, 5, notes: "A conferir: pouse à frente e golpeie com o cotovelo direito na palma da mão esquerda (mae-empi)."),
        M(29, "koshi-gamae", "kata-ashi-dachi", BodySide.Both, TargetLevel.None, Direction.E, -2, 5, notes: "A conferir: vire para a direita, punhos no quadril esquerdo, pé direito erguido."),
        M(30, "yoko-geri-keage", "kata-ashi-dachi", BodySide.Right, TargetLevel.Chudan, Direction.E, -1, 5, notes: "A conferir: yoko-geri-keage e uraken da direita."),
        M(31, "empi-uchi", "zenkutsu-dachi", BodySide.Left, TargetLevel.Chudan, Direction.E, 0, 5, notes: "A conferir: mae-empi da esquerda na palma da mão direita."),
        M(32, "shuto-uke", "kokutsu-dachi", BodySide.Left, TargetLevel.Chudan, Direction.S, 0, 4, notes: "A conferir: vire para trás do embusen com shutō-uke da esquerda."),
        M(33, "shuto-uke", "kokutsu-dachi", BodySide.Right, TargetLevel.Chudan, Direction.S, 0, 3, notes: "A conferir: avance com shutō-uke da direita."),
        M(34, "shuto-uke", "kokutsu-dachi", BodySide.Left, TargetLevel.Chudan, Direction.S, 0, 2, notes: "A conferir: avance com shutō-uke da esquerda."),
        M(35, "shuto-uke", "kokutsu-dachi", BodySide.Right, TargetLevel.Chudan, Direction.S, 0, 1, notes: "A conferir: avance com shutō-uke da direita."),
        M(36, "shuto-uchi", "zenkutsu-dachi", BodySide.Right, TargetLevel.Jodan, Direction.N, 0, 1, notes: "A conferir: gire para a frente; como o 16 (shutō gedan-barai e jōdan-uke com a esquerda, shutō soto-mawashi da direita)."),
        M(37, "mae-geri", "kata-ashi-dachi", BodySide.Right, TargetLevel.Jodan, Direction.N, 0, 1, notes: "Mae-geri jōdan da direita."),
        M(38, "uraken-uchi", "kosa-dachi", BodySide.Right, TargetLevel.Jodan, Direction.N, 0, 3, notes: "A conferir: salte à frente e pouse em kōsa-dachi com uraken vertical (tate-mawashi) da direita."),
        M(39, "uchi-uke", "zenkutsu-dachi", BodySide.Left, TargetLevel.Chudan, Direction.N, 0, 2, notes: "A conferir: recue o pé direito para zenkutsu-dachi, com uchi-uke da esquerda."),
        M(40, "gyaku-zuki", "zenkutsu-dachi", BodySide.Right, TargetLevel.Chudan, Direction.N, 0, 2, notes: "Gyaku-zuki da direita."),
        M(41, "choku-zuki", "zenkutsu-dachi", BodySide.Left, TargetLevel.Chudan, Direction.N, 0, 2, notes: "Soco da esquerda, sem passo."),
        M(42, "hiza-geri", "kata-ashi-dachi", BodySide.Right, TargetLevel.Jodan, Direction.S, 0, 2, notes: "A conferir: gire para trás; ura-zuki apoiado (soete ura-zuki) e joelhada da direita (hiza-zuchi) ao mesmo tempo."),
        M(43, "osae-uke", "zenkutsu-dachi", BodySide.Both, TargetLevel.None, Direction.S, 0, 1, notes: "A conferir: desça ao chão apoiando as mãos (ude-tate-fuse), com a perna estendida para trás. Sem verbete próprio."),
        M(44, "shuto-uke", "kokutsu-dachi", BodySide.Right, TargetLevel.Gedan, Direction.N, 0, 1, notes: "A conferir: levante-se virando para a frente, com shutō-uke gedan da direita."),
        M(45, "shuto-uke", "kokutsu-dachi", BodySide.Left, TargetLevel.Chudan, Direction.N, 0, 3, notes: "A conferir: avance com shutō-uke chūdan da esquerda."),
        M(46, "uchi-uke", "zenkutsu-dachi", BodySide.Left, TargetLevel.Chudan, Direction.W, -1, 3, notes: "A conferir: vire para a esquerda com uchi-uke da esquerda."),
        M(47, "gyaku-zuki", "zenkutsu-dachi", BodySide.Right, TargetLevel.Chudan, Direction.W, -1, 3, notes: "Gyaku-zuki da direita."),
        M(48, "uchi-uke", "zenkutsu-dachi", BodySide.Right, TargetLevel.Chudan, Direction.E, 1, 3, notes: "A conferir: gire 180° para a direita com uchi-uke da direita."),
        M(49, "gyaku-zuki", "zenkutsu-dachi", BodySide.Left, TargetLevel.Chudan, Direction.E, 1, 3, notes: "Gyaku-zuki da esquerda."),
        M(50, "choku-zuki", "zenkutsu-dachi", BodySide.Right, TargetLevel.Chudan, Direction.E, 1, 3, notes: "Soco da direita, sem passo."),
        M(51, "koshi-gamae", "kata-ashi-dachi", BodySide.Both, TargetLevel.None, Direction.N, 0, 3, notes: "A conferir: punhos no quadril direito, pé esquerdo erguido, olhando para a frente."),
        M(52, "yoko-geri-keage", "kata-ashi-dachi", BodySide.Left, TargetLevel.Chudan, Direction.N, 0, 4, notes: "A conferir: yoko-geri-keage e uraken da esquerda."),
        M(53, "shuto-uke", "kokutsu-dachi", BodySide.Left, TargetLevel.Chudan, Direction.N, 0, 5, notes: "A conferir: pouse e faça shutō-uke da esquerda."),
        M(54, "nukite", "zenkutsu-dachi", BodySide.Right, TargetLevel.Chudan, Direction.N, 0, 7, notes: "A conferir: avance com shihon-nukite da direita e osae-uke da esquerda, como no 15."),
        M(55, "uraken-uchi", "kiba-dachi", BodySide.Right, TargetLevel.Jodan, Direction.E, 0, 7, notes: "A conferir: gire para kiba-dachi olhando para a direita, com uraken vertical da direita."),
        M(56, "tettsui-uchi", "kiba-dachi", BodySide.Right, TargetLevel.Chudan, Direction.E, 1, 7, notes: "A conferir: deslize os pés para a direita (yori-ashi) com kentsui da direita em arco."),
        M(57, "empi-uchi", "kiba-dachi", BodySide.Left, TargetLevel.Chudan, Direction.E, 1, 7, notes: "Empi lateral da esquerda na palma da mão direita (sokumen mae-empi)."),
        M(58, "koshi-gamae", "kiba-dachi", BodySide.Both, TargetLevel.None, Direction.W, 1, 7, notes: "A conferir: punhos no quadril direito, olhando para a esquerda."),
        M(59, "gedan-barai", "kiba-dachi", BodySide.Left, TargetLevel.Gedan, Direction.W, 1, 7, notes: "Gedan-barai da esquerda."),
        M(60, "gedan-barai", "kiba-dachi", BodySide.Right, TargetLevel.Gedan, Direction.W, 0, 7, notes: "A conferir: passo cruzado com gedan-uke do antebraço e o braço subindo (furiage). A tabela cita variação com pisada (fumikomi)."),
        M(61, "choku-zuki", "kiba-dachi", BodySide.Left, TargetLevel.Gedan, Direction.W, 0, 7, notes: "Soco descendente da esquerda (otoshi-zuki)."),
        M(62, "juji-uke", "hachiji-dachi", BodySide.Both, TargetLevel.Jodan, Direction.N, 0, 7, notes: "A conferir: de frente, mãos abertas cruzadas em jōdan (kaishō kōsa-uke)."),
        M(63, "kao-muki", "zenkutsu-dachi", BodySide.Both, TargetLevel.None, Direction.S, 0, 7, notes: "A conferir: gire sobre os pés (ashi-jiku-mawari) para trás, em velocidade natural. Sem verbete próprio: usamos kao-muki."),
        M(64, "juji-uke", "zenkutsu-dachi", BodySide.Both, TargetLevel.None, Direction.S, 0, 7, notes: "Lento: punhos cruzados à frente do peito (ryōken mune-mae kōsa)."),
        M(65, "uraken-uchi", "zenkutsu-dachi", BodySide.Right, TargetLevel.Jodan, Direction.S, 0, 5, kiai: true, notes: "A conferir: salte com nidan-geri (dois mae-geri no ar) e pouse em zenkutsu-dachi com uraken vertical da direita. Depois, yame."),
    ];
}
