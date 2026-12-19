using Karatepedia.Domain.Common;

namespace Karatepedia.Domain.Competition;

/// <summary>O regulamento de onde a regra vem.</summary>
public enum RuleBook
{
    /// <summary>World Karate Federation: o karatê esportivo olímpico e das federações nacionais.</summary>
    Wkf = 1,

    /// <summary>Japan Karate Association: competição tradicional de Shotokan (shobu ippon).</summary>
    Jka,
}

public enum RuleTopic
{
    /// <summary>Área, tempo, categorias e arbitragem.</summary>
    General = 1,

    Kumite,

    Kata,

    /// <summary>Faltas e penalidades.</summary>
    Penalties,
}

/// <summary>
/// Um tópico das regras de competição, resumido com palavras próprias a partir do regulamento oficial.
/// </summary>
public sealed class CompetitionRule : CitedContent
{
    private readonly List<string> _points = [];

    private CompetitionRule()
    {
        Slug = null!;
        Title = null!;
        Summary = string.Empty;
    }

    public CompetitionRule(
        Guid id,
        Slug slug,
        RuleBook book,
        RuleTopic topic,
        int order,
        string title,
        string summary,
        IEnumerable<string> points,
        string? note = null)
    {
        ArgumentNullException.ThrowIfNull(slug);
        ArgumentException.ThrowIfNullOrWhiteSpace(title);
        ArgumentException.ThrowIfNullOrWhiteSpace(summary);

        Id = id;
        Slug = slug;
        Book = book;
        Topic = topic;
        Order = order;
        Title = title;
        Summary = summary;
        Note = note;
        _points.AddRange((points ?? []).Where(p => !string.IsNullOrWhiteSpace(p)));
    }

    public Slug Slug { get; private set; }

    public RuleBook Book { get; private set; }

    public RuleTopic Topic { get; private set; }

    /// <summary>Ordem de leitura dentro do regulamento.</summary>
    public int Order { get; private set; }

    public string Title { get; private set; }

    public string Summary { get; private set; }

    /// <summary>Os pontos principais, um por item.</summary>
    public IReadOnlyList<string> Points => _points.AsReadOnly();

    /// <summary>Aviso de divergência entre fontes ou de mudança recente na regra ("Conferir").</summary>
    public string? Note { get; private set; }

    /// <summary>Corrige o texto. Apagar o aviso é como a revisão marca que a dúvida foi resolvida.</summary>
    public Result Edit(string title, string summary, IEnumerable<string> points, string? note)
    {
        if (string.IsNullOrWhiteSpace(title))
        {
            return Result.Failure(Error.Validation("CompetitionRule.MissingTitle", "Escreva o título da regra."));
        }

        if (string.IsNullOrWhiteSpace(summary))
        {
            return Result.Failure(Error.Validation("CompetitionRule.MissingSummary", "Escreva o resumo da regra."));
        }

        Title = title.Trim();
        Summary = summary.Trim();
        Note = string.IsNullOrWhiteSpace(note) ? null : note.Trim();
        _points.Clear();
        _points.AddRange((points ?? []).Where(p => !string.IsNullOrWhiteSpace(p)).Select(p => p.Trim()));
        return Result.Success();
    }
}

/// <summary>Uma linha do quadro comparativo WKF × JKA.</summary>
public sealed class RuleComparison : CitedContent
{
    private RuleComparison()
    {
        Aspect = null!;
        Wkf = null!;
        Jka = null!;
    }

    public RuleComparison(Guid id, int order, string aspect, string wkf, string jka)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(aspect);
        ArgumentException.ThrowIfNullOrWhiteSpace(wkf);
        ArgumentException.ThrowIfNullOrWhiteSpace(jka);

        Id = id;
        Order = order;
        Aspect = aspect;
        Wkf = wkf;
        Jka = jka;
    }

    public int Order { get; private set; }

    public string Aspect { get; private set; }

    public string Wkf { get; private set; }

    public string Jka { get; private set; }
}
