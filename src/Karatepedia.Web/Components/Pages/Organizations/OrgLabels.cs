using Karatepedia.Domain.Organizations;

namespace Karatepedia.Web.Components.Pages.Organizations;

internal static class OrgLabels
{
    public static string Role(OrganizationRole role) => role switch
    {
        OrganizationRole.Responsible => "Responsável",
        _ => "Aluno",
    };

    public static string Section(ExamSection section) => section switch
    {
        ExamSection.Kihon => "Kihon",
        ExamSection.Kata => "Kata",
        ExamSection.Kumite => "Kumite",
        _ => "Teoria",
    };

    public static string Score(ExamScore score) => score switch
    {
        ExamScore.Insufficient => "Insuficiente",
        ExamScore.Fair => "Regular",
        ExamScore.Good => "Bom",
        _ => "Ótimo",
    };

    public static string ScoreClass(ExamScore score) => score switch
    {
        ExamScore.Insufficient => "text-shu-600 dark:text-shu-300",
        ExamScore.Fair => "text-amber-700 dark:text-amber-300",
        ExamScore.Good => "text-emerald-700 dark:text-emerald-300",
        _ => "text-sky-700 dark:text-sky-300",
    };

    public static string Date(DateOnly date) => date.ToString("dd/MM/yyyy", System.Globalization.CultureInfo.InvariantCulture);

    public static string Lines(IEnumerable<string> items) => string.Join('\n', items);

    public static string[] Split(string? text) =>
        (text ?? string.Empty).Split('\n', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
}
