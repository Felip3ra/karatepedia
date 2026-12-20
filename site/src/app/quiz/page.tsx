import type { Metadata } from "next";
import { PageHero } from "@/components/content/page-hero";
import { QuizRunner } from "@/components/study/quiz-runner";
import { getStudyCards } from "@/lib/content";

export const metadata: Metadata = {
  title: "Quiz",
  description: "Teste o que você sabe de karatê: termos, técnicas, katas, contagem, armas naturais e kyūsho, em perguntas de múltipla escolha.",
};

export default async function QuizPage() {
  const cards = await getStudyCards();
  return (
    <>
      <PageHero
        eyebrow="問 · Mondai"
        title="Quiz"
        watermark="問"
        description="Perguntas de múltipla escolha tiradas do próprio conteúdo do site. Cada resposta traz a explicação e o link para ler mais."
      />
      <div className="container-page py-12">
        <QuizRunner cards={cards} />
      </div>
    </>
  );
}
