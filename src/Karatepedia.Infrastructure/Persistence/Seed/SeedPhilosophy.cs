using Karatepedia.Domain.Philosophy;

namespace Karatepedia.Infrastructure.Persistence.Seed;

/// <summary>
/// Dōjō Kun e Shōtō Nijū Kun. O texto japonês é o original de domínio público;
/// traduções e comentários são próprios e aguardam revisão.
/// </summary>
internal static class SeedPhilosophy
{
    public static IEnumerable<Precept> All()
    {
        var dojoKun = new (string Jp, string Romaji, string Pt, string Explanation)[]
        {
            ("一、人格完成に努むること", "Hitotsu, jinkaku kansei ni tsutomuru koto", "Esforçar-se pela formação do caráter.",
                "O objetivo final do treino não é vencer lutas, mas tornar-se uma pessoa melhor."),
            ("一、誠の道を守ること", "Hitotsu, makoto no michi o mamoru koto", "Ser fiel ao caminho da verdade.",
                "Sinceridade e honestidade, dentro e fora do dojo."),
            ("一、努力の精神を養うこと", "Hitotsu, doryoku no seishin o yashinau koto", "Cultivar o espírito de esforço.",
                "Progresso vem da persistência, não do talento."),
            ("一、礼儀を重んずること", "Hitotsu, reigi o omonzuru koto", "Respeitar acima de tudo.",
                "A etiqueta do dojo é a expressão visível do respeito pelos outros."),
            ("一、血気の勇を戒むること", "Hitotsu, kekki no yū o imashimuru koto", "Conter o espírito de agressão.",
                "Coragem verdadeira inclui o autocontrole; a força não deve ser usada por impulso."),
        };

        for (var i = 0; i < dojoKun.Length; i++)
        {
            var (jp, romaji, pt, explanation) = dojoKun[i];
            yield return Cite(new Precept(SeedIds.For($"precept:dojokun:{i + 1}"), PreceptSet.DojoKun, i + 1, jp, romaji, pt, explanation), SeedSources.Jka);
        }

        var nijuKun = new (string Jp, string Romaji, string Pt, string Explanation)[]
        {
            ("空手道は礼に始まり礼に終ることを忘るな", "Karate-dō wa rei ni hajimari rei ni owaru koto o wasuru na",
                "Não esqueça que o karatê começa e termina com a cortesia (rei).",
                "A saudação no início e no fim marca o espírito de todo o treino."),
            ("空手に先手なし", "Karate ni sente nashi", "No karatê não há primeiro ataque.",
                "O karatê é uma arte de defesa; quem o pratica não provoca o conflito."),
            ("空手は義の補け", "Karate wa gi no tasuke", "O karatê é um auxiliar da justiça.",
                "A habilidade deve servir ao que é certo, nunca ao contrário."),
            ("先づ自己を知れ而して他を知れ", "Mazu onore o shire, shikashite ta o shire", "Conheça primeiro a si mesmo; depois, os outros.",
                "Entender os próprios limites vem antes de avaliar o adversário."),
            ("技術より心術", "Gijutsu yori shinjutsu", "O espírito vem antes da técnica.",
                "A atitude mental conta mais que a técnica isolada."),
            ("心は放たん事を要す", "Kokoro wa hanatan koto o yōsu", "É preciso libertar a mente.",
                "A mente não deve se prender a um ponto; precisa estar livre para reagir."),
            ("禍は懈怠に生ず", "Wazawai wa ketai ni shōzu", "A desgraça nasce da negligência.",
                "Descuido e preguiça abrem espaço para o erro."),
            ("道場のみの空手と思ふな", "Dōjō nomi no karate to omou na", "Não pense que o karatê fica só no dojo.",
                "Os princípios do treino valem para a vida inteira."),
            ("空手の修業は一生である", "Karate no shugyō wa isshō de aru", "O treino do karatê dura a vida toda.",
                "Não existe ponto de chegada; a faixa preta é um começo."),
            ("凡ゆるものを空手化せ其処に妙味あり", "Arayuru mono o karate-ka se, soko ni myōmi ari", "Leve o karatê a tudo o que fizer; aí está sua beleza.",
                "Disciplina, atenção e esforço do treino se aplicam a qualquer atividade."),
            ("空手は湯の如く絶えず熱度を与えざれば元の水に還る", "Karate wa yu no gotoku taezu netsudo o ataezareba moto no mizu ni kaeru",
                "O karatê é como água quente: se não for aquecido sempre, volta a esfriar.",
                "Sem treino constante, o que foi conquistado se perde."),
            ("勝つ考は持つな負けぬ考は必要", "Katsu kangae wa motsu na, makenu kangae wa hitsuyō", "Não pense em vencer; pense em não perder.",
                "A ânsia de vencer gera descuido; a firmeza de não ceder mantém a guarda."),
            ("敵に因って転化せよ", "Teki ni yotte tenka seyo", "Adapte-se ao adversário.",
                "Não há uma resposta fixa: a ação muda conforme quem está à frente."),
            ("戦は虚実の操縦如何に在り", "Ikusa wa kyojitsu no sōjū ikan ni ari", "O combate depende de saber lidar com o vazio e o cheio.",
                "Reconhecer onde o adversário está fraco ou forte, e esconder os próprios pontos fracos."),
            ("人の手足を劔と思へ", "Hito no te ashi o ken to omoe", "Considere as mãos e os pés do outro como espadas.",
                "Nunca subestime um ataque."),
            ("男子門を出づれば百万の敵あり", "Danshi mon o izureba hyakuman no teki ari", "Ao sair de casa, há um milhão de adversários.",
                "Fora de casa, a atenção deve estar sempre presente."),
            ("構は初心者に後は自然体", "Kamae wa shoshinsha ni, ato wa shizentai", "A guarda é para o iniciante; depois, a postura natural.",
                "Com a experiência, a prontidão deixa de depender de uma posição fixa."),
            ("型は正しく実戦は別物", "Kata wa tadashiku, jissen wa betsumono", "Faça o kata corretamente; o combate real é outra coisa.",
                "O kata deve ser preciso, mas sua aplicação exige adaptação."),
            ("力の強弱体の伸縮技の緩急を忘るな", "Chikara no kyōjaku, karada no shinshuku, waza no kankyū o wasuru na",
                "Não esqueça a força e a suavidade, a expansão e a contração do corpo, a rapidez e a lentidão da técnica.",
                "São os contrastes que dão vida ao kata e eficácia à técnica."),
            ("常に思念工夫せよ", "Tsune ni shinen kufū seyo", "Reflita e aperfeiçoe-se sempre.",
                "O treino exige pensamento e busca constante de melhoria."),
        };

        for (var i = 0; i < nijuKun.Length; i++)
        {
            var (jp, romaji, pt, explanation) = nijuKun[i];
            yield return Cite(new Precept(SeedIds.For($"precept:nijukun:{i + 1}"), PreceptSet.NijuKun, i + 1, jp, romaji, pt, explanation),
                SeedSources.TwentyPrinciples, SeedSources.Jka);
        }
    }

    private static Precept Cite(Precept precept, params Guid[] sources)
    {
        foreach (var source in sources)
        {
            precept.Cite(source);
        }

        precept.SubmitForReview();
        return precept;
    }
}
