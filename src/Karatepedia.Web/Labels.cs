using Karatepedia.Application.Features.Roulette;
using Karatepedia.Application.Features.Search;
using Karatepedia.Application.Features.Study;
using Karatepedia.Domain.Common;
using Karatepedia.Domain.Editorial;
using Karatepedia.Domain.Glossary;
using Karatepedia.Domain.History;
using Karatepedia.Domain.Katas;
using Karatepedia.Domain.Kihon;
using Karatepedia.Domain.Masters;
using Karatepedia.Domain.Philosophy;
using Karatepedia.Domain.Sources;
using Karatepedia.Domain.Techniques;

namespace Karatepedia.Web;

/// <summary>Textos de interface (pt-BR) para os enums do domínio.</summary>
public static class Labels
{
    public static string Group(KataGroup group) => group switch
    {
        KataGroup.Heian => "Heian",
        KataGroup.Tekki => "Tekki",
        KataGroup.Intermediate => "Intermediárias",
        KataGroup.Advanced => "Superiores",
        KataGroup.Fundamental => "Básicas",
        KataGroup.Classical => "Clássicas",
        _ => group.ToString(),
    };

    public static string GroupDescription(KataGroup group) => group switch
    {
        KataGroup.Heian => "As cinco katas básicas: o alicerce de todo o Shotokan.",
        KataGroup.Tekki => "Katas laterais em kiba-dachi, para base e quadril.",
        KataGroup.Intermediate => "Katas de nível intermediário e avançado, a partir da faixa marrom.",
        KataGroup.Advanced => "Katas superiores, estudadas geralmente após a faixa preta.",
        KataGroup.Fundamental => "As primeiras katas do estilo, que ensinam a base e a respiração.",
        KataGroup.Classical => "As demais katas do currículo do estilo.",
        _ => string.Empty,
    };

    public static string GroupSlug(KataGroup group) => group.ToString().ToLowerInvariant();

    /// <summary>Grupos das katas do Shotokan, os únicos usados na roleta.</summary>
    public static readonly IReadOnlyList<KataGroup> ShotokanGroups =
        [KataGroup.Heian, KataGroup.Tekki, KataGroup.Intermediate, KataGroup.Advanced];

    public static string Lineage(Karatepedia.Domain.Styles.StyleLineage lineage) => lineage switch
    {
        Karatepedia.Domain.Styles.StyleLineage.ShuriTe => "Shuri-te",
        Karatepedia.Domain.Styles.StyleLineage.NahaTe => "Naha-te",
        Karatepedia.Domain.Styles.StyleLineage.Both => "Shuri-te e Naha-te",
        Karatepedia.Domain.Styles.StyleLineage.Chinese => "Kenpō do sul da China",
        _ => lineage.ToString(),
    };

    public static string Movements(int count) => count > 0 ? $"{count} movimentos" : "Movimentos variam por linhagem";

    public static string Category(TechniqueCategory category) => category switch
    {
        TechniqueCategory.Dachi => "Bases",
        TechniqueCategory.Tsuki => "Socos",
        TechniqueCategory.Uchi => "Golpes",
        TechniqueCategory.Geri => "Chutes",
        TechniqueCategory.Uke => "Defesas",
        TechniqueCategory.Kamae => "Posturas",
        _ => category.ToString(),
    };

    public static string CategoryKanji(TechniqueCategory category) => category switch
    {
        TechniqueCategory.Dachi => "立ち",
        TechniqueCategory.Tsuki => "突き",
        TechniqueCategory.Uchi => "打ち",
        TechniqueCategory.Geri => "蹴り",
        TechniqueCategory.Uke => "受け",
        TechniqueCategory.Kamae => "構え",
        _ => string.Empty,
    };

    public static string Facing(Direction direction) => direction switch
    {
        Direction.N => "Frente",
        Direction.NE => "Diagonal frente-direita",
        Direction.E => "Direita",
        Direction.SE => "Diagonal trás-direita",
        Direction.S => "Trás",
        Direction.SW => "Diagonal trás-esquerda",
        Direction.W => "Esquerda",
        Direction.NW => "Diagonal frente-esquerda",
        _ => direction.ToString(),
    };

    public static string Side(BodySide side) => side switch
    {
        BodySide.Left => "Esquerda",
        BodySide.Right => "Direita",
        BodySide.Both => "Ambas",
        _ => "—",
    };

    public static string Level(TargetLevel level) => level switch
    {
        TargetLevel.Jodan => "Jōdan (alto)",
        TargetLevel.Chudan => "Chūdan (médio)",
        TargetLevel.Gedan => "Gedan (baixo)",
        _ => "—",
    };

    public static string Movement(KihonMovement movement) => movement switch
    {
        KihonMovement.Advancing => "Avançando",
        KihonMovement.Retreating => "Recuando",
        _ => "No lugar",
    };

    public static string Reliability(SourceReliability reliability) => reliability switch
    {
        SourceReliability.Primary => "Primária",
        SourceReliability.TechnicalReference => "Referência técnica",
        SourceReliability.Historical => "Histórica",
        _ => "Complementar",
    };

    public static string ReliabilityDescription(SourceReliability reliability) => reliability switch
    {
        SourceReliability.Primary => "Os próprios mestres e órgãos oficiais (Funakoshi, JKA, WKF).",
        SourceReliability.TechnicalReference => "Livros técnicos de mestres reconhecidos, como a série Best Karate de Nakayama.",
        SourceReliability.Historical => "Pesquisadores da história do karatê.",
        _ => "Vídeos oficiais, entrevistas e revistas especializadas.",
    };

    public static string SourceKindLabel(SourceKind kind) => kind switch
    {
        SourceKind.Book => "Livro",
        SourceKind.OfficialDocument => "Documento oficial",
        SourceKind.Website => "Site oficial",
        SourceKind.Video => "Vídeo",
        _ => "Artigo",
    };

    public static string Mode(DrawMode mode) => mode switch
    {
        DrawMode.Simple => "Simples",
        DrawMode.NoRepeat => "Sem repetição",
        DrawMode.Sequence => "Sequência",
        DrawMode.Competition => "Competição",
        DrawMode.Weighted => "Pelo diário",
        _ => mode.ToString(),
    };

    public static string ModeDescription(DrawMode mode) => mode switch
    {
        DrawMode.Simple => "Sorteio aleatório puro.",
        DrawMode.NoRepeat => "Só repete depois que todas saírem.",
        DrawMode.Sequence => "Várias katas distintas de uma vez.",
        DrawMode.Competition => "Rodadas de torneio: kata apresentada não volta.",
        DrawMode.Weighted => "Katas menos treinadas no diário saem mais.",
        _ => string.Empty,
    };

    private static readonly string[] Units = ["", "ichi", "ni", "san", "shi", "go", "roku", "shichi", "hachi", "ku"];

    /// <summary>Contagem em japonês, como no dojo (1 = ichi, 11 = jū-ichi, 21 = ni-jū-ichi).</summary>
    public static string JapaneseCount(int n)
    {
        if (n is < 1 or > 99)
        {
            return n.ToString(System.Globalization.CultureInfo.InvariantCulture);
        }

        var tens = n / 10;
        var units = n % 10;
        var parts = new List<string>();
        if (tens > 0)
        {
            parts.Add(tens == 1 ? "jū" : $"{Units[tens]}-jū");
        }

        if (units > 0)
        {
            parts.Add(Units[units]);
        }

        return string.Join("-", parts);
    }

    public static string Era(MasterEra era) => era switch
    {
        MasterEra.Okinawa => "Os mestres de Okinawa",
        MasterEra.Foundation => "A fundação do Shotokan",
        MasterEra.JkaFounders => "Os fundadores da JKA",
        MasterEra.International => "A expansão pelo mundo",
        MasterEra.StyleFounders => "Fundadores de outros estilos",
        _ => era.ToString(),
    };

    public static string EraDescription(MasterEra era) => era switch
    {
        MasterEra.Okinawa => "Século XIX. A linha de Shuri, de onde vêm as katas e os princípios que Funakoshi levou ao Japão.",
        MasterEra.Foundation => "Funakoshi leva o karatê a Tóquio e, com o filho Yoshitaka, dá ao Shotokan a forma que conhecemos.",
        MasterEra.JkaFounders => "Alunos de Funakoshi que organizaram o ensino depois da guerra, cada um à sua maneira.",
        MasterEra.International => "Instrutores formados no Japão que levaram o Shotokan às Américas, à Europa e à Ásia.",
        MasterEra.StyleFounders => "Os mestres que deram origem ao Gōjū-ryū, Shitō-ryū, Wadō-ryū, Kyokushin, Uechi-ryū, Shōrin-ryū e Isshin-ryū.",
        _ => string.Empty,
    };

    public static string EraKanji(MasterEra era) => era switch
    {
        MasterEra.Okinawa => "沖縄",
        MasterEra.Foundation => "創始",
        MasterEra.JkaFounders => "協会",
        MasterEra.International => "世界",
        MasterEra.StyleFounders => "流祖",
        _ => string.Empty,
    };

    public static string Era(HistoryEra era) => era switch
    {
        HistoryEra.Okinawa => "Okinawa",
        HistoryEra.Japan => "Japão",
        HistoryEra.Modern => "JKA e o mundo",
        _ => era.ToString(),
    };

    public static string Lifespan(int? born, int? died) => (born, died) switch
    {
        (null, null) => "datas incertas",
        (int b, null) => $"{b}–?",
        (null, int d) => $"?–{d}",
        (int b, int d) => $"{b}–{d}",
    };

    public static string PreceptSetName(PreceptSet set) => set switch
    {
        PreceptSet.DojoKun => "Dōjō Kun",
        PreceptSet.NijuKun => "Shōtō Nijū Kun",
        _ => set.ToString(),
    };

    public static string Category(GlossaryCategory category) => category switch
    {
        GlossaryCategory.Dojo => "Dojo e etiqueta",
        GlossaryCategory.Commands => "Comandos",
        GlossaryCategory.Counting => "Contagem",
        GlossaryCategory.Directions => "Direções e níveis",
        GlossaryCategory.Concepts => "Conceitos",
        GlossaryCategory.Training => "Modalidades de treino",
        GlossaryCategory.HandWeapons => "Armas naturais: mão e braço",
        GlossaryCategory.FootWeapons => "Armas naturais: perna e pé",
        GlossaryCategory.Competition => "Competição",
        GlossaryCategory.VitalPoints => "Kyūsho (pontos vitais)",
        _ => category.ToString(),
    };

    public static string CategoryKanji(GlossaryCategory category) => category switch
    {
        GlossaryCategory.Dojo => "礼",
        GlossaryCategory.Commands => "号令",
        GlossaryCategory.Counting => "数",
        GlossaryCategory.Directions => "方向",
        GlossaryCategory.Concepts => "理",
        GlossaryCategory.Training => "稽古",
        GlossaryCategory.HandWeapons => "手",
        GlossaryCategory.FootWeapons => "足",
        GlossaryCategory.Competition => "試合",
        GlossaryCategory.VitalPoints => "急所",
        _ => string.Empty,
    };

    public static string Kind(SearchKind kind) => kind switch
    {
        SearchKind.Kata => "Kata",
        SearchKind.Technique => "Técnica",
        SearchKind.Glossary => "Glossário",
        SearchKind.Master => "Mestre",
        SearchKind.Kihon => "Kihon",
        SearchKind.History => "História",
        SearchKind.Philosophy => "Filosofia",
        SearchKind.Competition => "Regras de competição",
        _ => kind.ToString(),
    };

    public static string KindKanji(SearchKind kind) => kind switch
    {
        SearchKind.Kata => "型",
        SearchKind.Technique => "技",
        SearchKind.Glossary => "語",
        SearchKind.Master => "師",
        SearchKind.Kihon => "基",
        SearchKind.History => "史",
        SearchKind.Philosophy => "心",
        SearchKind.Competition => "試合",
        _ => string.Empty,
    };

    public static string Content(ContentType type) => type switch
    {
        ContentType.Kata => "Kata",
        ContentType.Technique => "Técnica",
        ContentType.Kihon => "Kihon",
        ContentType.Master => "Mestre",
        ContentType.History => "História",
        ContentType.Precept => "Preceito",
        ContentType.Grading => "Graduação",
        ContentType.Glossary => "Glossário",
        ContentType.Style => "Estilo",
        ContentType.Competition => "Regra de competição",
        ContentType.Kumite => "Kumite",
        _ => type.ToString(),
    };

    /// <summary>Endereço do editor do conteúdo, a partir do endereço público; nulo se o tipo ainda não tem editor.</summary>
    public static string? EditorUrl(ContentType type, string publicUrl)
    {
        var slug = publicUrl.TrimEnd('/').Split('/')[^1];
        var anchor = publicUrl.Contains('#', StringComparison.Ordinal) ? publicUrl[(publicUrl.IndexOf('#', StringComparison.Ordinal) + 1)..] : slug;
        return type switch
        {
            ContentType.Glossary => $"/admin/editar/termo/{anchor}",
            ContentType.Competition => $"/admin/editar/regra/{anchor}",
            ContentType.Kumite => $"/admin/editar/kumite/{anchor}",
            ContentType.Kata => $"/admin/editar/kata/{slug}",
            ContentType.Technique => $"/admin/editar/tecnica/{slug}",
            ContentType.Master => $"/admin/editar/mestre/{slug}",
            ContentType.Style => $"/admin/editar/estilo/{slug}",
            _ => null,
        };
    }

    public static string Action(EditorialAction action) => action switch
    {
        EditorialAction.Submitted => "enviou para revisão",
        EditorialAction.Approved => "aprovou",
        EditorialAction.ChangesRequested => "devolveu para correção",
        EditorialAction.Edited => "editou",
        _ => action.ToString(),
    };

    public static string Status(ReviewStatus status) => status switch
    {
        ReviewStatus.Draft => "Rascunho",
        ReviewStatus.PendingReview => "Aguardando revisão",
        ReviewStatus.Reviewed => "Revisado",
        _ => status.ToString(),
    };

    /// <summary>Data e hora no fuso de Brasília, para o histórico editorial.</summary>
    public static string When(DateTimeOffset at)
    {
        var zone = TimeZoneInfo.TryFindSystemTimeZoneById("America/Sao_Paulo", out var tz) ? tz : TimeZoneInfo.Local;
        return TimeZoneInfo.ConvertTime(at, zone).ToString("dd/MM/yyyy 'às' HH:mm", System.Globalization.CultureInfo.GetCultureInfo("pt-BR"));
    }

    public static string Deck(StudyDeck deck) => deck switch
    {
        StudyDeck.Glossary => "Glossário",
        StudyDeck.Techniques => "Técnicas",
        StudyDeck.Katas => "Katas",
        StudyDeck.Counting => "Contagem",
        StudyDeck.BodyWeapons => "Armas naturais",
        StudyDeck.Competition => "Competição",
        StudyDeck.VitalPoints => "Kyūsho",
        _ => deck.ToString(),
    };

    public static string DeckKanji(StudyDeck deck) => deck switch
    {
        StudyDeck.Glossary => "語",
        StudyDeck.Techniques => "技",
        StudyDeck.Katas => "型",
        StudyDeck.Counting => "数",
        StudyDeck.BodyWeapons => "拳",
        StudyDeck.Competition => "試合",
        StudyDeck.VitalPoints => "急",
        _ => string.Empty,
    };

    public static string Focus(TrainingFocus focus) => focus switch
    {
        TrainingFocus.Kihon => "Kihon",
        TrainingFocus.Kata => "Kata",
        TrainingFocus.Kumite => "Kumite",
        TrainingFocus.Physical => "Preparo físico",
        TrainingFocus.Other => "Outro",
        _ => focus.ToString(),
    };

    /// <summary>Hoje no fuso de Brasília (o diário e os flashcards contam dias, não horas).</summary>
    public static DateOnly Today()
    {
        var zone = TimeZoneInfo.TryFindSystemTimeZoneById("America/Sao_Paulo", out var tz) ? tz : TimeZoneInfo.Local;
        return DateOnly.FromDateTime(TimeZoneInfo.ConvertTime(DateTimeOffset.UtcNow, zone).DateTime);
    }
}
