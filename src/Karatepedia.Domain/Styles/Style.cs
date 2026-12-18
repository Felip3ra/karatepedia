using Karatepedia.Domain.Common;

namespace Karatepedia.Domain.Styles;

/// <summary>Raiz de Okinawa de onde o estilo descende.</summary>
public enum StyleLineage
{
    /// <summary>Shuri-te (e Tomari-te): movimentos rápidos e lineares.</summary>
    ShuriTe = 1,

    /// <summary>Naha-te: respiração, curta distância e influência do sul da China.</summary>
    NahaTe = 2,

    /// <summary>Une as duas raízes.</summary>
    Both = 3,

    /// <summary>Influência direta do kenpō chinês, fora das duas linhas clássicas.</summary>
    Chinese = 4,
}

/// <summary>Estilo (ryūha) de karatê, ex.: Shotokan.</summary>
public sealed class Style : CitedContent
{
    private readonly List<string> _traits = [];

    private Style()
    {
        Slug = null!;
        Name = null!;
        Founder = string.Empty;
        Description = string.Empty;
    }

    public Style(Guid id, Slug slug, JapaneseTerm name, string founder, string description)
    {
        ArgumentNullException.ThrowIfNull(slug);
        ArgumentNullException.ThrowIfNull(name);

        Id = id;
        Slug = slug;
        Name = name;
        Founder = founder;
        Description = description;
    }

    public Slug Slug { get; private set; }

    public JapaneseTerm Name { get; private set; }

    public string Founder { get; private set; }

    public string Description { get; private set; }

    /// <summary>Posição na lista de estilos.</summary>
    public int Order { get; private set; }

    public StyleLineage? Lineage { get; private set; }

    /// <summary>Quando e onde o estilo surgiu ou recebeu o nome (ex.: "Okinawa, 1930").</summary>
    public string? Origin { get; private set; }

    /// <summary>Slug do fundador na página de mestres, quando houver verbete.</summary>
    public string? FounderSlug { get; private set; }

    /// <summary>Observação sobre a lista de katas (ex.: variações entre linhagens).</summary>
    public string? KataNote { get; private set; }

    public IReadOnlyList<string> Traits => _traits.AsReadOnly();

    public Result Edit(
        JapaneseTerm name,
        string founder,
        string description,
        int order,
        StyleLineage? lineage,
        string? origin,
        string? founderSlug,
        string? kataNote,
        IEnumerable<string> traits)
    {
        ArgumentNullException.ThrowIfNull(name);
        if (string.IsNullOrWhiteSpace(founder) || string.IsNullOrWhiteSpace(description))
        {
            return Result.Failure(Error.Validation("Style.MissingText", "Preencha o fundador e a descrição do estilo."));
        }

        Name = name;
        Founder = founder.Trim();
        Description = description.Trim();
        Order = order;
        Lineage = lineage;
        Origin = string.IsNullOrWhiteSpace(origin) ? null : origin.Trim();
        FounderSlug = string.IsNullOrWhiteSpace(founderSlug) ? null : founderSlug.Trim();
        KataNote = string.IsNullOrWhiteSpace(kataNote) ? null : kataNote.Trim();
        _traits.Clear();
        _traits.AddRange((traits ?? []).Where(t => !string.IsNullOrWhiteSpace(t)).Select(t => t.Trim()));
        return Result.Success();
    }

    public Style Describe(int order, StyleLineage lineage, string origin, string? founderSlug, string? kataNote, params string[] traits)
    {
        Order = order;
        Lineage = lineage;
        Origin = origin;
        FounderSlug = founderSlug;
        KataNote = kataNote;
        _traits.Clear();
        _traits.AddRange(traits.Where(t => !string.IsNullOrWhiteSpace(t)));
        return this;
    }
}
