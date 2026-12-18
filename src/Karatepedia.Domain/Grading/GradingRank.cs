using Karatepedia.Domain.Common;

namespace Karatepedia.Domain.Grading;

/// <summary>Requisitos de exame de uma graduação (kyū ou dan) segundo uma organização.</summary>
public sealed class GradingRank : CitedContent
{
    private readonly List<string> _katas = [];

    private GradingRank()
    {
        Organization = string.Empty;
        Rank = string.Empty;
    }

    public GradingRank(Guid id, string organization, int order, string rank, bool isDan, string? kumite = null, string? notes = null)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(organization);
        ArgumentException.ThrowIfNullOrWhiteSpace(rank);

        Id = id;
        Organization = organization;
        Order = order;
        Rank = rank;
        IsDan = isDan;
        Kumite = kumite;
        Notes = notes;
    }

    public string Organization { get; private set; }

    /// <summary>Posição na progressão (1 = primeira graduação).</summary>
    public int Order { get; private set; }

    /// <summary>Nome da graduação (ex.: "7º kyū", "1º dan").</summary>
    public string Rank { get; private set; }

    public bool IsDan { get; private set; }

    public string? Kumite { get; private set; }

    public string? Notes { get; private set; }

    /// <summary>Katas exigidas: o slug da kata no catálogo ou, se não houver verbete, o nome.</summary>
    public IReadOnlyList<string> Katas => _katas.AsReadOnly();

    public GradingRank RequiresKatas(params string[] katas)
    {
        _katas.AddRange(katas.Where(k => !string.IsNullOrWhiteSpace(k)));
        return this;
    }
}
