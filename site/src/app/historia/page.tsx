import type { Metadata } from "next";
import { CitationList } from "@/components/content/citation-list";
import { PageHero } from "@/components/content/page-hero";
import { Section } from "@/components/content/section";
import { Timeline } from "@/components/heritage/timeline";
import { getHistory } from "@/lib/content";
import { historyEraLabel } from "@/lib/labels";

export const metadata: Metadata = {
  title: "História",
  description: "A história do karatê em linha do tempo: das artes de Okinawa à chegada ao Japão, à JKA e ao mundo.",
};

export default async function HistoryPage() {
  const history = await getHistory();

  return (
    <>
      <PageHero
        eyebrow="歴史 · Rekishi"
        title="História"
        watermark="史"
        description="Das artes de Okinawa ao Japão, e do Japão ao mundo. As datas seguem as fontes; onde elas discordam, o aviso aparece no próprio fato."
      >
        <nav aria-label="Eras" className="flex flex-wrap gap-2">
          {history.eras.map(({ era, events }) => (
            <a key={era} href={`#${era}`} className="glass lift inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-sm">
              <span className="kanji text-shu-500" lang="ja">
                {historyEraLabel[era].kanji}
              </span>
              {historyEraLabel[era].name}
              <span className="text-xs text-muted-foreground">{events.length}</span>
            </a>
          ))}
        </nav>
      </PageHero>
      <div className="container-page max-w-4xl space-y-16 py-12">
        {history.eras.map(({ era, events }) => (
          <Section
            key={era}
            id={era}
            title={historyEraLabel[era].name}
            kanji={historyEraLabel[era].kanji}
            lead={`${events[0].year} a ${events.at(-1)!.year}`}
          >
            <Timeline events={events} />
          </Section>
        ))}
        <CitationList citations={history.citations} status={history.reviewStatus} />
      </div>
    </>
  );
}
