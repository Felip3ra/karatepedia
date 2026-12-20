import { CheckIcon } from "lucide-react";
import type { Metadata } from "next";
import { Callout } from "@/components/content/callout";
import { CitationList } from "@/components/content/citation-list";
import { PageHero } from "@/components/content/page-hero";
import { Section } from "@/components/content/section";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getCompetitionRules } from "@/lib/content";
import { ruleBookLabel, ruleTopicLabel } from "@/lib/labels";

export const metadata: Metadata = {
  title: "Regras de competição",
  description: "Os regulamentos de kumite e kata da WKF e da JKA, resumidos por assunto, e as diferenças entre os dois lado a lado.",
};

export default async function RulesPage() {
  const { books, comparisons, citations, reviewStatus } = await getCompetitionRules();

  return (
    <>
      <PageHero
        eyebrow="試合 · Shiai"
        title="Regras de competição"
        watermark="試"
        description="Dois regulamentos convivem: o da WKF, por pontos, usado nos Jogos Olímpicos, e o da JKA, o shobu ippon tradicional. Resumos em linguagem simples; o texto oficial manda."
      >
        <nav aria-label="Regulamentos" className="flex flex-wrap gap-2">
          {books.map(({ book }) => (
            <a key={book} href={`#${book}`} className="glass lift rounded-xl px-3 py-1.5 text-sm font-medium">
              {ruleBookLabel[book].name}
            </a>
          ))}
          <a href="#comparacao" className="glass lift rounded-xl px-3 py-1.5 text-sm font-medium">
            WKF × JKA
          </a>
        </nav>
      </PageHero>
      <div className="container-page space-y-16 py-12">
        {books.map(({ book, topics }) => (
          <Section key={book} id={book} title={`Regulamento ${ruleBookLabel[book].name}`} lead={ruleBookLabel[book].description}>
            <div className="space-y-10">
              {topics.map(({ topic, rules }) => (
                <div key={topic}>
                  <h3 className="flex items-baseline gap-2 font-serif text-xl font-semibold">
                    <span className="kanji text-shu-500" lang="ja">
                      {ruleTopicLabel[topic].kanji}
                    </span>
                    {ruleTopicLabel[topic].name}
                  </h3>
                  <div className="mt-4 grid gap-4 lg:grid-cols-2">
                    {rules.map((r) => (
                      <article key={r.slug} id={r.slug} className="glass scroll-mt-24 rounded-2xl p-5 target:ring-2 target:ring-shu-500">
                        <h4 className="font-semibold">{r.title}</h4>
                        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{r.summary}</p>
                        <ul className="mt-3 space-y-1.5 text-sm">
                          {r.points.map((p) => (
                            <li key={p} className="flex gap-2 leading-relaxed">
                              <CheckIcon className="mt-0.5 size-4 shrink-0 text-shu-500" aria-hidden />
                              {p}
                            </li>
                          ))}
                        </ul>
                        {r.note && (
                          <div className="mt-3">
                            <Callout kind="check">{r.note}</Callout>
                          </div>
                        )}
                      </article>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Section>
        ))}

        <Section id="comparacao" title="WKF × JKA" kanji="比" lead="O mesmo assunto nos dois regulamentos.">
          <div className="glass overflow-hidden rounded-2xl">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-40">Aspecto</TableHead>
                  <TableHead>WKF</TableHead>
                  <TableHead>JKA</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {comparisons.map((c) => (
                  <TableRow key={c.id} className="align-top">
                    <TableCell className="font-semibold whitespace-normal">{c.aspect}</TableCell>
                    <TableCell className="whitespace-normal leading-relaxed">{c.wkf}</TableCell>
                    <TableCell className="whitespace-normal leading-relaxed">{c.jka}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Section>

        <CitationList citations={citations} status={reviewStatus} />
      </div>
    </>
  );
}
