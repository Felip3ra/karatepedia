import type { CitedContent } from "../shared/values";

/**
 * - principle: ideia geral para ler qualquer kata.
 * - analysis: explicação de treino, para aprender o caminho do movimento (分解, bunkai).
 * - application: uso real, como as fontes o descrevem (応用, ōyō).
 */
export const BUNKAI_KINDS = ["principle", "analysis", "application"] as const;
export type BunkaiKind = (typeof BUNKAI_KINDS)[number];

export interface Bunkai extends CitedContent {
  readonly slug: string;
  readonly kind: BunkaiKind;
  readonly order: number;
  /** Nulo nos princípios, que valem para todas. */
  readonly kataSlug: string | null;
  /** Números dos movimentos explicados. */
  readonly movements: readonly number[];
  readonly title: string;
  /** Quem dá a explicação: bunkai é leitura de alguém, não fato único. */
  readonly author: string;
  /** O que o adversário faz, quando a fonte diz. */
  readonly situation: string | null;
  /** Os passos da aplicação ou os parágrafos do princípio. */
  readonly paragraphs: readonly string[];
  readonly note: string | null;
}

/** [1, 2, 3, 6] vira "movimentos 1 a 3 e 6". */
export function movementsLabel(numbers: readonly number[]): string {
  const runs: [number, number][] = [];
  for (const n of [...numbers].sort((a, b) => a - b)) {
    const last = runs.at(-1);
    if (last && n === last[1] + 1) last[1] = n;
    else runs.push([n, n]);
  }
  const parts = runs.flatMap(([from, to]) => (from === to ? [`${from}`] : to === from + 1 ? [`${from}`, `${to}`] : [`${from} a ${to}`]));
  const list = parts.length > 1 ? `${parts.slice(0, -1).join(", ")} e ${parts.at(-1)}` : (parts[0] ?? "");
  return `${numbers.length === 1 ? "movimento" : "movimentos"} ${list}`;
}

export const bunkaiUrl = (b: Pick<Bunkai, "kataSlug" | "slug">): string => (b.kataSlug ? `/katas/${b.kataSlug}#${b.slug}` : `/bunkai#${b.slug}`);
