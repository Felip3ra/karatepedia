using Karatepedia.Domain.Common;
using Karatepedia.Domain.Glossary;

namespace Karatepedia.Infrastructure.Persistence.Seed;

/// <summary>Vocabulário do dojo. Definições escritas com palavras próprias a partir das obras de referência.</summary>
internal static class SeedGlossary
{
    public static IEnumerable<GlossaryTerm> All() => Terms().Select((t, i) => t(i + 1));

    private static IEnumerable<Func<int, GlossaryTerm>> Terms() =>
    [
        // ---------- Dojo e etiqueta ----------
        T("karate-do", "空手道", "Karate-dō", "Caminho das mãos vazias", GlossaryCategory.Dojo,
            "Nome completo da arte. \"Kara\" (vazio) e \"te\" (mão) indicam a luta sem armas; \"dō\" (caminho) indica que a prática é também um meio de formação pessoal.", "/historia"),
        T("dojo", "道場", "Dōjō", "Lugar do caminho", GlossaryCategory.Dojo,
            "Local de treino. É tratado com respeito: cumprimenta-se ao entrar e ao sair."),
        T("sensei", "先生", "Sensei", "Professor", GlossaryCategory.Dojo,
            "Literalmente, \"quem nasceu antes\". Forma de tratamento do professor do dojo."),
        T("senpai", "先輩", "Senpai", "Veterano", GlossaryCategory.Dojo,
            "Aluno mais antigo ou mais graduado, que ajuda a orientar os mais novos."),
        T("kohai", "後輩", "Kōhai", "Aluno mais novo", GlossaryCategory.Dojo,
            "Aluno mais novo na prática ou de graduação menor, em relação a um senpai."),
        T("shihan", "師範", "Shihan", "Mestre instrutor", GlossaryCategory.Dojo,
            "Título dado a instrutores muito graduados, reconhecidos como referência pela sua organização.", "/mestres"),
        T("karategi", "空手着", "Karategi", "Uniforme de karatê", GlossaryCategory.Dojo,
            "Roupa de treino, formada por paletó, calça e faixa. Também chamada simplesmente de gi."),
        T("obi", "帯", "Obi", "Faixa", GlossaryCategory.Dojo,
            "Faixa amarrada na cintura. A cor indica a graduação, e as cores variam de uma organização para outra.", "/graduacao"),
        T("rei", "礼", "Rei", "Saudação, cortesia", GlossaryCategory.Dojo,
            "Cumprimento com inclinação do tronco, feito no início e no fim do treino, das katas e do kumite. Representa respeito.", "/filosofia"),
        T("seiza", "正座", "Seiza", "Sentar corretamente", GlossaryCategory.Dojo,
            "Posição sentada sobre os calcanhares, com os joelhos dobrados, usada nas cerimônias de abertura e encerramento."),
        T("shomen", "正面", "Shōmen", "Frente", GlossaryCategory.Dojo,
            "A parede de honra do dojo. Nas katas, é também a direção inicial, para onde o praticante olha no começo."),
        T("kyu", "級", "Kyū", "Grau", GlossaryCategory.Dojo,
            "Graduações abaixo da faixa preta, contadas em ordem decrescente: do 10º ao 1º kyū.", "/graduacao"),
        T("dan", "段", "Dan", "Grau de faixa preta", GlossaryCategory.Dojo,
            "Graduações da faixa preta, contadas em ordem crescente a partir do 1º dan.", "/graduacao"),
        T("dojo-kun", "道場訓", "Dōjō Kun", "Preceitos do dojo", GlossaryCategory.Dojo,
            "Os cinco preceitos recitados ao fim do treino em dojos de Shotokan.", "/filosofia"),

        // ---------- Comandos ----------
        T("yoi", "用意", "Yōi", "Preparar", GlossaryCategory.Commands,
            "Posição de prontidão antes de começar uma técnica, uma kata ou um combate."),
        T("hajime", "始め", "Hajime", "Começar", GlossaryCategory.Commands,
            "Comando para iniciar o exercício ou o combate."),
        T("yame", "止め", "Yame", "Parar", GlossaryCategory.Commands,
            "Comando para interromper imediatamente e voltar à posição indicada."),
        T("naore", "直れ", "Naore", "Retornar", GlossaryCategory.Commands,
            "Comando para voltar à posição natural, relaxando a guarda."),
        T("mokuso", "黙想", "Mokusō", "Meditação", GlossaryCategory.Commands,
            "Breve meditação em seiza, de olhos fechados, para concentrar a mente no início e no fim do treino."),
        T("kiritsu", "起立", "Kiritsu", "Levantar", GlossaryCategory.Commands,
            "Comando para se levantar, geralmente após a cerimônia em seiza."),
        T("mawatte", "回って", "Mawatte", "Virar", GlossaryCategory.Commands,
            "Comando para girar e mudar de direção durante o kihon em deslocamento."),

        // ---------- Contagem ----------
        T("ichi", "一", "Ichi", "Um", GlossaryCategory.Counting, "Número 1. Usado na contagem das técnicas e dos movimentos das katas."),
        T("ni", "二", "Ni", "Dois", GlossaryCategory.Counting, "Número 2."),
        T("san", "三", "San", "Três", GlossaryCategory.Counting, "Número 3."),
        T("shi", "四", "Shi (yon)", "Quatro", GlossaryCategory.Counting, "Número 4. Na contagem do dojo costuma-se usar \"shi\"."),
        T("go", "五", "Go", "Cinco", GlossaryCategory.Counting, "Número 5."),
        T("roku", "六", "Roku", "Seis", GlossaryCategory.Counting, "Número 6."),
        T("shichi", "七", "Shichi (nana)", "Sete", GlossaryCategory.Counting, "Número 7."),
        T("hachi", "八", "Hachi", "Oito", GlossaryCategory.Counting, "Número 8."),
        T("ku", "九", "Ku (kyū)", "Nove", GlossaryCategory.Counting, "Número 9."),
        T("ju", "十", "Jū", "Dez", GlossaryCategory.Counting, "Número 10. A partir daqui os números se formam por combinação: jū-ichi (11), ni-jū (20)."),

        // ---------- Direções e níveis ----------
        T("hidari", "左", "Hidari", "Esquerda", GlossaryCategory.Directions, "Lado esquerdo."),
        T("migi", "右", "Migi", "Direita", GlossaryCategory.Directions, "Lado direito."),
        T("mae", "前", "Mae", "Frente", GlossaryCategory.Directions, "Para a frente. Aparece em nomes de técnicas como mae-geri.", "/tecnicas/mae-geri"),
        T("ushiro", "後ろ", "Ushiro", "Trás", GlossaryCategory.Directions, "Para trás. Aparece em nomes como ushiro-geri.", "/tecnicas/ushiro-geri"),
        T("yoko", "横", "Yoko", "Lado", GlossaryCategory.Directions, "Para o lado. Aparece em nomes como yoko-geri.", "/tecnicas/yoko-geri-kekomi"),
        T("jodan", "上段", "Jōdan", "Nível alto", GlossaryCategory.Directions, "Altura da cabeça e do pescoço."),
        T("chudan", "中段", "Chūdan", "Nível médio", GlossaryCategory.Directions, "Altura do tronco, entre o pescoço e a faixa."),
        T("gedan", "下段", "Gedan", "Nível baixo", GlossaryCategory.Directions, "Abaixo da faixa.", "/tecnicas/gedan-barai"),

        // ---------- Conceitos ----------
        T("kiai", "気合", "Kiai", "Grito de concentração", GlossaryCategory.Concepts,
            "Grito curto que une respiração, contração do corpo e espírito no momento decisivo. Cada kata tem pontos de kiai definidos.", "/katas"),
        T("kime", "極め", "Kime", "Decisão, foco", GlossaryCategory.Concepts,
            "Concentração máxima de força no instante do impacto, seguida de relaxamento."),
        T("zanshin", "残心", "Zanshin", "Mente que permanece", GlossaryCategory.Concepts,
            "Estado de alerta mantido depois da técnica, pronto para reagir a uma nova ação."),
        T("hikite", "引き手", "Hikite", "Mão que puxa", GlossaryCategory.Concepts,
            "Recolhimento da mão oposta ao quadril durante uma técnica. Ajuda a gerar força e equilíbrio."),
        T("ma-ai", "間合い", "Ma-ai", "Distância", GlossaryCategory.Concepts,
            "Distância entre os oponentes, que define o que cada um consegue alcançar."),
        T("kamae", "構え", "Kamae", "Guarda, postura", GlossaryCategory.Concepts,
            "Postura de prontidão, com a guarda posicionada para defender e atacar.", "/tecnicas?categoria=kamae"),
        T("hanmi", "半身", "Hanmi", "Meio corpo", GlossaryCategory.Concepts,
            "Posição com o quadril e os ombros em diagonal, cerca de 45°, comum em defesas e na kōkutsu-dachi."),
        T("shizentai", "自然体", "Shizentai", "Postura natural", GlossaryCategory.Concepts,
            "Postura de pé, natural e relaxada, com os pés afastados na largura dos quadris."),
        T("kokyu", "呼吸", "Kokyū", "Respiração", GlossaryCategory.Concepts,
            "Controle da respiração, coordenado com o ritmo e a contração das técnicas."),

        // ---------- Modalidades de treino ----------
        T("kihon", "基本", "Kihon", "Fundamentos", GlossaryCategory.Training,
            "Treino repetitivo das técnicas básicas, parado ou em deslocamento.", "/kihon"),
        T("kata", "型", "Kata", "Forma", GlossaryCategory.Training,
            "Sequência fixa de técnicas contra adversários imaginários, que preserva os princípios do estilo.", "/katas"),
        T("kumite", "組手", "Kumite", "Combate", GlossaryCategory.Training,
            "Treino com um parceiro, do combinado ao livre."),
        T("bunkai", "分解", "Bunkai", "Análise", GlossaryCategory.Training,
            "Estudo das aplicações dos movimentos de uma kata."),
        T("embusen", "演武線", "Embusen", "Linha de execução", GlossaryCategory.Training,
            "O desenho que os deslocamentos de uma kata formam no chão.", "/katas/heian-shodan"),
        T("gohon-kumite", "五本組手", "Gohon kumite", "Combate de cinco passos", GlossaryCategory.Training,
            "Exercício combinado em que o atacante avança cinco vezes e o defensor recua defendendo, contra-atacando no final.", "/graduacao"),
        T("kihon-ippon-kumite", "基本一本組手", "Kihon ippon kumite", "Combate básico de um passo", GlossaryCategory.Training,
            "Exercício combinado com um único ataque anunciado, uma defesa e um contra-ataque.", "/graduacao"),
        T("jiyu-ippon-kumite", "自由一本組手", "Jiyū ippon kumite", "Combate semilivre de um passo", GlossaryCategory.Training,
            "Um ataque anunciado, mas com os dois em movimento livre, buscando a distância e o momento certos.", "/graduacao"),
        T("jiyu-kumite", "自由組手", "Jiyū kumite", "Combate livre", GlossaryCategory.Training,
            "Combate sem técnicas combinadas, com controle dos golpes.", "/graduacao"),
        T("makiwara", "巻藁", "Makiwara", "Poste de impacto", GlossaryCategory.Training,
            "Poste flexível usado para treinar o impacto e o kime dos golpes."),

        // ---------- Armas naturais: mão e braço ----------
        W("seiken", "正拳", "Seiken", "Punho frontal", GlossaryCategory.HandWeapons,
            "Punho bem fechado que golpeia com os nós do indicador e do médio. O polegar trava por cima desses dois dedos, e o pulso fica reto. É a superfície dos socos básicos."),
        W("uraken", "裏拳", "Uraken", "Dorso do punho", GlossaryCategory.HandWeapons,
            "Os mesmos dois nós do seiken, mas pelo lado de cima do punho. Golpeia como um chicote, usando o cotovelo como eixo, e volta logo após o impacto."),
        W("tettsui", "鉄槌", "Tettsui", "Martelo de ferro", GlossaryCategory.HandWeapons,
            "Base do punho fechado, do lado do dedo mínimo. Golpeia de cima para baixo ou de lado, como um martelo. Também é chamado de kentsui."),
        W("ippon-ken", "一本拳", "Ippon-ken", "Punho de um nó", GlossaryCategory.HandWeapons,
            "Punho com a segunda articulação do indicador projetada à frente e firmada pelo polegar. Concentra a força num ponto pequeno."),
        W("nakadaka-ippon-ken", "中高一本拳", "Nakadaka-ippon-ken", "Punho com o nó do médio saliente", GlossaryCategory.HandWeapons,
            "Como o ippon-ken, mas é a articulação do dedo médio que fica projetada, presa entre os dedos vizinhos."),
        W("hiraken", "平拳", "Hiraken", "Punho plano", GlossaryCategory.HandWeapons,
            "Os dedos dobram só até a segunda articulação, e golpeia-se com essa fileira de nós. O polegar fica encostado na lateral da mão."),
        W("shuto", "手刀", "Shutō", "Mão em faca", GlossaryCategory.HandWeapons,
            "Mão aberta, com os dedos unidos e o polegar dobrado. Golpeia ou defende com a borda externa, entre a base do dedo mínimo e o pulso."),
        W("haito", "背刀", "Haitō", "Faca invertida", GlossaryCategory.HandWeapons,
            "Borda interna da mão aberta, do lado do indicador, com o polegar recolhido para dentro da palma para não ficar no caminho."),
        W("nukite", "貫手", "Nukite", "Mão em lança", GlossaryCategory.HandWeapons,
            "Mão aberta e firme que golpeia com a ponta dos dedos. Pode usar quatro dedos (shihon-nukite), dois (nihon-nukite) ou um (ippon-nukite). No de quatro dedos, o médio se dobra um pouco para ficar alinhado aos outros."),
        W("teisho", "掌底", "Teishō", "Base da palma", GlossaryCategory.HandWeapons,
            "A parte mais baixa e grossa da palma, junto ao pulso, com a mão dobrada para trás. Serve para golpear e para desviar ataques."),
        W("haishu", "背手", "Haishu", "Dorso da mão", GlossaryCategory.HandWeapons,
            "Costas da mão aberta. Pode golpear, mas aparece sobretudo nas defesas, como o haishu-uke."),
        W("koko", "虎口", "Kokō", "Boca de tigre", GlossaryCategory.HandWeapons,
            "O arco entre o polegar e o indicador, com a mão aberta e firme. Usado para agarrar e empurrar."),
        W("kumade", "熊手", "Kumade", "Mão de urso", GlossaryCategory.HandWeapons,
            "Dedos dobrados nas duas primeiras articulações e bem unidos. Golpeia com a palma e a linha de nós dobrados."),
        W("washide", "鷲手", "Washide", "Mão de águia", GlossaryCategory.HandWeapons,
            "Pontas dos cinco dedos reunidas num bico. Golpeia ou agarra com elas."),
        W("keito", "鶏頭", "Keitō", "Cabeça de galo", GlossaryCategory.HandWeapons,
            "Base do polegar, com o pulso dobrado para baixo e o polegar apertado contra a lateral da mão."),
        W("seiryuto", "青竜刀", "Seiryūtō", "Espada do dragão", GlossaryCategory.HandWeapons,
            "Base da borda externa da mão aberta, perto do pulso, com a mão dobrada para o lado do dedo mínimo."),
        W("kakuto", "鶴頭", "Kakutō", "Cabeça de grou", GlossaryCategory.HandWeapons,
            "Dorso do pulso dobrado, com os dedos reunidos apontando para baixo. Usado sobretudo para defender, levantando o braço do adversário por baixo."),
        W("empi", "猿臂", "Empi / Hiji", "Cotovelo", GlossaryCategory.HandWeapons,
            "A ponta e as faces do cotovelo dobrado, para golpes a curta distância em todas as direções. Hiji (肘) é o nome comum; empi é o nome usado no Shotokan."),
        W("ude", "腕", "Ude", "Antebraço", GlossaryCategory.HandWeapons,
            "A superfície das defesas básicas. Conforme a defesa, entra em contato o lado do dedo mínimo, o lado do polegar, o dorso ou a face interna do antebraço."),

        // ---------- Armas naturais: perna e pé ----------
        W("koshi", "虎趾", "Koshi / Jōsokutei", "Planta anterior do pé", GlossaryCategory.FootWeapons,
            "A almofada da sola logo abaixo dos dedos, com os dedos puxados para cima para não se machucarem. É a superfície do mae-geri. Também é chamada de jōsokutei (上足底)."),
        W("sokuto", "足刀", "Sokutō", "Faca do pé", GlossaryCategory.FootWeapons,
            "Borda externa do pé, sobretudo a parte perto do calcanhar, com o pé firme e os dedos puxados para cima. É a superfície do yoko-geri."),
        W("haisoku", "背足", "Haisoku", "Peito do pé", GlossaryCategory.FootWeapons,
            "Dorso do pé, com o tornozelo estendido e os dedos apontados. Usado no mawashi-geri e em chutes que sobem."),
        W("kakato", "踵", "Kakato", "Calcanhar", GlossaryCategory.FootWeapons,
            "A parte de trás e de baixo do calcanhar. É a superfície de chutes para trás e de pisões, como o fumikomi."),
        W("teisoku", "底足", "Teisoku / Sokutei", "Sola do pé", GlossaryCategory.FootWeapons,
            "A planta inteira do pé. Usada em defesas e em golpes com a sola, como o mikazuki-geri. Algumas fontes a chamam de sokutei (足底)."),
        W("tsumasaki", "爪先", "Tsumasaki", "Ponta dos dedos do pé", GlossaryCategory.FootWeapons,
            "As pontas dos dedos, para chutes em alvos pequenos. Exige muito condicionamento e é pouco usada no treino atual."),
        W("hiza", "膝", "Hiza", "Joelho", GlossaryCategory.FootWeapons,
            "O joelho dobrado, para golpes a curta distância, subindo ou de lado, como no hiza-geri."),
        // ---------- Competição ----------
        R("shiai", "試合", "Shiai", "Competição",
            "Luta ou apresentação oficial, com árbitros e regulamento, em oposição ao treino do dojo.", "wkf-area-e-tempo"),
        R("shushin", "主審", "Shushin", "Árbitro central",
            "O árbitro que conduz a luta dentro da área: dá os comandos e anuncia pontos e penalidades.", "wkf-arbitragem"),
        R("fukushin", "副審", "Fukushin", "Juiz de canto",
            "Cada um dos quatro juízes dos cantos da área, que sinalizam pontos e faltas com bandeiras ou aparelho eletrônico.", "wkf-arbitragem"),
        R("kansa", "監査", "Kansa", "Supervisor da luta",
            "Acompanha a luta de fora e confere se o regulamento está sendo aplicado corretamente.", "wkf-arbitragem", jka: false),
        R("yuko", "有効", "Yūkō", "1 ponto na WKF: soco ou golpe de mão",
            "A pontuação básica do kumite da WKF, dada a um tsuki ou uchi que cumpre os critérios de ponto.", "wkf-pontuacao", jka: false),
        R("waza-ari", "技あり", "Waza-ari", "2 pontos na WKF; na JKA, dois valem um ippon",
            "Na WKF, é o chute no tronco. Na JKA, é a técnica boa, mas aquém do ippon; dois waza-ari encerram a luta.", "wkf-pontuacao"),
        R("ippon", "一本", "Ippon", "3 pontos na WKF; na JKA, encerra a luta",
            "Na WKF, vale 3 pontos: chute jodan ou golpe de mão no adversário caído. Na JKA, é a técnica decisiva que encerra o shobu ippon.", "wkf-pontuacao"),
        R("senshu", "先取", "Senshu", "Vantagem do primeiro ponto",
            "Na WKF, quem marca primeiro sem resposta ganha o senshu, que decide a luta empatada no fim do tempo.", "wkf-senshu", jka: false),
        R("hantei", "判定", "Hantei", "Decisão dos juízes",
            "Votação do árbitro e dos juízes quando a luta termina sem vencedor pelos pontos.", "wkf-vencedor"),
        R("hikiwake", "引き分け", "Hikiwake", "Empate",
            "Resultado igual no fim do tempo. Na WKF só existe em lutas por equipes e em grupos; nas eliminatórias individuais, alguém tem que vencer.", "wkf-vencedor", jka: false),
        R("chui", "注意", "Chūi", "Advertência",
            "O primeiro degrau da escala de penalidades da WKF, que pode ser dado até três vezes.", "wkf-penalidades", jka: false),
        R("hansoku-chui", "反則注意", "Hansoku-chūi", "Último aviso antes da desclassificação",
            "Advertência séria: a próxima falta desclassifica o atleta da luta.", "wkf-penalidades", jka: false),
        R("hansoku", "反則", "Hansoku", "Desclassificação da luta",
            "Penalidade máxima dentro da luta, por falta grave ou acúmulo de advertências; a vitória vai para o adversário.", "wkf-penalidades"),
        R("shikkaku", "失格", "Shikkaku", "Desclassificação do torneio",
            "Exclusão do atleta da competição inteira, por conduta grave ou desobediência ao árbitro.", "wkf-penalidades"),
        R("kiken", "棄権", "Kiken", "Desistência",
            "Quando o atleta não se apresenta ou abandona a luta; a vitória vai para o adversário.", "wkf-vencedor"),
        R("jogai", "場外", "Jōgai", "Saída da área",
            "Sair da área de luta sem ser empurrado é falta. Na WKF de 2026, não há jōgai se o atleta pontuou antes de sair.", "wkf-faltas"),
        R("mubobi", "無防備", "Mubōbi", "Atacar sem se proteger",
            "Falta de quem ataca de forma descuidada, sem atenção à própria defesa, pondo a própria segurança em risco.", "wkf-faltas"),
        R("aiuchi", "相打ち", "Aiuchi", "Golpes simultâneos",
            "Quando os dois atacam e acertam ao mesmo tempo. Na JKA, nenhum dos dois pontua.", "jka-pontuacao", wkf: false),
        R("shobu-ippon", "勝負一本", "Shōbu ippon", "Luta decidida por um único ponto",
            "O formato tradicional da JKA: vence quem marca primeiro um ippon, ou dois waza-ari.", "jka-shobu-ippon", wkf: false),
        R("sai-shiai", "再試合", "Sai-shiai", "Nova luta, depois de um empate",
            "Na JKA, a luta empatada é repetida; se o empate continuar, há outra luta (sai-sai-shiai).", "jka-sem-decisao", wkf: false),
        R("tokui-gata", "得意形", "Tokui-gata", "Kata favorita, de livre escolha",
            "A kata que o próprio atleta escolhe apresentar. Na JKA, sai das 26 katas do Shotokan.", "jka-kata-pontos", wkf: false),
        R("shitei-gata", "指定形", "Shitei-gata", "Kata designada",
            "Kata obrigatória de uma lista curta. Na JKA: Heian Nidan a Godan e Tekki Shodan.", "jka-kata-bandeiras", wkf: false),
        R("sentei-gata", "選定形", "Sentei-gata", "Kata escolhida de uma lista",
            "Kata escolhida entre poucas opções. Na JKA: Bassai Dai, Kankū Dai, Enpi e Jion.", "jka-kata-bandeiras", wkf: false),
        // ---------- Kyūsho (pontos vitais) ----------
        K("tento", "天倒", "Tentō", "Alto da testa",
            "Entre o alto da cabeça e a testa, sobre o osso frontal."),
        K("uto", "烏兎", "Uto / Miken", "Entre os olhos",
            "Entre as sobrancelhas, onde o osso frontal encontra o nasal. O manual da JKA grafa 鳥兎; 烏兎 é a forma clássica."),
        K("kasumi", "霞", "Kasumi", "Têmpora",
            "Na têmpora, onde o osso frontal encontra o da maçã do rosto. O nome quer dizer \"névoa\"."),
        K("seidon", "晴曇", "Seidon", "Em volta dos olhos",
            "As bordas de cima e de baixo da órbita dos olhos."),
        K("gansei", "眼星", "Gansei", "Globo ocular",
            "O próprio olho."),
        K("jinchu", "人中", "Jinchū", "Entre o nariz e a boca",
            "O sulco logo abaixo do nariz, acima do lábio superior."),
        K("mikazuki", "三日月", "Mikazuki", "Queixo e mandíbula",
            "A ponta do queixo e os dois ângulos da mandíbula, que juntos lembram uma lua crescente."),
        K("matsukaze", "松風", "Matsukaze", "Lateral do pescoço",
            "Na lateral do pescoço, na região da artéria carótida. Também é lido shōfū."),
        K("murasame", "村雨", "Murasame", "Base do pescoço",
            "Na frente e ao lado do pescoço, logo acima da clavícula."),
        K("hichu", "秘中", "Hichū", "Frente do pescoço",
            "O vão entre o osso hioide e o alto do esterno."),
        K("suigetsu", "水月", "Suigetsu", "Plexo solar",
            "O vão logo abaixo do esterno. O nome quer dizer \"lua na água\"."),
        K("wakikage", "脇陰", "Wakikage", "Abaixo da axila",
            "Embaixo da axila, entre a 4ª e a 5ª costelas."),
        K("ganka", "雁下", "Ganka", "Abaixo do peito",
            "Abaixo dos mamilos, na altura da 5ª e da 6ª costelas."),
        K("denko", "電光", "Denkō", "Lateral do abdômen",
            "Na frente e ao lado do abdômen, na altura da 7ª e da 8ª costelas. O nome quer dizer \"relâmpago\"."),
        K("inazuma", "稲妻", "Inazuma", "Costelas flutuantes",
            "As pontas das costelas flutuantes (11ª e 12ª). O nome também quer dizer \"relâmpago\"."),
        K("myojo", "明星", "Myōjō", "Abaixo do umbigo",
            "Cerca de 3 cm abaixo do umbigo."),
        K("kinteki", "金的", "Kinteki", "Virilha",
            "Os testículos."),
        K("nai-shakutaku", "内尺沢", "Nai-shakutaku", "Face interna do pulso",
            "O lado da palma do pulso."),
        K("gai-shakutaku", "外尺沢", "Gai-shakutaku", "Dorso do pulso",
            "O centro das costas do pulso."),
        K("shuko", "手甲", "Shukō", "Dorso da mão",
            "As costas da mão, entre o polegar e o indicador."),
        K("yako", "夜光", "Yakō", "Alto da coxa, por dentro",
            "Na frente e por dentro da coxa, na parte de cima."),
        K("fukuto", "伏兎", "Fukuto", "Coxa, por fora",
            "Na frente e por fora da coxa, na parte de baixo."),
        K("kokotsu", "向骨", "Kōkotsu", "Canela",
            "O meio da perna, na canela."),
        K("kori", "甲利", "Kōri", "Peito do pé",
            "O dorso do pé, um pouco para o lado de dentro."),
        K("keichu", "頸中", "Keichū", "Nuca",
            "O centro da parte de trás do pescoço."),
        K("kassatsu", "活殺", "Kassatsu", "Meio da coluna",
            "Na coluna, entre a 5ª e a 6ª vértebras."),
        K("ko-denko", "後電光", "Kō-denkō", "Lados da coluna, embaixo",
            "Dos dois lados da coluna, na altura da 9ª à 11ª vértebras. Também chamado de ushiro-denkō."),
        K("bitei", "尾骶", "Bitei", "Cóccix",
            "A ponta final da coluna. O manual da JKA grafa 尾胝."),
    ];

    public static readonly Guid JkaCourseMaterial = SeedIds.Source("jka-koshu-kyozai");

    /// <summary>Fontes citadas só pelo glossário (o manual da JKA com os pontos vitais).</summary>
    public static IEnumerable<Domain.Sources.Source> Sources() =>
    [
        new(JkaCourseMaterial, "講習教材 (Material de curso)", "Japan Karate Association (JKA), 技術局", Domain.Sources.SourceKind.OfficialDocument,
            Domain.Sources.SourceReliability.Primary, 2008,
            url: "https://www.jka.or.jp/wp/wp-content/uploads/2017/05/84da10ac2cc10256958370143349d4d1.pdf",
            notes: "Material de curso do departamento técnico da JKA (1ª edição 2005, revista em 2008). A seção 「人体の急所解説」, pp. 26–27, traz os pontos vitais com leitura e localização."),
    ];

    /// <summary>Ponto vital: cita o manual da JKA e o Kyōhan, e aponta para a página de kyūsho.</summary>
    private static Func<int, GlossaryTerm> K(string slug, string kanji, string romaji, string translation, string definition) =>
        order =>
        {
            var term = new GlossaryTerm(SeedIds.For($"glossary:{slug}"), Slug.From(slug), new JapaneseTerm(kanji, romaji, translation), GlossaryCategory.VitalPoints, order, definition, $"/kyusho#{slug}");
            term.Cite(JkaCourseMaterial, "pp. 26–27");
            term.Cite(SeedSources.Kyohan);
            term.SubmitForReview();
            return term;
        };

    /// <summary>Termo de competição: cita os regulamentos da WKF e da JKA e aponta para a página de regras.</summary>
    private static Func<int, GlossaryTerm> R(string slug, string kanji, string romaji, string translation, string definition, string rule, bool wkf = true, bool jka = true) =>
        order =>
        {
            var term = new GlossaryTerm(SeedIds.For($"glossary:{slug}"), Slug.From(slug), new JapaneseTerm(kanji, romaji, translation), GlossaryCategory.Competition, order, definition, $"/regras#{rule}");
            if (wkf)
            {
                term.Cite(SeedCompetition.WkfKumite);
            }

            if (jka)
            {
                term.Cite(SeedCompetition.JkaRules);
            }

            term.SubmitForReview();
            return term;
        };

    /// <summary>Arma natural: cita as obras que descrevem as partes do corpo usadas como armas e aponta para a página própria.</summary>
    private static Func<int, GlossaryTerm> W(string slug, string kanji, string romaji, string translation, GlossaryCategory category, string definition) =>
        order =>
        {
            var term = new GlossaryTerm(SeedIds.For($"glossary:{slug}"), Slug.From(slug), new JapaneseTerm(kanji, romaji, translation), category, order, definition, $"/armas-naturais#{slug}");
            term.Cite(SeedSources.DynamicKarate);
            term.Cite(SeedSources.Kyohan);
            term.SubmitForReview();
            return term;
        };

    private static Func<int, GlossaryTerm> T(string slug, string kanji, string romaji, string translation, GlossaryCategory category, string definition, string? seeAlso = null) =>
        order =>
        {
            var term = new GlossaryTerm(SeedIds.For($"glossary:{slug}"), Slug.From(slug), new JapaneseTerm(kanji, romaji, translation), category, order, definition, seeAlso);
            term.Cite(SeedSources.BestKarate2);
            term.Cite(SeedSources.Kyohan);
            term.SubmitForReview();
            return term;
        };
}
