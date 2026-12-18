using Karatepedia.Domain.Common;

namespace Karatepedia.Domain.Styles;

/// <summary>Estilo (ryuha) de karatê, ex.: Shotokan.</summary>
public sealed class Style : CitedContent
{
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
}
