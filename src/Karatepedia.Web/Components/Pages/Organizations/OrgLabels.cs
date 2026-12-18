using Karatepedia.Domain.Organizations;

namespace Karatepedia.Web.Components.Pages.Organizations;

internal static class OrgLabels
{
    public static string Role(OrganizationRole role) => role switch
    {
        OrganizationRole.Responsible => "Responsável",
        _ => "Aluno",
    };

    public static string Lines(IEnumerable<string> items) => string.Join('\n', items);

    public static string[] Split(string? text) =>
        (text ?? string.Empty).Split('\n', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
}
