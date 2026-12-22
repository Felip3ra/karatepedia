import type { Metadata } from "next";
import Link from "next/link";
import { CitationList } from "@/components/content/citation-list";
import { CreditedPicture } from "@/components/content/credited-picture";
import { PageHero } from "@/components/content/page-hero";
import { Section } from "@/components/content/section";
import { SpeakButton } from "@/components/content/speak-button";
import { getBodyWeapons } from "@/lib/content";
import { glossaryCategoryLabel } from "@/lib/labels";

export const metadata: Metadata = {
  title: "Armas naturais",
  description: "As partes do corpo usadas para golpear e defender no karatê (seiken, shutō, empi, haisoku…), com as técnicas que usam cada uma.",
};

export default async function BodyWeaponsPage() {
  const { groups, citations, reviewStatus } = await getBodyWeapons();

  return (
    <>
      <PageHero
        eyebrow="拳足 · Kensoku"
        title="Armas naturais"
        watermark="拳"
        description="Karatê é “mão vazia”: o corpo é a arma. Cada parte que golpeia ou defende tem nome, e cada técnica escolhe a sua."
      >
        <nav aria-label="Grupos" className="flex flex-wrap gap-2">
          {groups.map(({ category, weapons }) => (
            <a key={category} href={`#${category}`} className="glass lift inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-sm">
              <span className="kanji text-shu-500" lang="ja">
                {glossaryCategoryLabel[category].kanji}
              </span>
              {glossaryCategoryLabel[category].name}
              <span className="text-xs text-muted-foreground">{weapons.length}</span>
            </a>
          ))}
        </nav>
      </PageHero>
      <div className="container-page space-y-16 py-12">
        {groups.map(({ category, weapons }) => (
          <Section key={category} id={category} title={glossaryCategoryLabel[category].name} kanji={glossaryCategoryLabel[category].kanji}>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {weapons.map((w) => (
                <li key={w.slug} id={w.slug} className="glass scroll-mt-24 rounded-2xl p-5 target:ring-2 target:ring-shu-500">
                  {w.picture && <CreditedPicture picture={w.picture} alt={w.picture.caption || w.term.romaji} paper compact className="mb-4" />}
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="flex items-center gap-1 font-serif text-xl font-semibold">
                      {w.term.romaji}
                      <SpeakButton romaji={w.term.romaji} />
                    </h3>
                    <span className="kanji text-2xl text-shu-500" lang="ja">
                      {w.term.kanji}
                    </span>
                  </div>
                  <p className="text-sm italic text-muted-foreground">{w.term.translation}</p>
                  <p className="mt-3 text-sm leading-relaxed">{w.definition}</p>
                  {w.techniques.length > 0 && (
                    <div className="mt-4 border-t border-border/60 pt-3">
                      <p className="eyebrow mb-2">Usada em</p>
                      <ul className="flex flex-wrap gap-1.5">
                        {w.techniques.map((t) => (
                          <li key={t.slug}>
                            <Link
                              href={`/tecnicas/${t.slug}`}
                              className="inline-block rounded-lg bg-shu-500/10 px-2 py-0.5 text-xs font-medium text-shu-700 hover:bg-shu-500/20 dark:text-shu-300"
                            >
                              {t.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </Section>
        ))}
        <CitationList citations={citations} status={reviewStatus} />
      </div>
    </>
  );
}
