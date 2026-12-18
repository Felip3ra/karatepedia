namespace Karatepedia.Web.Components.Layout;

public sealed record NavItem(string Href, string Label);

public static class NavItems
{
    public static readonly IReadOnlyList<NavItem> All =
    [
        new("katas", "Katas"),
        new("tecnicas", "Técnicas"),
        new("kihon", "Kihon"),
        new("mestres", "Mestres"),
        new("historia", "História"),
        new("filosofia", "Filosofia"),
        new("graduacao", "Graduação"),
        new("roleta", "Roleta"),
        new("fontes", "Fontes"),
    ];
}
