import { weakestStatus, type ReviewStatus } from "@/domain/shared/review-status";
import type { Citation } from "@/domain/shared/values";
import type { Technique } from "@/domain/techniques/technique";
import type { CitationResolver, CitationView } from "../citations";

/** Referência curta a outro conteúdo, para virar link. */
export interface Ref {
  readonly slug: string;
  readonly name: string;
}

/** O que toda página de consulta devolve além do conteúdo: as fontes e o estado de revisão do conjunto. */
export interface Cited {
  readonly citations: readonly CitationView[];
  readonly reviewStatus: ReviewStatus;
}

export async function cite(
  resolver: CitationResolver,
  items: readonly { readonly citations: readonly Citation[]; readonly reviewStatus: ReviewStatus }[],
): Promise<Cited> {
  return {
    citations: await resolver.resolve(items.flatMap((i) => i.citations)),
    reviewStatus: weakestStatus(items.map((i) => i.reviewStatus)),
  };
}

export const byOrder = <T extends { readonly order: number }>(a: T, b: T) => a.order - b.order;
export const techniqueRef = (t: Technique | undefined): Ref | null => (t ? { slug: t.slug, name: t.name.romaji } : null);
