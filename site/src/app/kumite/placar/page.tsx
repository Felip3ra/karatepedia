import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/content/page-hero";
import { KumiteScoreboard } from "@/components/study/kumite-scoreboard";

export const metadata: Metadata = {
  title: "Placar de kumite",
  description: "Placar de kumite com cronômetro, pontos, senshu e penalidades, nas regras da WKF ou no shobu ippon da JKA.",
};

export default function ScoreboardPage() {
  return (
    <>
      <PageHero
        eyebrow="試合 · Shiai"
        title="Placar de kumite"
        watermark="試"
        description="Para treinos e torneios no dojo: coloque os nomes, comande o tempo e marque os pontos. Tudo fica só neste navegador."
      />
      <div className="container-page space-y-6 py-12">
        <KumiteScoreboard />
        <p className="text-sm text-muted-foreground">
          As regras do placar seguem a página{" "}
          <Link href="/regras" className="font-medium text-shu-600 hover:underline dark:text-shu-400">
            Regras de competição
          </Link>
          , com as fontes. O senshu vai automaticamente para quem marca primeiro; se os dois pontuarem no mesmo lance, use
          &ldquo;Retirar senshu&rdquo;, como o árbitro faria.
        </p>
      </div>
    </>
  );
}
