using Karatepedia.Application.Features.Organizations;
using Karatepedia.Domain.Organizations;

namespace Karatepedia.Web.Components.Pages.Organizations;

/// <summary>Linha da ficha de avaliação montada a partir do programa da faixa.</summary>
internal sealed record ExamSheetLine(ExamSection Section, string Item, string? Hint = null);

/// <summary>Monta a ficha de uma faixa: kihon, katas, kumite e teoria, nessa ordem. Usada no formulário e na impressão.</summary>
internal static class ExamSheet
{
    public static IReadOnlyList<ExamSheetLine> For(RankDto? rank, IReadOnlyDictionary<string, string> kataNames) => rank is null ? [] :
    [
        .. rank.Kihon.Select(k => Line(ExamSection.Kihon, k)),
        .. rank.Katas.Select(k => Line(ExamSection.Kata, kataNames.GetValueOrDefault(k, k))),
        .. Kumite(rank.Kumite),
        .. rank.Theory.Select(t => Line(ExamSection.Theory, t)),
    ];

    private static ExamSheetLine Line(ExamSection section, string item, string? hint = null) =>
        new(section, item.Length > 200 ? item[..200] : item, hint);

    /// <summary>O kumite do programa é texto livre: o item leva a primeira frase e o texto inteiro vira dica.</summary>
    private static IEnumerable<ExamSheetLine> Kumite(string? kumite)
    {
        if (string.IsNullOrWhiteSpace(kumite))
        {
            yield break;
        }

        var name = kumite.Split('.', 2)[0].Trim();
        yield return Line(ExamSection.Kumite, name.Length > 0 ? name : "Kumite", kumite);
    }
}
