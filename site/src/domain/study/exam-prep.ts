import type { GradingRank } from "../training/training";

/**
 * Preparação para o exame de faixa: a lista do que estudar para a graduação escolhida,
 * montada só com o que o site já traz com fonte (katas e kumite do programa) e as técnicas dessas katas.
 */
export const EXAM_ITEM_KINDS = ["kata", "kumite", "technique"] as const;
export type ExamItemKind = (typeof EXAM_ITEM_KINDS)[number];

export interface ExamItem {
  /** Chave estável do item: o progresso vale para qualquer faixa em que o item apareça. */
  readonly key: string;
  readonly kind: ExamItemKind;
  readonly label: string;
  readonly detail: string | null;
  readonly href: string | null;
}

export interface ExamProgress {
  readonly done: number;
  readonly total: number;
  readonly percent: number;
}

/** Texto em minúsculas, sem acento, com hífens: "Oi-zuki jōdan" → "oi-zuki-jodan". */
export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** "7º kyū" → "7-kyu". */
export const rankSlug = (rank: string) => slugify(rank.replace(/º/g, ""));

export const kataItemKey = (slugOrName: string) => `kata:${slugify(slugOrName)}`;
export const kumiteItemKey = (formSlug: string, attack: string) => `kumite:${slugify(formSlug)}:${slugify(attack)}`;
export const techniqueItemKey = (slug: string) => `tec:${slugify(slug)}`;

const ITEM_KEY = /^(kata|tec):[a-z0-9-]{1,80}$|^kumite:[a-z0-9-]{1,60}:[a-z0-9-]{1,80}$/;
export const isExamItemKey = (key: string) => ITEM_KEY.test(key);

/** Só faz sentido preparar as graduações que pedem kata (do 8º kyū ao 1º dan, no programa JKA). */
export const isPreparable = (rank: Pick<GradingRank, "katas">) => rank.katas.length > 0;

type Unit = "kyu" | "dan";

function parseUnit(text: string): Unit | null {
  const plain = slugify(text);
  return /\bkyu\b/.test(plain.replace(/-/g, " ")) ? "kyu" : /\bdan\b/.test(plain.replace(/-/g, " ")) ? "dan" : null;
}

/**
 * Diz se a faixa de graduações escrita no requisito de kumite ("8º e 7º kyū", "2º ao 7º dan", "6º kyū")
 * inclui a graduação ("7º kyū").
 */
export function levelIncludes(level: string, rank: string): boolean {
  const levelUnit = parseUnit(level);
  const rankUnit = parseUnit(rank);
  const rankNumber = Number(/\d+/.exec(rank)?.[0]);
  if (!levelUnit || levelUnit !== rankUnit || !rankNumber) return false;
  const numbers = [...level.matchAll(/\d+/g)].map((m) => Number(m[0]));
  if (/\d+º?\s+ao?\s+\d+/.test(level)) {
    const [a, b] = numbers;
    return rankNumber >= Math.min(a, b) && rankNumber <= Math.max(a, b);
  }
  return numbers.includes(rankNumber);
}

export function examProgress(items: readonly Pick<ExamItem, "key">[], done: ReadonlySet<string>): ExamProgress {
  const total = items.length;
  const count = items.filter((i) => done.has(i.key)).length;
  return { done: count, total, percent: total ? Math.round((count / total) * 100) : 0 };
}
