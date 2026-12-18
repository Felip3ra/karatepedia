using Karatepedia.Domain.Common;

namespace Karatepedia.Domain.Glossary;

public enum GlossaryCategory
{
    /// <summary>Dojo, etiqueta e pessoas.</summary>
    Dojo = 1,

    /// <summary>Comandos usados no treino.</summary>
    Commands,

    /// <summary>Contagem em japonês.</summary>
    Counting,

    /// <summary>Direções, lados e níveis.</summary>
    Directions,

    /// <summary>Princípios e conceitos técnicos.</summary>
    Concepts,

    /// <summary>Modalidades de treino.</summary>
    Training,
}

/// <summary>Termo do vocabulário do karatê, com escrita japonesa e definição própria.</summary>
public sealed class GlossaryTerm : CitedContent
{
    private GlossaryTerm()
    {
        Slug = null!;
        Term = null!;
        Definition = string.Empty;
    }

    public GlossaryTerm(Guid id, Slug slug, JapaneseTerm term, GlossaryCategory category, int order, string definition, string? seeAlso = null)
    {
        ArgumentNullException.ThrowIfNull(slug);
        ArgumentNullException.ThrowIfNull(term);
        ArgumentException.ThrowIfNullOrWhiteSpace(definition);

        Id = id;
        Slug = slug;
        Term = term;
        Category = category;
        Order = order;
        Definition = definition;
        SeeAlso = seeAlso;
    }

    public Slug Slug { get; private set; }

    public JapaneseTerm Term { get; private set; }

    public GlossaryCategory Category { get; private set; }

    /// <summary>Ordem de leitura dentro da categoria (ex.: a contagem segue a ordem numérica).</summary>
    public int Order { get; private set; }

    public string Definition { get; private set; }

    /// <summary>Caminho interno relacionado (ex.: "/kihon", "/tecnicas/oi-zuki").</summary>
    public string? SeeAlso { get; private set; }
}
