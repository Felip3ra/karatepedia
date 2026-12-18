using Karatepedia.Domain.Common;

namespace Karatepedia.Domain.Techniques;

public enum TechniqueCategory
{
    /// <summary>Bases / posturas.</summary>
    Dachi,

    /// <summary>Socos.</summary>
    Tsuki,

    /// <summary>Golpes de mão e braço.</summary>
    Uchi,

    /// <summary>Chutes.</summary>
    Geri,

    /// <summary>Defesas.</summary>
    Uke,

    /// <summary>Posturas e guardas de transição.</summary>
    Kamae,
}

/// <summary>Técnica do catálogo central, reaproveitada por katas e kihon.</summary>
public sealed class Technique : CitedContent
{
    private readonly List<string> _executionSteps = [];
    private readonly List<string> _commonErrors = [];

    private Technique()
    {
        Slug = null!;
        Name = null!;
        Summary = string.Empty;
    }

    public Technique(
        Guid id,
        Slug slug,
        JapaneseTerm name,
        TechniqueCategory category,
        string summary,
        IEnumerable<string> executionSteps,
        IEnumerable<string> commonErrors,
        string? contactSurface = null,
        string? styleNote = null)
    {
        ArgumentNullException.ThrowIfNull(slug);
        ArgumentNullException.ThrowIfNull(name);
        ArgumentException.ThrowIfNullOrWhiteSpace(summary);

        Id = id;
        Slug = slug;
        Name = name;
        Category = category;
        Summary = summary;
        ContactSurface = contactSurface;
        StyleNote = styleNote;
        _executionSteps.AddRange(executionSteps ?? []);
        _commonErrors.AddRange(commonErrors ?? []);
    }

    public Slug Slug { get; private set; }

    public JapaneseTerm Name { get; private set; }

    public TechniqueCategory Category { get; private set; }

    public string Summary { get; private set; }

    /// <summary>Superfície de contato (seiken, shuto, haisoku...).</summary>
    public string? ContactSurface { get; private set; }

    /// <summary>Observação sobre variações entre escolas/estilos.</summary>
    public string? StyleNote { get; private set; }

    public IReadOnlyList<string> ExecutionSteps => _executionSteps.AsReadOnly();

    public IReadOnlyList<string> CommonErrors => _commonErrors.AsReadOnly();
}
