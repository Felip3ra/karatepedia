import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/content/page-hero";

export const metadata: Metadata = {
  title: "Treino",
  description: "Ferramentas de treino do Karatepedia: roleta de katas, quiz, flashcards de terminologia e diário de treino.",
};

const tools = [
  { href: "/kumite/placar", kanji: "試", title: "Placar de kumite", text: "Nomes, cronômetro, pontos, senshu e penalidades, nas regras WKF ou JKA." },
  { href: "/kumite/chave", kanji: "組", title: "Chaveamento", text: "Sorteie a chave do torneio, leve cada luta ao placar e veja o pódio." },
  { href: "/graduacao/preparar", kanji: "審", title: "Preparar o exame", text: "Escolha a faixa e marque o que já domina: katas, kumite e técnicas do exame." },
  { href: "/roleta", kanji: "輪", title: "Roleta de katas", text: "Sorteie a kata do treino: simples, sem repetir, sequência, competição ou pelo seu diário." },
  { href: "/diario", kanji: "記", title: "Diário de treino", text: "Anote cada treino e descubra quais katas você anda esquecendo." },
  { href: "/flashcards", kanji: "札", title: "Flashcards", text: "Terminologia, técnicas, katas e contagem com repetição espaçada." },
  { href: "/quiz", kanji: "問", title: "Quiz", text: "Perguntas de múltipla escolha para testar o que você já sabe." },
  { href: "/pergunte", kanji: "質", title: "Pergunte ao Karatepedia", text: "Tire dúvidas com um assistente que responde só com o conteúdo do site." },
] as const;

export default function TrainingPage() {
  return (
    <>
      <PageHero eyebrow="稽古 · Keiko" title="Treino" watermark="稽" description="Ferramentas para o dia a dia do dojo e para estudar em casa." />
      <div className="container-page py-12">
        <ul className="grid gap-5 sm:grid-cols-2">
          {tools.map((t) => (
            <li key={t.href}>
              <Link href={t.href} className="glass lift group flex h-full gap-5 rounded-2xl p-6">
                <span className="kanji grid size-14 shrink-0 place-items-center rounded-2xl bg-shu-500/10 text-2xl text-shu-600 transition-colors group-hover:bg-shu-500 group-hover:text-white dark:text-shu-400" lang="ja">
                  {t.kanji}
                </span>
                <span>
                  <span className="block text-xl font-semibold">{t.title}</span>
                  <span className="mt-1 block text-sm text-muted-foreground">{t.text}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
