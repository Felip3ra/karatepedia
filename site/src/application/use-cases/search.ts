import { masterUrl } from "@/domain/heritage/heritage";
import { styleUrl } from "@/domain/styles/style";
import { glossaryTermUrl } from "@/domain/glossary/glossary-term";
import { compareByLearningOrder, kataUrl } from "@/domain/katas/kata";
import { techniqueUrl } from "@/domain/techniques/technique";
import type {
  GlossaryRepository,
  KataRepository,
  MasterRepository,
  StyleRepository,
  TechniqueRepository,
} from "../ports/repositories";

export type SearchKind = "kata" | "technique" | "style" | "master" | "glossary";

/** Uma entrada leve do índice de busca: o suficiente para listar e navegar. */
export interface SearchEntry {
  readonly kind: SearchKind;
  readonly title: string;
  readonly kanji: string;
  readonly subtitle: string;
  readonly url: string;
}

/** Índice de busca do site inteiro (katas, técnicas, estilos, mestres e glossário), na ordem em que faz sentido listar. */
export class GetSearchIndex {
  constructor(
    private readonly katas: KataRepository,
    private readonly techniques: TechniqueRepository,
    private readonly glossary: GlossaryRepository,
    private readonly styles: StyleRepository,
    private readonly masters: MasterRepository,
  ) {}

  async execute(): Promise<readonly SearchEntry[]> {
    const [katas, techniques, terms, styles, masters] = await Promise.all([
      this.katas.list(),
      this.techniques.list(),
      this.glossary.list(),
      this.styles.list(),
      this.masters.list(),
    ]);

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
      ...[...styles]
        .sort((a, b) => a.order - b.order)
        .map((s) => ({ kind: "style" as const, title: s.name.romaji, kanji: s.name.kanji, subtitle: s.founder, url: styleUrl(s) })),
      ...[...masters]
        .sort((a, b) => a.order - b.order)
        .map((m) => ({ kind: "master" as const, title: m.name.romaji, kanji: m.name.kanji, subtitle: m.role, url: masterUrl(m) })),
      ...[...terms]
        .sort((a, b) => a.term.romaji.localeCompare(b.term.romaji))
        .map((g) => ({ kind: "glossary" as const, title: g.term.romaji, kanji: g.term.kanji, subtitle: g.term.translation, url: glossaryTermUrl(g) })),
    ];
  }
}
