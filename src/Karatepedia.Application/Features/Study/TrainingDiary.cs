namespace Karatepedia.Application.Features.Study;

public enum TrainingFocus
{
    Kihon = 1,
    Kata,
    Kumite,
    Physical,
    Other,
}

/// <summary>Um treino do diário. O diário fica salvo só no navegador de quem treina.</summary>
public sealed record TrainingEntry(
    string Id,
    DateOnly Date,
    int Minutes,
    IReadOnlyList<TrainingFocus> Focus,
    IReadOnlyList<string> Katas,
    int Intensity,
    string? Notes);

public sealed record KataPractice(string Slug, int Times, DateOnly LastPracticed);

public sealed record TrainingStats(
    int SessionsLast30Days,
    int MinutesLast30Days,
    int TotalSessions,
    int CurrentWeekStreak,
    IReadOnlyList<KataPractice> KataPractice,
    IReadOnlyDictionary<TrainingFocus, int> FocusCounts);

public static class TrainingDiary
{
    public static TrainingStats Stats(IReadOnlyList<TrainingEntry> entries, DateOnly today)
    {
        var last30 = entries.Where(e => e.Date > today.AddDays(-30) && e.Date <= today).ToList();

        var katas = entries
            .SelectMany(e => e.Katas.Distinct(StringComparer.OrdinalIgnoreCase).Select(k => (Slug: k, e.Date)))
            .GroupBy(x => x.Slug, StringComparer.OrdinalIgnoreCase)
            .Select(g => new KataPractice(g.Key, g.Count(), g.Max(x => x.Date)))
            .OrderByDescending(k => k.Times)
            .ThenBy(k => k.Slug, StringComparer.Ordinal)
            .ToList();

        var focus = entries.SelectMany(e => e.Focus.Distinct())
            .GroupBy(f => f)
            .ToDictionary(g => g.Key, g => g.Count());

        return new TrainingStats(last30.Count, last30.Sum(e => e.Minutes), entries.Count, WeekStreak(entries, today), katas, focus);
    }

    /// <summary>Semanas seguidas (até a atual) com pelo menos um treino. A semana atual ainda sem treino não quebra a sequência.</summary>
    public static int WeekStreak(IReadOnlyList<TrainingEntry> entries, DateOnly today)
    {
        var weeks = entries.Where(e => e.Date <= today).Select(e => WeekStart(e.Date)).ToHashSet();
        var week = WeekStart(today);
        if (!weeks.Contains(week))
        {
            week = week.AddDays(-7);
        }

        var streak = 0;
        while (weeks.Contains(week))
        {
            streak++;
            week = week.AddDays(-7);
        }

        return streak;
    }

    /// <summary>Vezes que cada kata foi treinada, para a roleta ponderada.</summary>
    public static IReadOnlyDictionary<string, int> PracticeCounts(IReadOnlyList<TrainingEntry> entries) =>
        entries.SelectMany(e => e.Katas.Distinct(StringComparer.OrdinalIgnoreCase))
            .GroupBy(k => k, StringComparer.OrdinalIgnoreCase)
            .ToDictionary(g => g.Key, g => g.Count(), StringComparer.OrdinalIgnoreCase);

    private static DateOnly WeekStart(DateOnly date) => date.AddDays(-(((int)date.DayOfWeek + 6) % 7));
}
