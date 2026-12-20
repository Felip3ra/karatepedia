import type { GlossaryCategory } from "../glossary/glossary-term";

/** Baralhos de estudo. Todos saem do conteúdo da enciclopédia, que já tem fontes citadas. */
export const STUDY_DECKS = ["glossary", "techniques", "katas", "counting", "bodyWeapons", "vitalPoints", "competition"] as const;
export type StudyDeck = (typeof STUDY_DECKS)[number];

/**
 * Uma carta: frente (termo em japonês), verso (significado) e um detalhe.
 * O id é estável ("deck:slug") para o progresso salvo no navegador continuar valendo.
 */
export interface StudyCard {
  readonly id: string;
  readonly deck: StudyDeck;
  readonly term: string;
  readonly kanji: string;
  readonly meaning: string;
  readonly detail: string;
  readonly url: string;
}

/** Em que baralho cai cada categoria do glossário. */
export function deckOf(category: GlossaryCategory): StudyDeck {
  switch (category) {
    case "counting":
      return "counting";
    case "handWeapons":
    case "footWeapons":
      return "bodyWeapons";
    case "competition":
      return "competition";
    case "vitalPoints":
      return "vitalPoints";
    default:
      return "glossary";
  }
}

const DECK_KEYS: Record<StudyDeck, string> = {
  glossary: "glossario",
  techniques: "tecnica",
  katas: "kata",
  counting: "contagem",
  bodyWeapons: "armas",
  vitalPoints: "kyusho",
  competition: "competicao",
};

export function cardId(deck: StudyDeck, slug: string): string {
  return `${DECK_KEYS[deck]}:${slug}`;
}
