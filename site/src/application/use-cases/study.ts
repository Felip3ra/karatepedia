import { glossaryTermUrl } from "@/domain/glossary/glossary-term";
import { compareByLearningOrder, kataUrl, type KataGroup } from "@/domain/katas/kata";
import { cardId, deckOf, type StudyCard } from "@/domain/study/study-card";
import type { JapaneseTerm } from "@/domain/shared/values";
import { techniqueUrl } from "@/domain/techniques/technique";
import type { GlossaryRepository, KataRepository, StyleRepository, TechniqueRepository } from "../ports/repositories";

/**
 * Todas as cartas de estudo, de todos os baralhos. A escolha do baralho, a repetição espaçada e o quiz
 * acontecem no navegador, sobre esta lista (são poucas centenas de cartas).
 */
export class GetStudyCards {
  constructor(
    private readonly glossary: GlossaryRepository,
    private readonly techniques: TechniqueRepository,
    private readonly katas: KataRepository,
    private readonly styles: StyleRepository,
  ) {}

  async execute(): Promise<readonly StudyCard[]> {
    const [terms, techniques, katas, styles] = await Promise.all([
      this.glossary.list(),
      this.techniques.list(),
      this.katas.list(),
      this.styles.list(),
    ]);
    const styleName = new Map(styles.map((s) => [s.id, s.name.romaji]));

    return [
      ...[...terms]
        .sort((a, b) => a.order - b.order)
        .map((t) => {
          const deck = deckOf(t.category);
          return {
            id: cardId(deck, t.slug),
            deck,
            term: t.term.romaji,
            kanji: t.term.kanji,
            meaning: t.term.translation,
            detail: t.definition,
            // Os termos de competição levam à regra que explicam.
            url: t.category === "competition" && t.seeAlso ? t.seeAlso : glossaryTermUrl(t),
          };
        }),
      ...[...techniques]
        .sort((a, b) => a.name.romaji.localeCompare(b.name.romaji))
        .map((t) => ({
          id: cardId("techniques", t.slug),
          deck: "techniques" as const,
          term: t.name.romaji,
          kanji: t.name.kanji,
          meaning: t.name.translation,
          detail: t.summary,
          url: techniqueUrl(t),
        })),
      ...[...katas].sort(compareByLearningOrder).map((k) => {
        const style = styleName.get(k.styleId) ?? "";
        return {
          id: cardId("katas", k.slug),
          deck: "katas" as const,
          term: k.name.romaji,
          kanji: k.name.kanji,
          meaning: k.name.translation,
          detail: k.movementCount > 0 ? `${style} · ${k.movementCount} movimentos.` : `${style}.`,
          url: kataUrl(k),
        };
      }),
    ];
  }
}

export interface RouletteKata {
  readonly slug: string;
  readonly name: JapaneseTerm;
  readonly group: KataGroup;
  readonly movementCount: number;
  readonly hasStepByStep: boolean;
  readonly hasVideo: boolean;
}

const SHOTOKAN = "shotokan";

/** As katas da roleta: as do Shotokan, as únicas com os grupos e o passo a passo usados aqui, em ordem de estudo. */
export class GetRoulettePool {
  constructor(
    private readonly katas: KataRepository,
    private readonly styles: StyleRepository,
  ) {}

  async execute(): Promise<readonly RouletteKata[]> {
    const [katas, shotokan] = await Promise.all([this.katas.list(), this.styles.findBySlug(SHOTOKAN)]);
    if (!shotokan) return [];
    return katas
      .filter((k) => k.styleId === shotokan.id)
      .sort(compareByLearningOrder)
      .map((k) => ({
        slug: k.slug,
        name: k.name,
        group: k.group,
        movementCount: k.movementCount,
        hasStepByStep: k.movements.length > 0,
        hasVideo: k.video !== null,
      }));
  }
}
