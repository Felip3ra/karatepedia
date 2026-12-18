using System.Globalization;
using System.Text;
using System.Text.RegularExpressions;
using Karatepedia.Application.Abstractions;
using Karatepedia.Application.Common;
using Karatepedia.Application.Features.Techniques;
using Karatepedia.Domain.Common;
using Karatepedia.Domain.Glossary;
using Mediator;

namespace Karatepedia.Application.Features.Glossary;

/// <summary>Arma natural do corpo e as técnicas do catálogo que golpeiam ou defendem com ela.</summary>
public sealed record BodyWeaponDto(GlossaryTermDto Term, IReadOnlyList<TechniqueSummaryDto> Techniques);

public sealed record BodyWeaponsDto(IReadOnlyList<BodyWeaponDto> Weapons, IReadOnlyList<CitationDto> Citations);

public sealed record ListBodyWeaponsQuery : IQuery<Result<BodyWeaponsDto>>, ICacheableQuery
{
    public string CacheKey => "glossary:body-weapons";
}

internal sealed class ListBodyWeaponsHandler(IGlossaryReadRepository glossary, ITechniqueReadRepository techniques)
    : IQueryHandler<ListBodyWeaponsQuery, Result<BodyWeaponsDto>>
{
    public async ValueTask<Result<BodyWeaponsDto>> Handle(ListBodyWeaponsQuery query, CancellationToken cancellationToken)
    {
        var weapons = await glossary.ListAsync(GlossaryCategories.BodyWeapons, cancellationToken);
        var catalog = await techniques.ListAsync(null, cancellationToken);

        return Result.Success(new BodyWeaponsDto(
            weapons.Terms
                .Select(w => new BodyWeaponDto(w, catalog.Where(t => UsedBy(t, w)).ToList()))
                .ToList(),
            weapons.Citations));
    }

    private static bool UsedBy(TechniqueSummaryDto technique, GlossaryTermDto weapon) =>
        BodyWeaponMatcher.Uses(technique.ContactSurface, weapon.Term) || BodyWeaponMatcher.Uses(technique.Name.Romaji, weapon.Term);
}

/// <summary>
/// Liga a superfície de contato escrita na técnica (texto livre, ex.: "Koshi ou haisoku (peito do pé)"), ou o próprio
/// nome da técnica (ex.: "Nukite"), às armas naturais, pelo nome em romaji (cada nome de "Empi / Hiji") ou pela tradução, sem diferenciar acentos.
/// </summary>
public static partial class BodyWeaponMatcher
{
    public static bool Uses(string? contactSurface, JapaneseTermDto weapon)
    {
        ArgumentNullException.ThrowIfNull(weapon);
        if (string.IsNullOrWhiteSpace(contactSurface))
        {
            return false;
        }

        var surface = Fold(contactSurface);
        return Names(weapon).Any(name => Regex.IsMatch(surface, $@"(?<![\p{{L}}-]){Regex.Escape(name)}s?(?![\p{{L}}-])"));
    }

    private static IEnumerable<string> Names(JapaneseTermDto weapon) =>
        weapon.Romaji.Split('/', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
            .Append(weapon.Translation)
            .Where(n => !string.IsNullOrWhiteSpace(n))
            .Select(Fold);

    /// <summary>Minúsculas e sem acentos: "Shutō" e "shuto", "Antebraço" e "antebraco" se encontram.</summary>
    private static string Fold(string text)
    {
        var builder = new StringBuilder(text.Length);
        foreach (var c in text.Normalize(NormalizationForm.FormD))
        {
            if (CharUnicodeInfo.GetUnicodeCategory(c) != UnicodeCategory.NonSpacingMark)
            {
                builder.Append(char.ToLowerInvariant(c));
            }
        }

        return builder.ToString().Normalize(NormalizationForm.FormC);
    }
}
