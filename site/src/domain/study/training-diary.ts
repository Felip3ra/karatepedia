import { addDays } from "./leitner";

export const TRAINING_FOCUSES = ["kihon", "kata", "kumite", "physical", "other"] as const;
export type TrainingFocus = (typeof TRAINING_FOCUSES)[number];

/** Um treino do diário. O diário fica salvo só no navegador de quem treina. */
export interface TrainingEntry {
  readonly id: string;
  /** AAAA-MM-DD */
  readonly date: string;
  readonly minutes: number;
  readonly focus: readonly TrainingFocus[];
  /** Slugs das katas treinadas. */
  readonly katas: readonly string[];
  /** 1 (leve) a 5 (muito forte). */
  readonly intensity: number;
  readonly notes: string | null;
}

export interface KataPractice {
  readonly slug: string;
  readonly times: number;
  readonly lastPracticed: string;
}

export interface TrainingStats {
  readonly sessionsLast30Days: number;
  readonly minutesLast30Days: number;
  readonly totalSessions: number;
  readonly currentWeekStreak: number;
  readonly kataPractice: readonly KataPractice[];
  readonly focusCounts: Readonly<Partial<Record<TrainingFocus, number>>>;
}

export function trainingStats(entries: readonly TrainingEntry[], today: string): TrainingStats {
  const since = addDays(today, -30);
  const last30 = entries.filter((e) => e.date > since && e.date <= today);

  const katas = new Map<string, KataPractice>();
  for (const e of entries) {
    for (const slug of new Set(e.katas)) {
      const prev = katas.get(slug);
      katas.set(slug, {
        slug,
        times: (prev?.times ?? 0) + 1,
        lastPracticed: prev && prev.lastPracticed > e.date ? prev.lastPracticed : e.date,
      });
    }
  }

  const focusCounts: Partial<Record<TrainingFocus, number>> = {};
  for (const e of entries) for (const f of new Set(e.focus)) focusCounts[f] = (focusCounts[f] ?? 0) + 1;

  return {
    sessionsLast30Days: last30.length,
    minutesLast30Days: last30.reduce((sum, e) => sum + e.minutes, 0),
    totalSessions: entries.length,
    currentWeekStreak: weekStreak(entries, today),
    kataPractice: [...katas.values()].sort((a, b) => b.times - a.times || a.slug.localeCompare(b.slug)),
    focusCounts,
  };
}

/** Semanas seguidas (até a atual) com pelo menos um treino. A semana atual ainda sem treino não quebra a sequência. */
export function weekStreak(entries: readonly TrainingEntry[], today: string): number {
  const weeks = new Set(entries.filter((e) => e.date <= today).map((e) => weekStart(e.date)));
  let week = weekStart(today);
  if (!weeks.has(week)) week = addDays(week, -7);
  let streak = 0;
  while (weeks.has(week)) {
    streak++;
    week = addDays(week, -7);
  }
  return streak;
}

/** Vezes que cada kata foi treinada, para a roleta ponderada. */
export function practiceCounts(entries: readonly TrainingEntry[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const e of entries) for (const slug of new Set(e.katas)) counts[slug] = (counts[slug] ?? 0) + 1;
  return counts;
}

/** Segunda-feira da semana do dia. */
function weekStart(day: string): string {
  const [y, m, d] = day.split("-").map(Number);
  const weekday = (new Date(y, m - 1, d).getDay() + 6) % 7;
  return addDays(day, -weekday);
}
