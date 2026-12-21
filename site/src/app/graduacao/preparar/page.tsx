import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CitationList } from "@/components/content/citation-list";
import { DetailSkeleton } from "@/components/content/detail-skeleton";
import { PageHero } from "@/components/content/page-hero";
import { ExamChecklist } from "@/components/study/exam-checklist";
import { useCases } from "@/composition/container";
import { getCurrentUser } from "@/lib/session";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Preparar o exame de faixa",
  description: "Escolha a graduação e estude, item a item, as katas, o kumite e as técnicas que o exame pede.",
};

export default function ExamPrepPage({ searchParams }: PageProps<"/graduacao/preparar">) {
  return (
    <>
      <PageHero
        eyebrow="審査 · Shinsa"
        title="Preparar o exame"
        watermark="審"
        description="Escolha a graduação que você vai prestar e marque o que já domina. O programa é o da JKA, o mesmo da página Graduação."
      />
      <div className="container-page py-12">
        <Suspense fallback={<DetailSkeleton />}>
          <ExamPrep searchParams={searchParams} />
        </Suspense>
      </div>
    </>
  );
}

async function ExamPrep({ searchParams }: { searchParams: PageProps<"/graduacao/preparar">["searchParams"] }) {
  const { faixa } = await searchParams;
  const user = await getCurrentUser();
  const view = await useCases.getExamPrep.execute({ rank: typeof faixa === "string" ? faixa : null, userId: user?.id ?? null });
  const here = `/graduacao/preparar${view.selected ? `?faixa=${view.selected.slug}` : ""}`;

  return (
    <div className="space-y-10">
      <nav aria-label="Graduação a preparar">
        <p className="eyebrow mb-3">Vou prestar o exame de</p>
        <ul className="flex flex-wrap gap-2">
          {view.ranks.map((r) => (
            <li key={r.slug}>
              <Link
                href={`/graduacao/preparar?faixa=${r.slug}`}
                aria-current={view.selected?.slug === r.slug ? "page" : undefined}
                className={cn(
                  "inline-block rounded-xl px-3.5 py-2 text-sm font-medium transition-colors",
                  view.selected?.slug === r.slug
                    ? "bg-shu-500 text-white"
                    : r.isDan
                      ? "bg-sumi-900 text-washi-50 hover:bg-sumi-800 dark:bg-black/70"
                      : "glass hover:text-shu-600 dark:hover:text-shu-400",
                )}
              >
                {r.rank}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {view.selected ? (
        <>
          {!user && (
            <p className="rounded-2xl border border-shu-500/30 bg-shu-500/5 p-4 text-sm">
              <Link href={`/conta/entrar?proximo=${encodeURIComponent(here)}`} className="font-semibold text-shu-600 hover:underline dark:text-shu-400">
                Entre na sua conta
              </Link>{" "}
              para marcar o que já domina. O progresso fica salvo e vale para as próximas faixas.
            </p>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="glass rounded-2xl p-5">
              <p className="eyebrow mb-1">Exame de {view.selected.rank}</p>
              <p className="text-sm">
                Kumite: <strong className="font-semibold">{view.selected.kumite ?? "não pede"}</strong>
              </p>
            </div>
            {view.selected.notes && <p className="glass rounded-2xl p-5 text-sm leading-relaxed text-muted-foreground">{view.selected.notes}</p>}
          </div>
          <ExamChecklist key={view.selected.slug} groups={view.selected.groups} done={view.done} signedIn={!!user} />
        </>
      ) : (
        <p className="glass rounded-2xl p-6 text-sm text-muted-foreground">
          Escolha acima a graduação que você vai prestar. O exame de 10º e 9º kyū é só de kihon, e a partir do 2º dan a kata
          é de livre escolha, por isso essas graduações não aparecem aqui.
        </p>
      )}

      <CitationList citations={view.citations} status={view.reviewStatus} />
    </div>
  );
}
