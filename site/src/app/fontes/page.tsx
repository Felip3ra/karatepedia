import { ExternalLinkIcon } from "lucide-react";
import type { Metadata } from "next";
import { PageHero } from "@/components/content/page-hero";
import { Section } from "@/components/content/section";
import { getSources } from "@/lib/content";
import { reliabilityLabel, sourceKindLabel } from "@/lib/labels";

export const metadata: Metadata = {
  title: "Fontes",
  description: "Todas as fontes usadas no Karatepedia: livros dos mestres, documentos oficiais da JKA e da WKF, e pesquisas históricas.",
};

const reliabilityTitle = {
  primary: "Fontes primárias",
  technicalReference: "Referências técnicas",
  historical: "Pesquisa histórica",
  complementary: "Complementares",
} as const;

export default async function SourcesPage() {
  const { groups } = await getSources();

  return (
    <>
      <PageHero
        eyebrow="典拠 · Tenkyo"
        title="Fontes"
        watermark="典"
        description="Tudo o que o site afirma vem de uma destas fontes. Livros são só citados: os textos do site são escritos com palavras próprias, e nenhuma página ou foto de livro é reproduzida."
      />
      <div className="container-page space-y-16 py-12">
        {groups.map(({ reliability, sources }) => (
          <Section key={reliability} id={reliability} title={reliabilityTitle[reliability]} lead={reliabilityLabel[reliability]}>
            <ul className="grid gap-4 md:grid-cols-2">
              {sources.map((s) => (
                <li key={s.id} className="glass rounded-2xl p-5">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-serif text-lg font-semibold leading-snug">
                      {s.url ? (
                        <a href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-baseline gap-1.5 hover:text-shu-600 hover:underline dark:hover:text-shu-400">
                          <cite className="not-italic">{s.title}</cite>
                          <ExternalLinkIcon className="size-3.5 shrink-0" aria-label="(abre em outra aba)" />
                        </a>
                      ) : (
                        <cite className="not-italic">{s.title}</cite>
                      )}
                    </h3>
                    <span className="shrink-0 rounded-full bg-muted px-2.5 py-0.5 text-xs">{sourceKindLabel[s.kind]}</span>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {s.author}
                    {s.publisher ? `, ${s.publisher}` : ""}
                    {s.year ? `, ${s.year}` : ""}
                  </p>
                  {s.notes && <p className="mt-3 text-sm leading-relaxed">{s.notes}</p>}
                </li>
              ))}
            </ul>
          </Section>
        ))}
      </div>
    </>
  );
}
