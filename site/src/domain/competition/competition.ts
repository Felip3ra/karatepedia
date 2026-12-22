import type { CitedContent } from "../shared/values";

export const RULE_BOOKS = ["wkf", "jka", "wukf"] as const;
export type RuleBook = (typeof RULE_BOOKS)[number];

export const RULE_TOPICS = ["general", "kumite", "kata", "penalties"] as const;
export type RuleTopic = (typeof RULE_TOPICS)[number];

export interface CompetitionRule extends CitedContent {
  readonly slug: string;
  readonly book: RuleBook;
  readonly topic: RuleTopic;
  readonly order: number;
  readonly title: string;
  readonly summary: string;
  readonly points: readonly string[];
  /** Aviso "conferir". */
  readonly note: string | null;
}

/** Níveis da lista de katas de competição; cada nível inclui os anteriores. */
export const KATA_LIST_LEVELS = ["shitei", "sentei", "tokui"] as const;
export type KataListLevel = (typeof KATA_LIST_LEVELS)[number];

export interface ListedKata {
  readonly name: string;
  /** A página da kata no site; nula quando a kata ainda não está catalogada. */
  readonly kataSlug: string | null;
}

/** As katas de um estilo que um regulamento aceita, por nível. */
export interface CompetitionKataList extends CitedContent, Readonly<Record<KataListLevel, readonly ListedKata[]>> {
  readonly book: RuleBook;
  readonly styleSlug: string;
  readonly order: number;
}

/**
 * Em que níveis a kata aparece na lista. A mesma kata repetida num nível mais alto não conta de novo,
 * porque o nível mais baixo já vale em todas as rodadas.
 */
export function levelsOf(list: CompetitionKataList, kataSlug: string): readonly KataListLevel[] {
  const seen = new Set<string>();
  return KATA_LIST_LEVELS.filter((level) => {
    const fresh = list[level].filter((k) => k.kataSlug === kataSlug && !seen.has(k.name));
    fresh.forEach((k) => seen.add(k.name));
    return fresh.length > 0;
  });
}

/** Um aspecto das regras lado a lado: como a WKF e a JKA tratam o mesmo ponto. */
export interface RuleComparison extends CitedContent {
  readonly order: number;
  readonly aspect: string;
  readonly wkf: string;
  readonly jka: string;
}
