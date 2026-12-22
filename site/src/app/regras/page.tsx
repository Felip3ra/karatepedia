import { CheckIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Callout } from "@/components/content/callout";
import { CitationList } from "@/components/content/citation-list";
import { PageHero } from "@/components/content/page-hero";
import { Section } from "@/components/content/section";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { KataListView } from "@/application/use-cases/reference";
import type { RuleBook } from "@/domain/competition/competition";
import { getCompetitionRules } from "@/lib/content";
import { kataListLevelLabel, ruleBookLabel, ruleTopicLabel } from "@/lib/labels";

export const metadata: Metadata = {
  title: "Regras de competição",
  description: "Os regulamentos de kumite e kata da WKF, da JKA e da WUKF, resumidos por assunto, as listas de katas de competição e as diferenças lado a lado.",
};

export default async function RulesPage() {
  const { books, comparisons, citations, reviewStatus } = await getCompetitionRules();

  return (
    <>
      <PageHero
        eyebrow="試合 · Shiai"
        title="Regras de competição"
        watermark="試"
        description="Cada federação tem o seu regulamento: o da WKF, por pontos, usado nos Jogos Olímpicos; o da JKA, o shōbu ippon tradicional; e o da WUKF, que separa as katas por estilo. Resumos em linguagem simples; o texto oficial manda."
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
        {books.map(({ book, topics, kataLists }) => (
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
              {kataLists.length > 0 && <KataLists book={book} lists={kataLists} />}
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

/** As katas que valem em cada nível, estilo por estilo. As que o site já tem levam à página da kata. */
function KataLists({ book, lists }: { book: RuleBook; lists: readonly KataListView[] }) {
  return (
    <div>
      <h3 id={`katas-${book}`} className="flex scroll-mt-24 items-baseline gap-2 font-serif text-xl font-semibold">
        <span className="kanji text-shu-500" lang="ja">
          表
        </span>
        Lista de katas por estilo
      </h3>
      <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">
        Do arquivo que a WUKF publicou em outubro de 2026 (o cabeçalho traz a data 26/04/2024), só com os estilos que o site cobre. Os nomes seguem a grafia
        do site. Confira a lista do seu campeonato antes de competir.
      </p>
      <div className="mt-4 space-y-4">
        {lists.map((l) => (
          <article key={l.styleSlug} id={`katas-${book}-${l.styleSlug}`} className="glass scroll-mt-24 rounded-2xl p-5 target:ring-2 target:ring-shu-500">
            <h4 className="font-serif text-lg font-semibold">{l.styleName}</h4>
            <dl className="mt-4 grid gap-5 md:grid-cols-3">
              {l.levels.map(({ level, katas }) => (
                <div key={level}>
                  <dt>
                    <span className="font-semibold">{kataListLevelLabel[level].name}</span>{" "}
                    <span className="kanji text-sm text-shu-500" lang="ja">
                      {kataListLevelLabel[level].kanji}
                    </span>
                    <span className="block text-xs text-muted-foreground">{kataListLevelLabel[level].description}</span>
                  </dt>
                  <dd className="mt-2 flex flex-wrap gap-1.5 text-sm">
                    {katas.map((k) =>
                      k.kataSlug ? (
                        <Link key={k.name} href={`/katas/${k.kataSlug}`} className="rounded-lg bg-shu-500/10 px-2 py-1 font-medium text-shu-700 hover:underline dark:text-shu-300">
                          {k.name}
                        </Link>
                      ) : (
                        <span key={k.name} className="rounded-lg bg-muted px-2 py-1 text-muted-foreground">
                          {k.name}
                        </span>
                      ),
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </article>
        ))}
      </div>
    </div>
  );
}
