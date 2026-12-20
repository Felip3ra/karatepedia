import { glossaryTermUrl } from "@/domain/glossary/glossary-term";
import { compareByLearningOrder, kataUrl } from "@/domain/katas/kata";
import { techniqueUrl } from "@/domain/techniques/technique";
import type { GlossaryRepository, KataRepository, TechniqueRepository } from "../ports/repositories";

export type SearchKind = "kata" | "technique" | "glossary";

/** Uma entrada leve do índice de busca: o suficiente para listar e navegar. */
export interface SearchEntry {
  readonly kind: SearchKind;
  readonly title: string;
  readonly kanji: string;
  readonly subtitle: string;
  readonly url: string;
}

/** Índice de busca do site inteiro (katas, técnicas e glossário), na ordem em que faz sentido listar. */
export class GetSearchIndex {
  constructor(
    private readonly katas: KataRepository,
    private readonly techniques: TechniqueRepository,
    private readonly glossary: GlossaryRepository,
  ) {}

  async execute(): Promise<readonly SearchEntry[]> {
    const [katas, techniques, terms] = await Promise.all([this.katas.list(), this.techniques.list(), this.glossary.list()]);

    return [
      ...[...katas].sort(compareByLearningOrder).map((k) => ({
        kind: "kata" as const,
        title: k.name.romaji,
        kanji: k.name.kanji,
        subtitle: k.name.translation,
        url: kataUrl(k),
      })),
      ...[...techniques]
        .sort((a, b) => a.name.romaji.localeCompare(b.name.romaji))
        .map((t) => ({ kind: "technique" as const, title: t.name.romaji, kanji: t.name.kanji, subtitle: t.name.translation, url: techniqueUrl(t) })),
      ...[...terms]
        .sort((a, b) => a.term.romaji.localeCompare(b.term.romaji))
        .map((g) => ({ kind: "glossary" as const, title: g.term.romaji, kanji: g.term.kanji, subtitle: g.term.translation, url: glossaryTermUrl(g) })),
    ];
  }
}
