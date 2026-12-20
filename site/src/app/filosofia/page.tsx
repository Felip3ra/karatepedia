import type { Metadata } from "next";
import { CitationList } from "@/components/content/citation-list";
import { PageHero } from "@/components/content/page-hero";
import { Section } from "@/components/content/section";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { getPhilosophy } from "@/lib/content";
import { preceptSetLabel } from "@/lib/labels";

export const metadata: Metadata = {
  title: "Filosofia",
  description: "Dōjō kun e Shōtō nijū kun: os preceitos do dojo e os vinte princípios de Funakoshi, em japonês, com leitura, tradução e explicação.",
};

export default async function PhilosophyPage() {
  const { sets, citations, reviewStatus } = await getPhilosophy();
  const [dojoKun, nijuKun] = sets;

  return (
    <>
      <PageHero
        eyebrow="道 · Dō"
        title="Filosofia"
        watermark="道"
        description="O “dō” de karatê-dō é caminho: a técnica a serviço da formação da pessoa. Estes são os preceitos que o Shotokan recita e estuda."
      />
      <div className="container-page space-y-16 py-12">
        <Section id="dojo-kun" title={preceptSetLabel.dojoKun.name} kanji={preceptSetLabel.dojoKun.kanji} lead={preceptSetLabel.dojoKun.description}>
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {dojoKun.precepts.map((p) => (
              <li key={p.id} className="glass lift flex flex-col rounded-2xl p-5 lg:items-center lg:text-center">
                <p
                  lang="ja"
                  className="kanji text-xl leading-relaxed text-sumi-900 lg:h-64 lg:text-2xl lg:[writing-mode:vertical-rl] dark:text-washi-50"
                >
                  {p.japanese}
                </p>
                <p className="mt-4 text-xs italic text-muted-foreground">{p.romaji}</p>
                <p className="mt-2 font-serif font-semibold leading-snug">{p.translation}</p>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground lg:text-left">{p.explanation}</p>
              </li>
            ))}
          </ol>
        </Section>

        <Section id="niju-kun" title={preceptSetLabel.nijuKun.name} kanji={preceptSetLabel.nijuKun.kanji} lead={preceptSetLabel.nijuKun.description}>
          <Accordion className="glass rounded-2xl px-5">
            {nijuKun.precepts.map((p) => (
              <AccordionItem key={p.id} value={p.id}>
                <AccordionTrigger className="gap-4 py-4 hover:no-underline">
                  <span className="flex items-baseline gap-4 text-left">
                    <span className="w-6 shrink-0 font-mono text-sm text-shu-500 tabular-nums">{p.number}</span>
                    <span>
                      <span className="block font-serif text-base font-semibold">{p.translation}</span>
                      <span lang="ja" className="kanji block text-sm font-normal text-muted-foreground">
                        {p.japanese}
                      </span>
                    </span>
                  </span>
                </AccordionTrigger>
                <AccordionContent className="pl-10">
                  <p className="text-xs italic text-muted-foreground">{p.romaji}</p>
                  <p className="mt-2 leading-relaxed">{p.explanation}</p>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Section>

        <CitationList citations={citations} status={reviewStatus} />
      </div>
    </>
  );
}
