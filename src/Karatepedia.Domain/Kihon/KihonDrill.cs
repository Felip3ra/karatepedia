using Karatepedia.Domain.Common;

namespace Karatepedia.Domain.Kihon;

public enum KihonMovement
{
    Stationary,
    Advancing,
    Retreating,
}

/// <summary>Um passo de uma sequência de kihon.</summary>
public sealed class KihonStep
{
    private KihonStep()
    {
    }

    public KihonStep(int order, Guid techniqueId, Guid stanceId, KihonMovement movement, int repetitions, string? notes = null)
    {
        ArgumentOutOfRangeException.ThrowIfLessThan(order, 1);
        ArgumentOutOfRangeException.ThrowIfLessThan(repetitions, 1);

        Order = order;
        TechniqueId = techniqueId;
        StanceId = stanceId;
        Movement = movement;
        Repetitions = repetitions;
        Notes = notes;
    }

    public int Order { get; private set; }

    public Guid TechniqueId { get; private set; }

    public Guid StanceId { get; private set; }

    public KihonMovement Movement { get; private set; }

    public int Repetitions { get; private set; }

    public string? Notes { get; private set; }
}

/// <summary>Sequência de treino de fundamentos (kihon).</summary>
public sealed class KihonDrill : CitedContent
{
    private readonly List<KihonStep> _steps = [];

    private KihonDrill()
    {
        Slug = null!;
        Title = string.Empty;
        Description = string.Empty;
        Level = string.Empty;
    }

    public KihonDrill(Guid id, Slug slug, string title, string description, string level, int order)
    {
        ArgumentNullException.ThrowIfNull(slug);
        ArgumentException.ThrowIfNullOrWhiteSpace(title);

        Id = id;
        Slug = slug;
        Title = title;
        Description = description;
        Level = level;
        Order = order;
    }

    public Slug Slug { get; private set; }

    public string Title { get; private set; }

    public string Description { get; private set; }

    public string Level { get; private set; }

    public int Order { get; private set; }

    public IReadOnlyList<KihonStep> Steps => _steps.AsReadOnly();

    public void AddStep(KihonStep step)
    {
        ArgumentNullException.ThrowIfNull(step);
        _steps.Add(step);
    }
}
