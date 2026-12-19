using Karatepedia.Domain.Common;

namespace Karatepedia.Domain.Kumite;

/// <summary>Uma forma de kumite (do gohon ao jiyū kumite), resumida com palavras próprias.</summary>
public sealed class KumiteForm : CitedContent
{
    private readonly List<string> _points = [];

    private KumiteForm()
    {
        Slug = null!;
        Name = null!;
        Summary = string.Empty;
    }

    public KumiteForm(Guid id, Slug slug, JapaneseTerm name, int order, string summary, IEnumerable<string> points, string? note = null)
    {
        ArgumentNullException.ThrowIfNull(slug);
        ArgumentNullException.ThrowIfNull(name);
        ArgumentException.ThrowIfNullOrWhiteSpace(summary);

        Id = id;
        Slug = slug;
        Name = name;
        Order = order;
        Summary = summary;
        Note = note;
        _points.AddRange((points ?? []).Where(p => !string.IsNullOrWhiteSpace(p)));
    }

    public Slug Slug { get; private set; }

    public JapaneseTerm Name { get; private set; }

    /// <summary>Ordem da progressão, do mais combinado ao mais livre.</summary>
    public int Order { get; private set; }

    public string Summary { get; private set; }

    public IReadOnlyList<string> Points => _points.AsReadOnly();

    /// <summary>Aviso "Conferir": prática comum que o material oficial não confirma, ou texto ambíguo.</summary>
    public string? Note { get; private set; }

    public Result Edit(JapaneseTerm name, string summary, IEnumerable<string> points, string? note)
    {
        ArgumentNullException.ThrowIfNull(name);
        if (string.IsNullOrWhiteSpace(summary))
        {
            return Result.Failure(Error.Validation("KumiteForm.MissingSummary", "Escreva o resumo da forma de kumite."));
        }

        Name = name;
        Summary = summary.Trim();
        Note = string.IsNullOrWhiteSpace(note) ? null : note.Trim();
        _points.Clear();
        _points.AddRange((points ?? []).Where(p => !string.IsNullOrWhiteSpace(p)).Select(p => p.Trim()));
        return Result.Success();
    }
}

/// <summary>O kumite exigido num nível do exame de graduação da JKA.</summary>
public sealed class KumiteRequirement : CitedContent
{
    private readonly List<string> _attacks = [];

    private KumiteRequirement()
    {
        Level = null!;
        FormSlug = null!;
    }

    public KumiteRequirement(Guid id, int order, string level, string formSlug, IEnumerable<string> attacks, string? note = null)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(level);
        ArgumentException.ThrowIfNullOrWhiteSpace(formSlug);

        Id = id;
        Order = order;
        Level = level;
        FormSlug = formSlug;
        Note = note;
        _attacks.AddRange((attacks ?? []).Where(a => !string.IsNullOrWhiteSpace(a)));
    }

    public int Order { get; private set; }

    /// <summary>Ex.: "8º e 7º kyū", "1º dan".</summary>
    public string Level { get; private set; }

    public string FormSlug { get; private set; }

    public IReadOnlyList<string> Attacks => _attacks.AsReadOnly();

    public string? Note { get; private set; }
}
