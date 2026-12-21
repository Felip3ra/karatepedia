import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/content/page-hero";
import { TournamentBracket } from "@/components/study/tournament-bracket";

export const metadata: Metadata = {
  title: "Chaveamento de torneio",
  description: "Monte a chave de um torneio de kumite no dojo: sorteio, byes, lutas no placar e pódio.",
};

export default function BracketPage() {
  return (
    <>
      <PageHero
        eyebrow="組合せ · Kumiawase"
        title="Chaveamento"
        watermark="戦"
        description="Coloque os participantes, sorteie a chave e leve cada luta para o placar. O vencedor avança sozinho até o pódio."
      />
      <div className="container-page space-y-6 py-12">
        <TournamentBracket />
        <p className="text-sm text-muted-foreground">
          Eliminação simples. Quando o número de atletas não fecha a chave (4, 8, 16…), os cabeças de chave passam direto
          na primeira rodada (bye). A chave fica só neste navegador. As lutas usam o{" "}
          <Link href="/kumite/placar" className="font-medium text-shu-600 hover:underline dark:text-shu-400">
            placar de kumite
          </Link>
          .
        </p>
      </div>
    </>
  );
}
