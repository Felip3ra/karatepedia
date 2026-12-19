import type { Source } from "@/domain/sources/source";
import type { Citation } from "@/domain/shared/values";
import type { SourceRepository } from "./ports/repositories";

/** Uma referência pronta para exibir: a fonte completa e o trecho citado. */
export interface CitationView {
  readonly number: number;
  readonly source: Source;
  readonly locator: string | null;
}

/** Transforma as citações de um ou mais conteúdos na lista numerada de referências, sem repetições. */
export class CitationResolver {
  constructor(private readonly sources: SourceRepository) {}

  async resolve(citations: readonly Citation[]): Promise<readonly CitationView[]> {
    const unique = dedupe(citations);
    if (unique.length === 0) return [];

    const found = await this.sources.findByIds([...new Set(unique.map((c) => c.sourceId))]);
    const byId = new Map(found.map((s) => [s.id, s]));

    return unique
      .filter((c) => byId.has(c.sourceId))
      .map((c, i) => ({ number: i + 1, source: byId.get(c.sourceId)!, locator: c.locator }));
  }
}

function dedupe(citations: readonly Citation[]): Citation[] {
  const seen = new Set<string>();
  return citations.filter((c) => {
    const key = `${c.sourceId}|${c.locator ?? ""}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
