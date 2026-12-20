import type { CitedContent } from "../shared/values";

export const RULE_BOOKS = ["wkf", "jka"] as const;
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

/** Um aspecto das regras lado a lado: como a WKF e a JKA tratam o mesmo ponto. */
export interface RuleComparison extends CitedContent {
  readonly order: number;
  readonly aspect: string;
  readonly wkf: string;
  readonly jka: string;
}
