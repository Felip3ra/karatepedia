import type { CitedContent, JapaneseTerm } from "../shared/values";

export const STYLE_LINEAGES = ["shuriTe", "nahaTe", "both", "chinese"] as const;
export type StyleLineage = (typeof STYLE_LINEAGES)[number];

export interface Style extends CitedContent {
  readonly slug: string;
  readonly name: JapaneseTerm;
  readonly order: number;
  readonly founder: string;
  readonly founderSlug: string | null;
  readonly lineage: StyleLineage;
  readonly origin: string | null;
  readonly description: string;
  readonly traits: readonly string[];
  readonly kataNote: string | null;
}

export function styleUrl(style: Pick<Style, "slug">): string {
  return `/estilos/${style.slug}`;
}
