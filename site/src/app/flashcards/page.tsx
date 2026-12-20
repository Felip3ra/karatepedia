import type { Metadata } from "next";
import { PageHero } from "@/components/content/page-hero";
import { FlashcardTrainer } from "@/components/study/flashcard-trainer";
import { getStudyCards } from "@/lib/content";

export const metadata: Metadata = {
  title: "Flashcards",
  description: "Estude a terminologia do karatê com repetição espaçada: vocabulário do dojo, técnicas, katas, contagem, armas naturais e kyūsho.",
};

export default async function FlashcardsPage() {
  const cards = await getStudyCards();
  return (
    <>
      <PageHero
        eyebrow="札 · Fuda"
        title="Flashcards"
        watermark="札"
        description="O termo na frente, o significado no verso. As cartas que você erra voltam logo; as que acerta, cada vez mais tarde."
      />
      <div className="container-page py-12">
        <FlashcardTrainer cards={cards} />
      </div>
    </>
  );
}
