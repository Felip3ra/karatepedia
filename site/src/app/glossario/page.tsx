import type { Metadata } from "next";
import { CitationList } from "@/components/content/citation-list";
import { PageHero } from "@/components/content/page-hero";
import { GlossaryBrowser } from "@/components/glossary/glossary-browser";
import { getGlossary } from "@/lib/content";

export const metadata: Metadata = {
  title: "Glossário",
  description: "Os termos do karatê em japonês: dojo, comandos, contagem, direções, conceitos e treino, com kanji e tradução.",
};

export default async function GlossaryPage() {
  const glossary = await getGlossary();

  return (
    <>
      <PageHero
        eyebrow="用語 · Yōgo"
        title="Glossário"
        watermark="語"
        description="O vocabulário que se ouve no dojo, com a escrita japonesa, a leitura e o significado."
      />
      <div className="container-page space-y-14 py-12">
        <GlossaryBrowser categories={glossary.categories} />
        <CitationList citations={glossary.citations} status={glossary.reviewStatus} />
      </div>
    </>
  );
}
