import type { Metadata } from "next";
import type { PhilosophyTopic } from "@/domain/heritage/heritage";
import { CitationList } from "@/components/content/citation-list";
import { PageHero } from "@/components/content/page-hero";
import { Section } from "@/components/content/section";
import { SpeakButton } from "@/components/content/speak-button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { getPhilosophy } from "@/lib/content";
import { philosophyTopicKindLabel, preceptSetLabel } from "@/lib/labels";

export const metadata: Metadata = {
  title: "Filosofia",
  description:
    "O nome karatê-dō, os conceitos do caminho (zanshin, mushin, shu-ha-ri), a etiqueta do dojo e os preceitos: Dōjō kun, os vinte princípios de Funakoshi e a carta de Itosu de 1908.",
};

export default async function PhilosophyPage() {
  const { sets, topics, citations, reviewStatus } = await getPhilosophy();
  const [dojoKun, nijuKun, itosu] = sets;
  const topicsOf = (kind: PhilosophyTopic["kind"]) => topics.find((g) => g.kind === kind)?.topics ?? [];
  const nav = [
    { id: "nome", label: philosophyTopicKindLabel.name.name },
    { id: "budo", label: "Budō" },
    { id: "dojo-kun", label: preceptSetLabel.dojoKun.name },
    { id: "niju-kun", label: preceptSetLabel.nijuKun.name },
    { id: "itosu", label: "Preceitos de Itosu" },
    { id: "conceitos", label: philosophyTopicKindLabel.concept.name },
    { id: "etiqueta", label: philosophyTopicKindLabel.etiquette.name },
  ];

  return (
    <>
      <PageHero
        eyebrow="道 · Dō"
        title="Filosofia"
        watermark="道"
        description="O “dō” de karatê-dō é caminho: a técnica a serviço da formação da pessoa. Aqui estão o sentido do nome, os conceitos do treino, a etiqueta do dojo e os preceitos que os mestres deixaram."
      />
      <div className="container-page space-y-16 py-12">
        <nav aria-label="Seções da página" className="flex flex-wrap gap-2">
          {nav.map((n) => (
            <a key={n.id} href={`#${n.id}`} className="glass lift inline-flex items-center rounded-xl px-3 py-1.5 text-sm">
              {n.label}
            </a>
          ))}
        </nav>

        <TopicSection id="nome" kind="name" topics={topicsOf("name")} />
        <TopicSection id="budo" kind="budo" topics={topicsOf("budo")} />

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
                <p className="mt-4 text-xs italic text-muted-foreground">
                  {p.romaji}
                  <SpeakButton romaji={p.romaji} className="ml-1 align-middle not-italic" />
                </p>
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
                  <p className="text-xs italic text-muted-foreground">
                    {p.romaji}
                    <SpeakButton romaji={p.romaji} className="ml-1 align-middle not-italic" />
                  </p>
                  <p className="mt-2 leading-relaxed">{p.explanation}</p>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Section>

        <Section id="itosu" title={preceptSetLabel.itosu.name} kanji={preceptSetLabel.itosu.kanji} lead={preceptSetLabel.itosu.description}>
          <p className="mb-4 max-w-3xl text-sm leading-relaxed text-muted-foreground">
            Itosu abre a carta dizendo que o karatê não vem do confucionismo nem do budismo, e que chegou da China em duas linhas, Shōrin e Shōrei, que
            devem ser preservadas sem enfeites. O texto japonês abaixo é o original de 1908, em domínio público; as explicações são um resumo nosso.
          </p>
          <Accordion className="glass rounded-2xl px-5">
            {itosu.precepts.map((p) => (
              <AccordionItem key={p.id} value={p.id}>
                <AccordionTrigger className="gap-4 py-4 hover:no-underline">
                  <span className="flex items-baseline gap-4 text-left">
                    <span className="w-6 shrink-0 font-mono text-sm text-shu-500 tabular-nums">{p.number}</span>
                    <span className="block font-serif text-base font-semibold">{p.translation}</span>
                  </span>
                </AccordionTrigger>
                <AccordionContent className="pl-10">
                  <p className="leading-relaxed">{p.explanation}</p>
                  <p lang="ja" className="kanji mt-3 text-sm leading-relaxed text-muted-foreground">
                    {p.japanese}
                  </p>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Section>

        <TopicSection id="conceitos" kind="concept" topics={topicsOf("concept")} />
        <TopicSection id="etiqueta" kind="etiquette" topics={topicsOf("etiquette")} />

        <CitationList citations={citations} status={reviewStatus} />
      </div>
    </>
  );
}

function TopicSection({ id, kind, topics }: { id: string; kind: PhilosophyTopic["kind"]; topics: readonly PhilosophyTopic[] }) {
  if (topics.length === 0) return null;
  const label = philosophyTopicKindLabel[kind];
  return (
    <Section id={id} title={label.name} kanji={label.kanji} lead={label.description}>
      <div className="grid gap-4 lg:grid-cols-2">
        {topics.map((t) => (
          <article key={t.id} id={t.slug} className="glass scroll-mt-24 rounded-2xl p-6">
            <header className="flex items-baseline gap-3">
              <span lang="ja" className="kanji text-2xl text-shu-500">
                {t.term.kanji}
              </span>
              <span>
                <span className="block font-serif text-lg font-semibold">{t.term.romaji}</span>
                <span className="block text-xs text-muted-foreground">{t.term.translation}</span>
              </span>
              {kind !== "budo" && kind !== "name" && <SpeakButton romaji={t.term.romaji} className="ml-auto" />}
            </header>
            <p className="mt-3 font-medium leading-relaxed">{t.summary}</p>
            <div className="mt-3 space-y-3 text-sm leading-relaxed text-muted-foreground">
              {t.paragraphs.map((paragraph) => (
                <p key={paragraph.slice(0, 32)}>{paragraph}</p>
              ))}
            </div>
          </article>
        ))}
      </div>
    </Section>
  );
}
