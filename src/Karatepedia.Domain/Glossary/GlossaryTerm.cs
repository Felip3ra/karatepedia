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

    /// <summary>Armas naturais: superfícies de mão e braço usadas para golpear e defender.</summary>
    HandWeapons,

    /// <summary>Armas naturais: superfícies de perna e pé.</summary>
    FootWeapons,

    /// <summary>Vocabulário de competição: pontos, decisões, faltas e arbitragem.</summary>
    Competition,

    /// <summary>Kyūsho: os pontos vitais do corpo humano.</summary>
    VitalPoints,
}

public static class GlossaryCategories
{
    /// <summary>As categorias das armas naturais do corpo, que têm página própria.</summary>
    public static IReadOnlySet<GlossaryCategory> BodyWeapons { get; } =
        new HashSet<GlossaryCategory> { GlossaryCategory.HandWeapons, GlossaryCategory.FootWeapons };

    public static bool IsBodyWeapon(this GlossaryCategory category) => BodyWeapons.Contains(category);

    /// <summary>A página própria da categoria, quando ela tem uma (armas naturais, kyūsho); nulo fica no glossário.</summary>
    public static string? OwnPage(this GlossaryCategory category) => category switch
    {
        GlossaryCategory.HandWeapons or GlossaryCategory.FootWeapons => "/armas-naturais",
        GlossaryCategory.VitalPoints => "/kyusho",
        _ => null,
    };

    /// <summary>Onde o termo é explicado: na página própria da categoria ou no glossário.</summary>
    public static string PublicUrl(this GlossaryCategory category, string slug) => $"{category.OwnPage() ?? "/glossario"}#{slug}";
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

    /// <summary>Corrige o termo e a definição. A categoria e a ordem não mudam pelo editor.</summary>
    public Result Edit(JapaneseTerm term, string definition, string? seeAlso)
    {
        ArgumentNullException.ThrowIfNull(term);
        if (string.IsNullOrWhiteSpace(definition))
        {
            return Result.Failure(Error.Validation("Glossary.MissingDefinition", "Escreva a definição do termo."));
        }

        if (!string.IsNullOrWhiteSpace(seeAlso) && !seeAlso.Trim().StartsWith('/'))
        {
            return Result.Failure(Error.Validation("Glossary.ExternalLink", "O \"ver mais\" precisa ser um endereço do próprio site, começando com /."));
        }

        Term = term;
        Definition = definition.Trim();
        SeeAlso = string.IsNullOrWhiteSpace(seeAlso) ? null : seeAlso.Trim();
        return Result.Success();
    }
}
