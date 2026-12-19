import type { CitedContent, JapaneseTerm } from "../shared/values";

export const TECHNIQUE_CATEGORIES = ["dachi", "kamae", "tsuki", "uchi", "uke", "geri"] as const;
export type TechniqueCategory = (typeof TECHNIQUE_CATEGORIES)[number];

export interface Technique extends CitedContent {
  readonly slug: string;
  readonly name: JapaneseTerm;
  readonly category: TechniqueCategory;
  readonly summary: string;
  /** Parte do corpo que acerta (a arma natural), quando a técnica é um golpe. */
  readonly contactSurface: string | null;
  readonly styleNote: string | null;
  readonly executionSteps: readonly string[];
  readonly commonErrors: readonly string[];
}

export function techniqueUrl(technique: Pick<Technique, "slug">): string {
  return `/tecnicas/${technique.slug}`;
}
