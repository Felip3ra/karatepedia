import type { CitedContent, JapaneseTerm } from "../shared/values";

export const GLOSSARY_CATEGORIES = [
  "dojo",
  "commands",
  "counting",
  "directions",
  "concepts",
  "training",
  "handWeapons",
  "footWeapons",
  "competition",
  "vitalPoints",
] as const;
export type GlossaryCategory = (typeof GLOSSARY_CATEGORIES)[number];

export interface GlossaryTerm extends CitedContent {
  readonly slug: string;
  readonly term: JapaneseTerm;
  readonly category: GlossaryCategory;
  readonly order: number;
  readonly definition: string;
  /** Link interno para onde o assunto é aprofundado; sempre começa com "/". */
  readonly seeAlso: string | null;
}

/** Armas naturais e kyūsho têm página própria; o resto fica no glossário. */
export function ownPage(category: GlossaryCategory): string | null {
  switch (category) {
    case "handWeapons":
    case "footWeapons":
      return "/armas-naturais";
    case "vitalPoints":
      return "/kyusho";
    default:
      return null;
  }
}

export function glossaryTermUrl(term: Pick<GlossaryTerm, "slug" | "category">): string {
  return `${ownPage(term.category) ?? "/glossario"}#${term.slug}`;
}
