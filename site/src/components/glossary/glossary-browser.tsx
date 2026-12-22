"use client";

import { SearchIcon } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { GlossaryCategoryView } from "@/application/use-cases/glossary";
import { normalizeText } from "@/domain/shared/values";
import { Input } from "@/components/ui/input";
import { glossaryCategoryLabel } from "@/lib/labels";
import { isAvailable } from "@/lib/navigation";
import { SpeakButton } from "@/components/content/speak-button";

/** Glossário com busca instantânea por termo, kanji, tradução ou definição. */
export function GlossaryBrowser({ categories }: { categories: readonly GlossaryCategoryView[] }) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = normalizeText(query);
    if (!q) return categories;
    return categories
      .map((c) => ({
        ...c,
        terms: c.terms.filter((t) =>
          normalizeText(`${t.term.romaji} ${t.term.kanji} ${t.term.translation} ${t.definition}`).includes(q),
        ),
      }))
      .filter((c) => c.terms.length > 0);
  }, [categories, query]);

  return (
    <div className="space-y-12">
      <div className="flex flex-col gap-4 md:flex-row md:items-center">
        <nav aria-label="Categorias" className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <a
              key={c.category}
              href={`#${c.category}`}
              className="glass inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors hover:border-shu-400"
            >
              <span className="kanji text-shu-500">{glossaryCategoryLabel[c.category].kanji}</span>
              {glossaryCategoryLabel[c.category].name}
            </a>
          ))}
        </nav>
        <label className="relative md:ml-auto md:w-72">
          <span className="sr-only">Buscar termo</span>
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar termo…" className="h-10 pl-9" />
        </label>
      </div>

      {filtered.length === 0 && <p className="py-16 text-center text-muted-foreground">Nenhum termo encontrado.</p>}

      {filtered.map((c) => (
        <section key={c.category} id={c.category} aria-labelledby={`g-${c.category}`}>
          <div className="flex items-baseline gap-3">
            <span className="kanji text-2xl text-shu-500">{glossaryCategoryLabel[c.category].kanji}</span>
            <h2 id={`g-${c.category}`} className="section-title">
              {glossaryCategoryLabel[c.category].name}
            </h2>
            <span className="text-sm text-muted-foreground">{c.terms.length}</span>
          </div>
          <dl className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {c.terms.map((t) => (
              <div key={t.slug} id={t.slug} className="glass rounded-2xl p-5 target:ring-2 target:ring-shu-400">
                <dt className="flex items-start justify-between gap-3">
                  <span>
                    <span className="flex items-center gap-1 font-semibold">
                      {t.term.romaji}
                      <SpeakButton romaji={t.term.romaji} />
                    </span>
                    <span className="block text-sm italic text-shu-600 dark:text-shu-400">{t.term.translation}</span>
                  </span>
                  <span className="kanji text-2xl" lang="ja">
                    {t.term.kanji}
                  </span>
                </dt>
                <dd className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {t.definition}
                  {t.seeAlso && isAvailable(t.seeAlso) && (
                    <Link href={t.seeAlso} className="mt-2 block text-xs font-semibold text-shu-600 hover:underline dark:text-shu-400">
                      Saiba mais →
                    </Link>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  );
}
