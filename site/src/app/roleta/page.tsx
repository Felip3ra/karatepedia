import type { Metadata } from "next";
import { PageHero } from "@/components/content/page-hero";
import { KataRoulette } from "@/components/study/kata-roulette";
import { getRoulettePool } from "@/lib/content";

export const metadata: Metadata = {
  title: "Roleta de katas",
  description: "Sorteie a kata do treino entre as katas do Shotokan: simples, sem repetir, em sequência, em rodadas de competição ou pelo seu diário.",
};

export default async function RoulettePage() {
  const katas = await getRoulettePool();
  return (
    <>
      <PageHero
        eyebrow="輪 · Rin"
        title="Roleta de katas"
        watermark="輪"
        description="Para o treino não cair sempre nas mesmas katas: escolha os grupos, o modo de sorteio e gire."
      />
      <div className="container-page py-12">
        <KataRoulette katas={katas} />
      </div>
    </>
  );
}
