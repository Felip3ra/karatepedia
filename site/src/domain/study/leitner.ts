import type { StudyCard } from "./study-card";

/** Progresso de uma carta: caixa de Leitner (1 a 5) e o dia (AAAA-MM-DD) em que volta a aparecer. */
export interface CardProgress {
  readonly box: number;
  readonly due: string;
}

export type ProgressMap = Readonly<Record<string, CardProgress>>;

export const MAX_BOX = 5;

/** Dias até a revisão, por caixa (caixa 1 = hoje). */
const INTERVALS = [0, 0, 1, 3, 7, 14];

/** Repetição espaçada: acertou, a carta sobe de caixa e demora mais a voltar; errou, volta à caixa 1 e reaparece hoje. */
export function answer(current: CardProgress | undefined, correct: boolean, today: string): CardProgress {
  const box = correct ? Math.min((current?.box ?? 1) + 1, MAX_BOX) : 1;
  return { box, due: addDays(today, INTERVALS[box]) };
}

/** Cartas para estudar hoje: novas e vencidas, as de caixa mais baixa primeiro. */
export function dueCards(cards: readonly StudyCard[], progress: ProgressMap, today: string, limit: number): StudyCard[] {
  return cards
    .map((card, index) => ({ card, index, p: progress[card.id] }))
    .filter((x) => !x.p || x.p.due <= today)
    .sort((a, b) => (a.p?.box ?? 0) - (b.p?.box ?? 0) || (a.p?.due ?? "").localeCompare(b.p?.due ?? "") || a.index - b.index)
    .slice(0, limit)
    .map((x) => x.card);
}

/** Quantas cartas estão em cada caixa (índice 0 = nunca estudada). */
export function boxCounts(cards: readonly StudyCard[], progress: ProgressMap): number[] {
  const counts = Array.from({ length: MAX_BOX + 1 }, () => 0);
  for (const c of cards) counts[progress[c.id]?.box ?? 0]++;
  return counts;
}

/** Data local no formato AAAA-MM-DD, que se compara como texto. */
export function isoDate(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function addDays(day: string, days: number): string {
  const [y, m, d] = day.split("-").map(Number);
  return isoDate(new Date(y, m - 1, d + days));
}
