using Karatepedia.Domain.Common;
using Karatepedia.Domain.Katas;
using Karatepedia.Domain.Masters;
using Karatepedia.Domain.Sources;
using Karatepedia.Domain.Styles;

namespace Karatepedia.Infrastructure.Persistence.Seed;

/// <summary>
/// Os outros estilos: visão geral, fundador e as principais katas, sem passo a passo.
/// O número de movimentos não é informado, porque muda de uma linhagem para outra.
/// Os textos são escritos com palavras próprias a partir das fontes citadas e entram aguardando revisão técnica.
/// </summary>
internal static class SeedStyles
{
    // ---------- Fontes ----------
    public static readonly Guid IogkfHistory = SeedIds.Source("iogkf-history");
    public static readonly Guid HigaonnaGoju = SeedIds.Source("higaonna-traditional-goju");
    public static readonly Guid ShitokaiTechnique = SeedIds.Source("shitokai-technique");
    public static readonly Guid ShitokaiHistory = SeedIds.Source("shitokai-history");
    public static readonly Guid OtsukaWado = SeedIds.Source("otsuka-wado-ryu");
    public static readonly Guid IkoOriginator = SeedIds.Source("iko-originator");
    public static readonly Guid OyamaThisIsKarate = SeedIds.Source("oyama-this-is-karate");
    public static readonly Guid MattsonUechi = SeedIds.Source("mattson-uechi-ryu");
    public static readonly Guid BishopOkinawan = SeedIds.Source("bishop-okinawan-karate");
    public static readonly Guid WikipediaStyles = SeedIds.Source("wikipedia-styles");
    public static readonly Guid WikfAbout = SeedIds.Source("wikf-about");

    public static IEnumerable<Source> Sources() =>
    [
        new(IogkfHistory, "Goju Ryu History", "International Okinawan Goju-Ryu Karate-do Federation (IOGKF)", SourceKind.Website, SourceReliability.Primary,
            url: "https://iogkf.com/goju-ryu-history/", notes: "História oficial da IOGKF: Kanryō Higaonna, Chōjun Miyagi e a origem do nome Gōjū-ryū. As páginas da IOGKF divergem sobre o ano da morte de Higaonna (1915 ou 1916)."),
        new(HigaonnaGoju, "Traditional Karatedo: Okinawa Goju Ryu (vols. 1 a 4)", "Morio Higaonna", SourceKind.Book, SourceReliability.TechnicalReference, 1985, "Minato Research / Japan Publications",
            notes: "Fundamentos e katas do Gōjū-ryū pelo fundador da IOGKF. Citar o volume na revisão."),
        new(ShitokaiTechnique, "糸東流空手の技術 (A técnica do Shitō-ryū)", "全日本空手道連盟 糸東会 (Japan Karatedo Shitokai)", SourceKind.Website, SourceReliability.Primary,
            url: "https://www.shitokai.com/about/technique/", notes: "Princípios do estilo e lista oficial das katas, agrupadas pela linhagem de origem."),
        new(ShitokaiHistory, "糸東会の歩み (História do Shitokai)", "全日本空手道連盟 糸東会 (Japan Karatedo Shitokai)", SourceKind.Website, SourceReliability.Primary,
            url: "https://www.shitokai.com/about/history/", notes: "Cronologia oficial. A página dá 1931 como início do Shitō-ryū; outra página do mesmo site dá 1934 para a adoção do nome."),
        new(OtsukaWado, "Wado Ryu Karate", "Hironori Ōtsuka", SourceKind.Book, SourceReliability.Primary, publisher: "Masters Publication",
            notes: "Obra do fundador do Wadō-ryū (tradução para o inglês do original japonês). Confirmar edição e ano na revisão."),
        new(IkoOriginator, "Sosai Masutatsu Oyama", "International Karate Organization Kyokushinkaikan (IKO)", SourceKind.Website, SourceReliability.Primary,
            url: "https://www.kyokushinkaikan.org/en/philosophy/originator/", notes: "Biografia oficial do fundador: datas, professores e fundação do IKO em 1964. O site não publica a lista de katas."),
        new(OyamaThisIsKarate, "This Is Karate", "Masutatsu Ōyama", SourceKind.Book, SourceReliability.Primary, 1965, "Japan Publications",
            notes: "Obra do fundador do Kyokushin, com técnicas e katas."),
        new(MattsonUechi, "Uechiryu Karate Do: Classical Chinese Okinawan Self Defense", "George E. Mattson", SourceKind.Book, SourceReliability.TechnicalReference, 1974, "Peabody Publishing",
            notes: "Referência técnica do Uechi-ryū, de um aluno direto de Kanei Uechi."),
        new(BishopOkinawan, "Okinawan Karate: Teachers, Styles and Secret Techniques", "Mark Bishop", SourceKind.Book, SourceReliability.Historical, 1989, "A & C Black",
            notes: "Panorama dos estilos e mestres de Okinawa, com entrevistas feitas na ilha."),
        new(WikipediaStyles, "Wikipédia: verbetes dos estilos de karatê", "Wikipédia (en)", SourceKind.Website, SourceReliability.Complementary,
            url: "https://en.wikipedia.org/wiki/Comparison_of_karate_styles", notes: "Usada só para cruzar datas e nomes de katas com as outras fontes."),
        new(WikfAbout, "About: Hironori Ohtsuka", "Wado International Karate-do Federation (WIKF)", SourceKind.Website, SourceReliability.Primary,
            url: "https://wikf.com/cms/about/", notes: "Biografia de Hironori Ōtsuka pela federação dirigida pelo filho. Dá três datas para o registro do Wadō-ryū: maio de 1934, 1938 e 1939."),
    ];

    // ---------- Fundadores ----------
    public static IEnumerable<Master> Masters()
    {
        yield return Master("higaonna-kanryo", "東恩納寛量", "Higaonna Kanryō", 1, 1853, 1915, "Naha, Reino de Ryūkyū",
            "Mestre do Naha-te",
            "Estudou artes marciais por mais de uma década em Fuzhou, na China, com o mestre Ryū Ryū Ko. De volta a Naha, ensinou o que viria a ser chamado de Naha-te. Seus alunos Chōjun Miyagi e Kenwa Mabuni fundaram o Gōjū-ryū e o Shitō-ryū.",
            "As próprias páginas da IOGKF dão 1915 e 1916 para a morte. O nome também aparece como Higashionna.",
            ["Ryū Ryū Ko"], ["Trouxe da China a base do Naha-te, centrada na kata Sanchin.", "Professor dos fundadores do Gōjū-ryū e do Shitō-ryū."],
            IogkfHistory, BishopOkinawan);

        yield return Master("miyagi-chojun", "宮城長順", "Miyagi Chōjun", 2, 1888, 1953, "Naha, Okinawa",
            "Fundador do Gōjū-ryū",
            "Aluno de Kanryō Higaonna de 1902 até a morte do mestre. Organizou o ensino do Naha-te, criou as katas Gekisai e Tenshō e deu ao estilo o nome Gōjū-ryū (duro e suave), tirado de um verso do Bubishi.",
            null, ["Aragaki Ryūkō", "higaonna-kanryo"],
            ["Deu o nome Gōjū-ryū ao estilo por volta de 1930.", "Criou as katas básicas Gekisai Dai Ichi e Dai Ni e a kata Tenshō."],
            IogkfHistory, BishopOkinawan);

        yield return Master("mabuni-kenwa", "摩文仁賢和", "Mabuni Kenwa", 3, 1889, 1952, "Shuri, Okinawa",
            "Fundador do Shitō-ryū",
            "Estudou com Ankō Itosu (Shuri-te) e com Kanryō Higaonna (Naha-te), além de outros mestres e do kobudō. Levou o karatê para Osaka e juntou as duas raízes no Shitō-ryū, cujo nome vem do primeiro caractere de cada professor.",
            "O Shitokai registra a morte em 23 de maio de 1952. O ano de nascimento não aparece nas páginas oficiais; 1889 é o mais citado.",
            ["itosu-anko", "higaonna-kanryo"],
            ["Reuniu katas de várias linhagens de Okinawa: o Shitō-ryū tem o maior repertório entre os estilos.", "Criou katas próprias, como Myōjō, Aoyagi e Jūroku."],
            ShitokaiHistory, ShitokaiTechnique);

        yield return Master("uechi-kanbun", "上地完文", "Uechi Kanbun", 4, 1877, 1948, "Motobu, Okinawa",
            "Fundador do Uechi-ryū",
            "Viveu cerca de 13 anos em Fuzhou, na China, onde estudou o estilo Pangai-noon com Shū Shiwa (Zhou Zihe). Ensinou em Wakayama, no Japão, onde o estilo passou a se chamar Uechi-ryū.",
            null, ["Shū Shiwa"],
            ["Ensinava apenas três katas: Sanchin, Seisan e Sanseiryū.", "Seu filho Kanei Uechi levou o estilo de volta a Okinawa e ampliou o currículo."],
            MattsonUechi, BishopOkinawan);

        yield return Master("chibana-choshin", "知花朝信", "Chibana Chōshin", 5, 1885, 1969, "Shuri, Okinawa",
            "Fundador do Kobayashi-ryū (Shōrin-ryū)",
            "Aluno de Ankō Itosu por mais de uma década. Em 1933 deu ao seu karatê o nome Kobayashi-ryū (小林流), uma das escolas que hoje formam o Shōrin-ryū de Okinawa.",
            null, ["itosu-anko"],
            ["Manteve o karatê de Shuri-te próximo do ensinado por Itosu.", "Formou mestres que fundaram as principais associações de Shōrin-ryū."],
            BishopOkinawan, WikipediaStyles);

        yield return Master("otsuka-hironori", "大塚博紀", "Ōtsuka Hironori", 6, 1892, 1982, "Shimodate, Ibaraki, Japão",
            "Fundador do Wadō-ryū",
            "Mestre de Shindō Yōshin-ryū jūjutsu, treinou karatê com Gichin Funakoshi a partir de 1922 e também com Chōki Motobu e Kenwa Mabuni. Uniu os princípios do jūjutsu ao karatê no Wadō-ryū, o caminho da harmonia.",
            null, ["Nakayama Tatsusaburō", "funakoshi-gichin", "Motobu Chōki", "mabuni-kenwa"],
            ["Foi um dos primeiros alunos de Funakoshi em Tóquio.", "Definiu nove katas oficiais para o Wadō-ryū."],
            OtsukaWado, WikipediaStyles);

        yield return Master("shimabuku-tatsuo", "島袋龍夫", "Shimabuku Tatsuo", 7, 1908, 1975, "Okinawa",
            "Fundador do Isshin-ryū",
            "Estudou com Chōtoku Kyan (Shōrin-ryū), Chōjun Miyagi (Gōjū-ryū) e Chōki Motobu. Juntou o que aprendeu no Isshin-ryū, nome adotado em 1956, e ensinou muitos fuzileiros navais americanos, que levaram o estilo aos Estados Unidos.",
            null, ["Kyan Chōtoku", "miyagi-chojun", "Motobu Chōki"],
            ["Adotou o nome Isshin-ryū em 15 de janeiro de 1956.", "Criou a kata Sunsu."],
            BishopOkinawan, WikipediaStyles);

        yield return Master("oyama-masutatsu", "大山倍達", "Ōyama Masutatsu", 8, 1923, 1994, "Coreia (então sob domínio japonês)",
            "Fundador do Kyokushin",
            "Estudou com Gichin Funakoshi (Shotokan), Gōgen Yamaguchi (Gōjū-ryū) e So Nei-chu. Depois de longos retiros de treino nas montanhas, fundou em 1964 a International Karate Organization Kyokushinkaikan, em Tóquio.",
            null, ["funakoshi-gichin", "Yamaguchi Gōgen", "So Nei-chu"],
            ["Criou o karatê de contato pleno (knockdown), apresentado no 1º Campeonato Aberto do Japão, em 1969.", "Organizou o 1º Campeonato Mundial Aberto, em 1975."],
            IkoOriginator, OyamaThisIsKarate);
    }

    // ---------- Estilos e katas ----------
    private sealed record KataSeed(string Slug, string Kanji, string Romaji, string Meaning, KataGroup Group, string Description);

    private sealed record StyleSeed(
        string Slug, string Kanji, string Romaji, string Translation, string Founder, string Description,
        int Order, StyleLineage Lineage, string Origin, string? FounderSlug, string KataNote, string[] Traits,
        Guid[] Sources, KataSeed[] Katas);

    private static KataSeed Basic(string slug, string kanji, string romaji, string meaning, string description) =>
        new(slug, kanji, romaji, meaning, KataGroup.Fundamental, description);

    private static KataSeed Classic(string slug, string kanji, string romaji, string meaning, string description) =>
        new(slug, kanji, romaji, meaning, KataGroup.Classical, description);

    private static readonly StyleSeed[] Styles =
    [
        new("goju-ryu", "剛柔流", "Gōjū-ryū", "Estilo duro e suave", "Chōjun Miyagi (1888–1953)",
            "Estilo de Naha-te organizado por Chōjun Miyagi a partir do que aprendeu com Kanryō Higaonna, que estudou artes marciais em Fuzhou, na China. O nome, \"duro e suave\", vem de um verso do Bubishi e resume a ideia de alternar tensão e relaxamento.",
            2, StyleLineage.NahaTe, "Naha, Okinawa; nome adotado por volta de 1930", "miyagi-chojun",
            "A IOGKF fala em 12 katas centrais. A grafia e a ordem de ensino mudam um pouco entre as associações.",
            ["Sanchin como base: postura, respiração e tensão muscular controlada.",
             "Tenshō como contraponto suave: mãos abertas, movimentos circulares e respiração.",
             "Técnicas de curta distância, com agarrões, cotovelos e mãos abertas.",
             "Condicionamento tradicional (hojo undō), com jarras, pedras e makiwara."],
            [IogkfHistory, HigaonnaGoju, BishopOkinawan],
            [
                Basic("gekisai-goju", "撃砕", "Gekisai (Dai Ichi e Dai Ni)", "Atacar e destruir",
                    "Duas katas básicas criadas por Chōjun Miyagi para ensinar os fundamentos a iniciantes."),
                Basic("sanchin-goju", "三戦", "Sanchin", "Três batalhas",
                    "A kata central do estilo. Trabalha a base sanchin-dachi, a respiração e a contração do corpo inteiro."),
                Basic("tensho-goju", "転掌", "Tenshō", "Palmas que giram",
                    "Criada por Miyagi como o lado suave da Sanchin: movimentos lentos de mão aberta com respiração."),
                Classic("saifa-goju", "砕破", "Saifa", "Destruir e romper",
                    "Primeira das katas clássicas, com fugas do corpo e golpes curtos para se soltar de agarrões."),
                Classic("seiyunchin-goju", "制引戦", "Seiyunchin", "Controlar, puxar e lutar",
                    "Quase toda em shiko-dachi, com desequilíbrios e técnicas de puxar o adversário. Não tem chutes."),
                Classic("shisochin-goju", "四向戦", "Shisochin", "Lutar em quatro direções",
                    "Trabalha golpes de mão aberta e mudanças de direção para enfrentar ataques de vários lados."),
                Classic("sanseru-goju", "三十六", "Sanseru", "Trinta e seis",
                    "Kata de técnicas fortes de curta distância, com chutes baixos e golpes de cotovelo."),
                Classic("seipai-goju", "十八", "Seipai", "Dezoito",
                    "Combina movimentos rápidos e lentos, com projeções, torções e mudanças de ângulo."),
                Classic("kururunfa-goju", "久留頓破", "Kururunfa", "Segurar e romper de repente",
                    "Alterna pausas e explosões, com técnicas de mão aberta e controle das articulações."),
                Classic("seisan-goju", "十三", "Seisan", "Treze",
                    "Kata antiga, comum a vários estilos de Okinawa, com socos curtos e chutes baixos."),
                Classic("suparinpei-goju", "壱百零八", "Suparinpei", "Cento e oito",
                    "A kata mais longa e avançada do Gōjū-ryū, que reúne as técnicas das outras."),
            ]),

        new("shito-ryu", "糸東流", "Shitō-ryū", "Estilo de Itosu e Higaonna", "Kenwa Mabuni (1889–1952)",
            "Criado por Kenwa Mabuni, que estudou com Ankō Itosu (Shuri-te) e com Kanryō Higaonna (Naha-te). O nome junta o primeiro caractere do nome de cada mestre: 糸 (Ito) e 東 (Higa). Por unir as duas raízes, é o estilo com o maior repertório de katas.",
            3, StyleLineage.Both, "Osaka, Japão; o Shitokai dá 1931 como início e 1934 para o nome", "mabuni-kenwa",
            "O Shitokai lista mais de 50 katas, agrupadas pela linhagem de origem (Itosu, Higaonna, Matsumura, Aragaki e outras). Aqui estão as principais.",
            ["Une Shuri-te e Naha-te: tem tanto Pinan e Bassai quanto Sanchin e Seienchin.",
             "As katas são a base do treino e se ligam ao kumite pelo bunkai kumite.",
             "Cinco princípios de defesa (uke no go gensoku): rakka, ryūsui, kusshin, ten'i e hangeki.",
             "Defesa que já é ataque: a defesa prepara ou faz o contragolpe."],
            [ShitokaiTechnique, ShitokaiHistory],
            [
                Basic("naifanchin-shito", "ナイファンチン", "Naifanchin (Shodan a Sandan)", "Nome de origem incerta",
                    "Três katas laterais da linha de Itosu, equivalentes às Tekki do Shotokan."),
                Basic("pinan-shito", "平安", "Pinan (Shodan a Godan)", "Paz e tranquilidade",
                    "As cinco katas criadas por Itosu, equivalentes às Heian do Shotokan."),
                Basic("sanchin-shito", "三戦", "Sanchin", "Três batalhas",
                    "Kata básica da linha de Higaonna, de respiração e postura."),
                Basic("tensho-shito", "転掌", "Tenshō", "Palmas que giram",
                    "Kata de mãos abertas e respiração, também da linha de Naha-te."),
                Classic("bassai-dai-shito", "抜塞大", "Bassai Dai", "Penetrar a fortaleza (maior)",
                    "Kata da linha de Itosu, parente da Bassai Dai do Shotokan."),
                Classic("kosokun-dai-shito", "公相君大", "Kōsōkun Dai", "Nome do oficial chinês Kūsankū",
                    "Kata longa da linha de Itosu, parente da Kankū Dai do Shotokan."),
                Classic("jitte-shito", "十手", "Jitte", "Dez mãos", "Kata da linha de Itosu, com defesas contra bastão."),
                Classic("jion-shito", "慈恩", "Jion", "Nome de templo", "Kata da linha de Itosu, de movimentos firmes e diretos."),
                Classic("chinto-shito", "鎮東", "Chintō", "Nome de um navegador chinês",
                    "Kata da linha de Itosu com posturas de equilíbrio, parente da Gankaku do Shotokan."),
                Classic("rohai-shito", "鷲牌", "Rōhai (Shodan a Sandan)", "Garça",
                    "Série da linha de Itosu, parente da Meikyō do Shotokan."),
                Classic("seienchin-shito", "セイエンチン", "Seienchin", "Controlar, puxar e lutar",
                    "Kata da linha de Higaonna, em bases baixas, a mesma Seiyunchin do Gōjū-ryū."),
                Classic("seipai-shito", "十八", "Seipai", "Dezoito", "Kata da linha de Higaonna, com projeções e torções."),
                Classic("saifa-shito", "サイファ", "Saifa", "Destruir e romper", "Kata da linha de Higaonna, de fugas e golpes curtos."),
                Classic("kururunfa-shito", "クルルンファ", "Kururunfa", "Segurar e romper de repente",
                    "Kata da linha de Higaonna, de pausas e explosões."),
                Classic("suparinpei-shito", "スーパーリンペイ", "Suparinpei", "Cento e oito",
                    "A kata mais longa da linha de Higaonna."),
                Classic("unshu-shito", "雲手", "Unshu", "Mãos nas nuvens", "Kata da linha de Aragaki, parente da Unsu do Shotokan."),
                Classic("nipaipo-shito", "ニーパイポ", "Nipaipo", "Nome de origem chinesa",
                    "Kata da linha de Go Kenki, com técnicas de mão aberta inspiradas no estilo da garça."),
                Classic("juroku-shito", "十六", "Jūroku", "Dezesseis", "Kata criada por Kenwa Mabuni."),
            ]),

        new("wado-ryu", "和道流", "Wadō-ryū", "Estilo do caminho da harmonia", "Hironori Ōtsuka (1892–1982)",
            "Criado por Hironori Ōtsuka, mestre de Shindō Yōshin-ryū jūjutsu que treinou karatê com Gichin Funakoshi e com outros mestres de Okinawa. Une os princípios do jūjutsu, como sair da linha do ataque em vez de bloquear com força, às técnicas do karatê.",
            4, StyleLineage.ShuriTe, "Japão, década de 1930", "otsuka-hironori",
            "Ōtsuka definiu 9 katas oficiais: as cinco Pinan, Kūshankū, Naihanchi, Seishan e Chintō. As outras foram acrescentadas depois e variam entre associações.",
            ["Tai sabaki: tirar o corpo da linha do ataque, em vez de bloquear com força.",
             "Defesa e contra-ataque ao mesmo tempo.",
             "Bases mais altas e curtas que as do Shotokan, para se mover com rapidez.",
             "Técnicas de jūjutsu, como torções e projeções, nos kumite combinados."],
            [OtsukaWado, WikipediaStyles],
            [
                Basic("pinan-wado", "平安", "Pinan (Nidan, Shodan, Sandan, Yondan e Godan)", "Paz e tranquilidade",
                    "As cinco Pinan de Itosu. No Wadō-ryū a série começa pela Nidan, que nos outros estilos é a primeira."),
                Basic("naihanchi-wado", "ナイハンチ", "Naihanchi", "Nome de origem incerta",
                    "Kata lateral em naihanchi-dachi, parente da Tekki Shodan do Shotokan."),
                Classic("kushanku-wado", "クーシャンクー", "Kūshankū", "Nome do oficial chinês Kūsankū",
                    "Kata longa, parente da Kankū Dai do Shotokan."),
                Classic("seishan-wado", "セイシャン", "Seishan", "Treze", "Kata antiga de Okinawa, parente da Hangetsu do Shotokan."),
                Classic("chinto-wado", "鎮東", "Chintō", "Nome de um navegador chinês", "Kata com posturas de equilíbrio, parente da Gankaku do Shotokan."),
                Classic("bassai-wado", "抜塞", "Bassai", "Penetrar a fortaleza", "Kata acrescentada ao currículo depois das nove oficiais."),
                Classic("niseishi-wado", "二十四", "Niseishi", "Vinte e quatro", "Kata acrescentada depois, parente da Nijūshiho do Shotokan."),
                Classic("rohai-wado", "鷲牌", "Rōhai", "Garça", "Kata acrescentada depois, parente da Meikyō do Shotokan."),
                Classic("wanshu-wado", "ワンシュウ", "Wanshū", "Nome de um enviado chinês", "Kata acrescentada depois, parente da Empi do Shotokan."),
                Classic("jion-wado", "慈恩", "Jion", "Nome de templo", "Kata acrescentada depois."),
                Classic("jitte-wado", "十手", "Jitte", "Dez mãos", "Kata acrescentada depois."),
            ]),

        new("kyokushin", "極真", "Kyokushin", "A verdade absoluta", "Masutatsu Ōyama (1923–1994)",
            "Criado por Masutatsu Ōyama, que estudou com Gichin Funakoshi (Shotokan) e com Gōgen Yamaguchi (Gōjū-ryū). Ficou conhecido pelo kumite de contato pleno (knockdown), apresentado no 1º Campeonato Aberto do Japão, em 1969.",
            5, StyleLineage.Both, "Tóquio, Japão; IKO fundado em 1964", "oyama-masutatsu",
            "O site oficial do IKO não publica a lista de katas: ela segue os livros de Ōyama. Os grupos que se separaram depois de 1994 usam listas parecidas, com pequenas diferenças.",
            ["Kumite de contato pleno (knockdown): golpes reais ao corpo e chutes à cabeça, sem socos no rosto.",
             "Treino físico intenso e condicionamento do corpo.",
             "Katas de duas origens: do Shotokan (Taikyoku, Pinan, Kankū) e do Gōjū-ryū (Sanchin, Tenshō, Gekisai, Saiha, Seienchin, Seipai).",
             "Tameshiwari (quebramento) como prova de técnica e de espírito."],
            [IkoOriginator, OyamaThisIsKarate],
            [
                Basic("taikyoku-kyokushin", "太極", "Taikyoku (Sono Ichi a San)", "Grande extremo",
                    "Três katas simples, criadas no Shotokan, para os primeiros passos em forma de I."),
                Basic("pinan-kyokushin", "平安", "Pinan (Sono Ichi a Go)", "Paz e tranquilidade", "As cinco Pinan, vindas da linha de Itosu."),
                Basic("sanchin-kyokushin", "三戦", "Sanchin", "Três batalhas", "Kata de respiração e tensão, vinda do Gōjū-ryū."),
                Basic("gekisai-kyokushin", "撃砕", "Gekisai (Dai e Shō)", "Atacar e destruir", "Katas vindas do Gōjū-ryū."),
                Classic("tensho-kyokushin", "転掌", "Tenshō", "Palmas que giram", "Kata de mãos abertas e respiração, vinda do Gōjū-ryū."),
                Classic("tsuki-no-kata-kyokushin", "突きの型", "Tsuki no Kata", "Kata dos socos", "Kata criada no Kyokushin, formada por sequências de socos."),
                Classic("yantsu-kyokushin", "安三", "Yantsu", "Manter a pureza", "Kata curta e direta, de ataques e defesas lineares."),
                Classic("saiha-kyokushin", "最破", "Saiha", "Destruir e romper", "Kata vinda da Saifa do Gōjū-ryū."),
                Classic("kanku-kyokushin", "観空", "Kankū", "Contemplar o céu", "Kata vinda do Shotokan, aberta pelo gesto de olhar o céu entre as mãos."),
                Classic("seienchin-kyokushin", "征遠鎮", "Seienchin", "Controlar, puxar e lutar", "Kata em bases baixas, vinda do Gōjū-ryū."),
                Classic("sushiho-kyokushin", "五十四歩", "Sushiho", "Cinquenta e quatro passos", "Kata superior, parente da Gojūshiho do Shotokan."),
                Classic("garyu-kyokushin", "臥龍", "Garyū", "Dragão deitado", "Kata superior criada no Kyokushin."),
                Classic("seipai-kyokushin", "十八", "Seipai", "Dezoito", "Kata superior, vinda do Gōjū-ryū."),
            ]),

        new("uechi-ryu", "上地流", "Uechi-ryū", "Estilo de Uechi", "Kanbun Uechi (1877–1948)",
            "Criado por Kanbun Uechi, que passou cerca de 13 anos em Fuzhou, na China, estudando o estilo Pangai-noon com Shū Shiwa (Zhou Zihe). Ensinou primeiro em Wakayama, no Japão, onde o estilo recebeu o nome atual. Seu filho, Kanei Uechi, levou o estilo de volta a Okinawa.",
            6, StyleLineage.Chinese, "Wakayama, Japão; nome Uechi-ryū adotado em 1940", "uechi-kanbun",
            "Kanbun Uechi ensinava três katas: Sanchin, Seisan e Sanseiryū. As outras cinco foram criadas depois, por Kanei Uechi e seus alunos, para preparar o caminho entre elas.",
            ["Sanchin no centro do treino, com testes de condicionamento (shime).",
             "Golpes com a ponta dos dedos (nukite), com a falange do polegar e com a ponta do pé.",
             "Movimentos circulares e curtos, de influência do sul da China.",
             "Base sanchin-dachi, estreita e firme."],
            [MattsonUechi, BishopOkinawan, WikipediaStyles],
            [
                Basic("sanchin-uechi", "三戦", "Sanchin", "Três batalhas", "Kata central, feita com golpes de mão aberta (nukite)."),
                Basic("kanshiwa-uechi", "完子和", "Kanshiwa", "Homenagem a Kanbun Uechi e Shū Shiwa", "Criada em 1954 por Kanei Uechi como primeira kata para iniciantes."),
                Classic("kanshu-uechi", "完周", "Kanshū", "Nome em homenagem ao fundador", "Kata intermediária criada por Kanei Uechi."),
                Classic("seichin-uechi", "十戦", "Seichin", "Dez batalhas", "Kata intermediária criada na geração de Kanei Uechi."),
                Classic("seisan-uechi", "十三", "Seisan", "Treze", "Uma das três katas originais ensinadas por Kanbun Uechi."),
                Classic("seiryu-uechi", "十六", "Seiryū", "Dezesseis", "Criada por Kanei Uechi, com muitas técnicas de mão aberta."),
                Classic("kanchin-uechi", "完戦", "Kanchin", "As batalhas de Kanbun", "Criada por Kanei Uechi, rápida e dinâmica."),
                Classic("sanseiryu-uechi", "三十六", "Sanseiryū", "Trinta e seis", "A kata mais avançada, uma das três originais de Kanbun Uechi."),
            ]),

        new("shorin-ryu", "小林流", "Shōrin-ryū", "Estilo da floresta jovem", "Chōshin Chibana (1885–1969), no ramo Kobayashi-ryū",
            "Nome usado por várias escolas de Okinawa que descendem de Shuri-te e Tomari-te. Chōshin Chibana, aluno de Ankō Itosu, adotou o nome Kobayashi-ryū (小林流) em 1933. Outros ramos, como o Matsubayashi-ryū de Shōshin Nagamine e o Shōbayashi-ryū, também se chamam Shōrin-ryū.",
            7, StyleLineage.ShuriTe, "Shuri, Okinawa; nome Kobayashi-ryū adotado em 1933", "chibana-choshin",
            "A lista é a do ramo Kobayashi-ryū. O Matsubayashi-ryū e outros ramos têm listas próprias.",
            ["Bases naturais e mais altas, com deslocamentos rápidos.",
             "Movimentos lineares e diretos, herança de Shuri-te.",
             "Muitas katas em comum com o Shotokan, que tem a mesma raiz: Naihanchi/Tekki, Pinan/Heian, Passai/Bassai.",
             "Uso do quadril e do relaxamento para gerar velocidade."],
            [BishopOkinawan, WikipediaStyles],
            [
                Basic("naihanchi-shorin", "ナイハンチ", "Naihanchi (Shodan a Sandan)", "Nome de origem incerta",
                    "Katas laterais consideradas a base do Shuri-te. No Shotokan são as Tekki."),
                Basic("pinan-shorin", "平安", "Pinan (Shodan a Godan)", "Paz e tranquilidade", "As cinco katas criadas por Itosu para o ensino nas escolas."),
                Classic("passai-shorin", "抜塞", "Passai (Dai e Shō)", "Penetrar a fortaleza", "Katas parentes das Bassai do Shotokan."),
                Classic("kusanku-shorin", "公相君", "Kūsankū (Dai e Shō)", "Nome do oficial chinês Kūsankū", "Katas longas, parentes das Kankū do Shotokan."),
                Classic("chinto-shorin", "鎮東", "Chintō", "Nome de um navegador chinês", "Kata com posturas de equilíbrio, parente da Gankaku do Shotokan."),
                Classic("gojushiho-shorin", "五十四歩", "Gojūshiho", "Cinquenta e quatro passos", "Kata superior, parente das Gojūshiho do Shotokan."),
            ]),

        new("isshin-ryu", "一心流", "Isshin-ryū", "Estilo de um só coração", "Tatsuo Shimabuku (1908–1975)",
            "Criado por Tatsuo Shimabuku, que estudou Shōrin-ryū com Chōtoku Kyan e Gōjū-ryū com Chōjun Miyagi. Ficou muito conhecido nos Estados Unidos, levado por fuzileiros navais americanos que treinaram com ele em Okinawa.",
            8, StyleLineage.Both, "Okinawa; nome adotado em 15 de janeiro de 1956", "shimabuku-tatsuo",
            "São 8 katas de mãos vazias. O estilo também tem katas de kobudō (bō, sai e tonfa), que não estão nesta lista.",
            ["Soco vertical, com o polegar por cima do punho.",
             "Defesas com a parte musculosa do antebraço, não com o osso.",
             "Bases naturais e curtas, com chutes baixos.",
             "Mistura de Shōrin-ryū e Gōjū-ryū, com kobudō no currículo."],
            [BishopOkinawan, WikipediaStyles],
            [
                Basic("seisan-isshin", "十三", "Seisan", "Treze", "Primeira kata do estilo, aprendida por Shimabuku com Chōtoku Kyan."),
                Basic("seiunchin-isshin", "制引戦", "Seiunchin", "Controlar, puxar e lutar", "Kata em bases baixas, vinda do Gōjū-ryū de Miyagi."),
                Basic("naihanchi-isshin", "ナイハンチ", "Naihanchi", "Nome de origem incerta", "Kata lateral vinda do Shōrin-ryū."),
                Classic("wansu-isshin", "ワンシュウ", "Wansū", "Nome de um enviado chinês", "Kata vinda do Shōrin-ryū, parente da Empi do Shotokan."),
                Classic("chinto-isshin", "鎮東", "Chintō", "Nome de um navegador chinês", "Kata vinda do Shōrin-ryū de Kyan, com deslocamentos em diagonal."),
                Classic("kusanku-isshin", "公相君", "Kūsankū", "Nome do oficial chinês Kūsankū", "A kata mais longa do estilo."),
                Classic("sunsu-isshin", "スンス", "Sunsu", "Nome ligado ao próprio Shimabuku", "A única kata criada pelo fundador, que reúne técnicas das outras."),
                Classic("sanchin-isshin", "三戦", "Sanchin", "Três batalhas", "Kata de respiração e tensão, vinda do Gōjū-ryū."),
            ]),
    ];

    /// <summary>Detalhes do Shotokan, que já existia antes dos outros estilos.</summary>
    public static Style DescribeShotokan(Style shotokan) =>
        shotokan.Describe(1, StyleLineage.ShuriTe, "Tóquio, Japão; Shōtōkan era o nome do dojo de Funakoshi, inaugurado em 1939", "funakoshi-gichin",
            "As 26 katas da Japan Karate Association (JKA).",
            "Bases longas e baixas.",
            "Técnicas lineares e potentes, com ênfase no kime.",
            "Treino organizado em kihon, kata e kumite.",
            "Raiz em Shuri-te, pelos mestres Itosu e Asato.");

    public static IEnumerable<(Style Style, IReadOnlyList<Kata> Katas)> All()
    {
        foreach (var seed in Styles)
        {
            var style = new Style(SeedIds.For("style:" + seed.Slug), Slug.From(seed.Slug),
                    new JapaneseTerm(seed.Kanji, seed.Romaji, seed.Translation), seed.Founder, seed.Description)
                .Describe(seed.Order, seed.Lineage, seed.Origin, seed.FounderSlug, seed.KataNote, seed.Traits);
            foreach (var source in seed.Sources)
            {
                style.Cite(source);
            }

            style.SubmitForReview();

            var katas = new List<Kata>(seed.Katas.Length);
            for (var i = 0; i < seed.Katas.Length; i++)
            {
                var k = seed.Katas[i];
                var kata = new Kata(SeedIds.For("kata:" + k.Slug), style.Id, Slug.From(k.Slug),
                    new JapaneseTerm(k.Kanji, k.Romaji, k.Meaning), k.Group, i + 1, 0, k.Description);
                foreach (var source in seed.Sources)
                {
                    kata.Cite(source);
                }

                kata.SubmitForReview();
                katas.Add(kata);
            }

            yield return (style, katas);
        }
    }

    private static Master Master(string slug, string kanji, string romaji, int order, int? born, int? died, string birthplace,
        string role, string summary, string? dateNote, string[] teachers, string[] highlights, params Guid[] sources)
    {
        var master = new Master(SeedIds.For($"master:{slug}"), Slug.From(slug), new JapaneseTerm(kanji, romaji, string.Empty),
                MasterEra.StyleFounders, order, born, died, birthplace, role, summary, dateNote)
            .LearnedFrom(teachers)
            .WithHighlights(highlights);
        foreach (var source in sources)
        {
            master.Cite(source);
        }

        master.SubmitForReview();
        return master;
    }
}
