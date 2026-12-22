import type { Metadata } from "next";
import { Callout } from "@/components/content/callout";
import { CitationList } from "@/components/content/citation-list";
import { PageHero } from "@/components/content/page-hero";
import { Section } from "@/components/content/section";
import { SpeakButton } from "@/components/content/speak-button";
import { getVitalPoints } from "@/lib/content";
import { bodyRegionLabel } from "@/lib/labels";

export const metadata: Metadata = {
  title: "Kyūsho",
  description: "Os pontos vitais do corpo (kyūsho) estudados no karatê, por região: nome em japonês, leitura, tradução e localização.",
};

export default async function VitalPointsPage() {
  const { regions, citations, reviewStatus } = await getVitalPoints();

  return (
    <>
      <PageHero
        eyebrow="急所 · Kyūsho"
        title="Pontos vitais"
        watermark="急"
        description="Os alvos que o karateca aprende a proteger e a reconhecer, da cabeça às costas, como o material técnico da JKA os apresenta."
      >
        <nav aria-label="Regiões" className="flex flex-wrap gap-2">
          {regions.map(({ region, points }) => (
            <a key={region} href={`#${bodyRegionLabel[region].anchor}`} className="glass lift inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-sm">
              {bodyRegionLabel[region].name}
              <span className="text-xs text-muted-foreground">{points.length}</span>
            </a>
          ))}
        </nav>
      </PageHero>
      <div className="container-page space-y-16 py-12">
        <Callout>
          Conteúdo de estudo, para entender as katas e os alvos do kumite. No treino e na competição, o controle do golpe
          (sundome) e as regras de segurança vêm sempre primeiro.
        </Callout>
        {regions.map(({ region, points }) => (
          <Section key={region} id={bodyRegionLabel[region].anchor} title={bodyRegionLabel[region].name}>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {points.map((p) => (
                <li key={p.slug} id={p.slug} className="glass flex scroll-mt-24 gap-4 rounded-2xl p-4 target:ring-2 target:ring-shu-500">
                  <span className="kanji flex w-14 shrink-0 items-center justify-center rounded-xl bg-shu-500/10 text-xl text-shu-600 dark:text-shu-400" lang="ja">
                    {p.term.kanji}
                  </span>
                  <div className="min-w-0">
                    <h3 className="flex items-center gap-1 font-serif text-lg font-semibold leading-tight">
                      {p.term.romaji}
                      <SpeakButton romaji={p.term.romaji} />
                    </h3>
                    <p className="text-xs italic text-muted-foreground">{p.term.translation}</p>
                    <p className="mt-1.5 text-sm leading-relaxed">{p.definition}</p>
                  </div>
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
