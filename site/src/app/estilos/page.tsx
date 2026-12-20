import { ArrowRightIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/content/page-hero";
import { ReviewBadge } from "@/components/content/review-badge";
import { getStyleCatalog } from "@/lib/content";
import { lineageLabel } from "@/lib/labels";

export const metadata: Metadata = {
  title: "Estilos",
  description: "Shotokan, Gōjū-ryū, Shitō-ryū, Wadō-ryū e outros estilos de karatê: origem, fundador, características e katas.",
};

export default async function StylesPage() {
  const styles = await getStyleCatalog();

  return (
    <>
      <PageHero
        eyebrow="流派 · Ryūha"
        title="Estilos"
        watermark="流"
        description="O karatê se dividiu em escolas a partir das tradições de Shuri e Naha. Cada uma guarda katas, bases e prioridades próprias."
      />
      <div className="container-page py-12">
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {styles.map((s, i) => (
            <li key={s.slug} className="animate-fade-up" style={{ animationDelay: `${i * 40}ms` }}>
              <Link href={`/estilos/${s.slug}`} className="glass lift group flex h-full flex-col rounded-2xl p-6">
                <div className="flex items-start justify-between gap-3">
                  <span className="kanji text-4xl text-shu-500" lang="ja">
                    {s.name.kanji}
                  </span>
                  <ReviewBadge status={s.reviewStatus} compact />
                </div>
                <h2 className="mt-4 font-serif text-2xl font-semibold">{s.name.romaji}</h2>
                <p className="text-sm italic text-muted-foreground">{s.name.translation}</p>
                <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed">{s.description}</p>
                <div className="mt-5 flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-full bg-muted px-2.5 py-1">{lineageLabel[s.lineage]}</span>
                  {s.kataCount > 0 && <span className="rounded-full bg-muted px-2.5 py-1">{s.kataCount} katas</span>}
                  <span className="ml-auto inline-flex items-center gap-1 font-medium text-shu-600 dark:text-shu-400">
                    Ver <ArrowRightIcon className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
                <p className="mt-3 border-t border-border/60 pt-3 text-xs text-muted-foreground">Fundador: {s.founder}</p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
