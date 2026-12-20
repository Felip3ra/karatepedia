import type { Metadata } from "next";
import Link from "next/link";
import { CitationList } from "@/components/content/citation-list";
import { PageHero } from "@/components/content/page-hero";
import { getKihon } from "@/lib/content";
import { kihonMovementLabel } from "@/lib/labels";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Kihon",
  description: "Sequências de kihon (fundamentos) do iniciante ao intermediário: técnica, base, deslocamento e repetições.",
};

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

export default async function KihonPage() {
  const { drills, citations, reviewStatus } = await getKihon();

  return (
    <>
      <PageHero
        eyebrow="基本 · Kihon"
        title="Kihon"
        watermark="基"
        description="Os fundamentos, repetidos até virarem reflexo: cada sequência diz a técnica, a base, se é no lugar ou em deslocamento, e quantas vezes."
      >
        <nav aria-label="Sequências" className="flex flex-wrap gap-2">
          {drills.map((d) => (
            <a key={d.slug} href={`#${d.slug}`} className="glass lift rounded-xl px-3 py-1.5 text-sm">
              {d.title}
            </a>
          ))}
        </nav>
      </PageHero>
      <div className="container-page space-y-10 py-12">
        <div className="grid gap-6 lg:grid-cols-2">
          {drills.map((d, i) => (
            <section key={d.slug} id={d.slug} aria-labelledby={`${d.slug}-titulo`} className="glass scroll-mt-24 rounded-2xl p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-xs text-shu-500">{String(i + 1).padStart(2, "0")}</p>
                  <h2 id={`${d.slug}-titulo`} className="font-serif text-2xl font-semibold">
                    {d.title}
                  </h2>
                </div>
                <span
                  className={cn(
                    "rounded-full px-2.5 py-1 text-xs font-medium",
                    d.level.toLowerCase().startsWith("inic")
                      ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                      : "bg-kin-500/15 text-kin-500",
                  )}
                >
                  {capitalize(d.level)}
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{d.description}</p>
              <ol className="mt-5 space-y-2">
                {d.steps.map((s) => (
                  <li key={s.order} className="flex gap-3 rounded-xl border border-border/60 bg-background/50 p-3">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-shu-500 text-sm font-bold text-white">{s.order}</span>
                    <div className="min-w-0 flex-1 text-sm">
                      <p>
                        {s.technique ? (
                          <Link href={`/tecnicas/${s.technique.slug}`} className="font-semibold hover:text-shu-600 hover:underline dark:hover:text-shu-400">
                            {s.technique.name}
                          </Link>
                        ) : (
                          "—"
                        )}
                        {s.stance && (
                          <>
                            <span className="text-muted-foreground"> em </span>
                            <Link href={`/tecnicas/${s.stance.slug}`} className="font-semibold hover:text-shu-600 hover:underline dark:hover:text-shu-400">
                              {s.stance.name}
                            </Link>
                          </>
                        )}
                      </p>
                      <p className="mt-1 flex flex-wrap gap-x-3 text-xs text-muted-foreground">
                        <span>
                          <span aria-hidden>{kihonMovementLabel[s.movement].arrow} </span>
                          {kihonMovementLabel[s.movement].name}
                        </span>
                        <span className="tabular-nums">{s.repetitions}×</span>
                      </p>
                      {s.notes && <p className="mt-1 text-xs leading-relaxed">{s.notes}</p>}
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>
        <CitationList citations={citations} status={reviewStatus} />
      </div>
    </>
  );
}
