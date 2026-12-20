import { shuffle, type Random } from "./random";

/** O mínimo que a roleta precisa saber de uma kata. */
export interface DrawableKata {
  readonly slug: string;
}

export const DRAW_MODES = ["simple", "noRepeat", "sequence", "competition", "weighted"] as const;
export type DrawMode = (typeof DRAW_MODES)[number];

export interface DrawContext<K extends DrawableKata> {
  readonly pool: readonly K[];
  /** Já sorteadas nesta sessão (modos sem repetição e competição). */
  readonly alreadyDrawn: ReadonlySet<string>;
  /** Quantas sortear de uma vez (modo sequência). */
  readonly count: number;
  /** Vezes que cada kata foi treinada, pelo diário (modo ponderado). */
  readonly practiceCounts: Readonly<Record<string, number>>;
  readonly random: Random;
}

export type DrawResult<K> =
  | { readonly ok: true; readonly drawn: readonly K[]; readonly poolWasReset: boolean }
  | { readonly ok: false; readonly error: string };

export const EMPTY_POOL = "Nenhuma kata corresponde aos filtros escolhidos.";
export const ALL_PERFORMED = "Todas as katas da lista já foram apresentadas neste torneio. Reinicie as rodadas.";

/** Uma estratégia por modo (Strategy): um modo novo é uma função nova, sem mexer nas outras. */
type Strategy = <K extends DrawableKata>(context: DrawContext<K>) => DrawResult<K>;

const pickOne = <K>(list: readonly K[], random: Random) => list[random(list.length)];

const strategies: Record<DrawMode, Strategy> = {
  simple: ({ pool, random }) => ({ ok: true, drawn: [pickOne(pool, random)], poolWasReset: false }),

  /** "Saco de bolinhas": só repete depois que todas saírem. */
  noRepeat: ({ pool, alreadyDrawn, random }) => {
    const remaining = pool.filter((k) => !alreadyDrawn.has(k.slug));
    const reset = remaining.length === 0;
    return { ok: true, drawn: [pickOne(reset ? pool : remaining, random)], poolWasReset: reset };
  },

  /** Várias katas distintas de uma vez. */
  sequence: ({ pool, count, random }) => ({ ok: true, drawn: shuffle(pool, random).slice(0, count), poolWasReset: false }),

  /** Rodadas de torneio: kata apresentada não volta. */
  competition: ({ pool, alreadyDrawn, random }) => {
    const remaining = pool.filter((k) => !alreadyDrawn.has(k.slug));
    return remaining.length === 0
      ? { ok: false, error: ALL_PERFORMED }
      : { ok: true, drawn: [pickOne(remaining, random)], poolWasReset: false };
  },

  /** Pelo diário: quanto menos treinada, mais chance de sair. */
  weighted: ({ pool, practiceCounts, random }) => {
    const weights = drawWeights(pool, practiceCounts);
    let ticket = random(weights.reduce((a, b) => a + b, 0));
    for (let i = 0; i < pool.length; i++) {
      ticket -= weights[i];
      if (ticket < 0) return { ok: true, drawn: [pool[i]], poolWasReset: false };
    }
    return { ok: true, drawn: [pool.at(-1)!], poolWasReset: false };
  },
};

export function draw<K extends DrawableKata>(mode: DrawMode, context: DrawContext<K>): DrawResult<K> {
  if (context.pool.length === 0) return { ok: false, error: EMPTY_POOL };
  return strategies[mode](context);
}

/**
 * Peso de cada kata no modo ponderado: (mais treinada + 1) − vezes treinada.
 * A nunca treinada tem o maior peso; a mais treinada ainda tem peso 1, então nunca some da roleta.
 */
export function drawWeights(pool: readonly DrawableKata[], counts: Readonly<Record<string, number>>): number[] {
  const times = (k: DrawableKata) => counts[k.slug] ?? 0;
  const max = Math.max(0, ...pool.map(times));
  return pool.map((k) => max + 1 - times(k));
}
