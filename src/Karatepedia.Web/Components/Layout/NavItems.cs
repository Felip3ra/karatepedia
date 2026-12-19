namespace Karatepedia.Web.Components.Layout;

public sealed record NavItem(string Href, string Label);

public static class NavItems
{
    public static readonly IReadOnlyList<NavItem> All =
    [
        new("estilos", "Estilos"),
        new("katas", "Katas"),
        new("tecnicas", "Técnicas"),
        new("kihon", "Kihon"),
        new("kumite", "Kumite"),
        new("mestres", "Mestres"),
        new("historia", "História"),
        new("filosofia", "Filosofia"),
        new("graduacao", "Graduação"),
        new("treino", "Treino"),
        new("fontes", "Fontes"),
    ];

    /// <summary>O rodapé tem espaço para as páginas que não cabem no cabeçalho.</summary>
    public static readonly IReadOnlyList<NavItem> Footer =
    [
        .. All,
        new("glossario", "Glossário"),
        new("regras", "Regras de competição"),
        new("armas-naturais", "Armas naturais"),
        new("kyusho", "Kyūsho"),
        new("pergunte", "Pergunte ao Karatepedia"),
        new("roleta", "Roleta"),
        new("quiz", "Quiz"),
        new("flashcards", "Flashcards"),
        new("diario", "Diário"),
        new("busca", "Busca"),
    ];
}
