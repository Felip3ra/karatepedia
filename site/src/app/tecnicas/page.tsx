import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/content/page-hero";
import { getTechniqueCatalog } from "@/lib/content";
import { techniqueCategoryLabel } from "@/lib/labels";

export const metadata: Metadata = {
  title: "Técnicas",
  description: "Bases, guardas, socos, golpes, defesas e chutes do Shotokan: execução passo a passo e erros comuns.",
};

export default async function TechniquesPage() {
  const categories = await getTechniqueCatalog();

  return (
    <>
      <PageHero
        eyebrow="技 · Waza"
        title="Técnicas"
        watermark="技"
        description="Cada técnica com o que ela é, como executar e os erros mais comuns, citando os manuais."
      >
        <nav aria-label="Categorias" className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <a
              key={c.category}
              href={`#${c.category}`}
              className="glass inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors hover:border-shu-400"
            >
              <span className="kanji text-shu-500">{techniqueCategoryLabel[c.category].kanji}</span>
              {techniqueCategoryLabel[c.category].name}
              <span className="text-xs text-muted-foreground">{c.techniques.length}</span>
            </a>
          ))}
        </nav>
      </PageHero>

      <div className="container-page space-y-16 py-12">
        {categories.map((c) => (
          <section key={c.category} id={c.category} aria-labelledby={`t-${c.category}`}>
            <div className="flex items-baseline gap-3">
              <span className="kanji text-2xl text-shu-500">{techniqueCategoryLabel[c.category].kanji}</span>
              <h2 id={`t-${c.category}`} className="section-title">
                {techniqueCategoryLabel[c.category].name}
              </h2>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">{techniqueCategoryLabel[c.category].description}</p>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {c.techniques.map((t) => (
                <li key={t.slug}>
                  <Link href={`/tecnicas/${t.slug}`} className="glass lift group flex h-full flex-col rounded-2xl p-5">
                    <span className="flex items-start justify-between gap-3">
                      <span>
                        <span className="block font-semibold">{t.name.romaji}</span>
                        <span className="block text-sm italic text-muted-foreground">{t.name.translation}</span>
                      </span>
                      <span className="kanji text-xl text-sumi-700 dark:text-washi-200" lang="ja">
                        {t.name.kanji}
                      </span>
                    </span>
                    <span className="mt-3 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{t.summary}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
