import { shuffle, type Random } from "./random";
import type { StudyCard, StudyDeck } from "./study-card";

export type QuestionKind = "termToMeaning" | "meaningToTerm" | "kanjiToTerm";
const KINDS: readonly QuestionKind[] = ["termToMeaning", "meaningToTerm", "kanjiToTerm"];

export interface QuizQuestion {
  readonly kind: QuestionKind;
  readonly deck: StudyDeck;
  readonly prompt: string;
  readonly kanji: string | null;
  readonly options: readonly string[];
  readonly correctIndex: number;
  readonly explanation: string;
  readonly url: string;
}

export const OPTION_COUNT = 4;

/**
 * Monta perguntas de múltipla escolha. As alternativas erradas vêm do mesmo baralho, para não ficar óbvio
 * (uma técnica não concorre com um número). Baralhos com menos de 4 cartas ficam de fora.
 */
export function generateQuiz(cards: readonly StudyCard[], count: number, random: Random): QuizQuestion[] {
  const byDeck = new Map<StudyDeck, StudyCard[]>();
  for (const c of cards) byDeck.set(c.deck, [...(byDeck.get(c.deck) ?? []), c]);
  const eligible = cards.filter((c) => (byDeck.get(c.deck)?.length ?? 0) >= OPTION_COUNT);

  const questions: QuizQuestion[] = [];
  for (const card of shuffle(eligible, random)) {
    if (questions.length >= count) break;
    const kind = KINDS[random(KINDS.length)];
    const answerOf = (c: StudyCard) => (kind === "termToMeaning" ? c.meaning : c.term);
    const correct = answerOf(card);

    // Alternativas distintas no texto: dois termos podem ter a mesma tradução.
    const seen = new Set([correct.toLowerCase()]);
    const wrong: string[] = [];
    for (const other of shuffle(byDeck.get(card.deck)!, random)) {
      const option = answerOf(other);
      if (other.id === card.id || seen.has(option.toLowerCase())) continue;
      seen.add(option.toLowerCase());
      wrong.push(option);
      if (wrong.length === OPTION_COUNT - 1) break;
    }
    if (wrong.length < OPTION_COUNT - 1) continue;

    const options = shuffle([correct, ...wrong], random);
    questions.push({
      kind,
      deck: card.deck,
      prompt:
        kind === "termToMeaning"
          ? `O que significa “${card.term}”?`
          : kind === "meaningToTerm"
            ? `Qual é o termo para “${card.meaning}”?`
            : "Qual termo se escreve assim?",
      kanji: kind === "meaningToTerm" ? null : card.kanji,
      options,
      correctIndex: options.indexOf(correct),
      explanation: `${card.term} (${card.kanji}): ${card.meaning}. ${card.detail}`,
      url: card.url,
    });
  }
  return questions;
}
