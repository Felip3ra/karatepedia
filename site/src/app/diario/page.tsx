import type { Metadata } from "next";
import { PageHero } from "@/components/content/page-hero";
import { TrainingLog } from "@/components/study/training-log";
import { SHOTOKAN } from "@/application/use-cases/study";
import { getRoulettePool } from "@/lib/content";

export const metadata: Metadata = {
  title: "Diário de treino",
  description: "Anote seus treinos de karatê, acompanhe a frequência e descubra quais katas você anda esquecendo. Fica salvo só no seu navegador.",
};

export default async function DiaryPage() {
  const katas = await getRoulettePool(SHOTOKAN);
  return (
    <>
      <PageHero
        eyebrow="記 · Ki"
        title="Diário de treino"
        watermark="記"
        description="Cada treino anotado mostra a sua constância e as katas que estão ficando para trás."
      />
      <div className="container-page py-12">
        <TrainingLog katas={katas} />
      </div>
    </>
  );
}
