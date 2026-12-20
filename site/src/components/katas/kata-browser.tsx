"use client";

import { ListOrderedIcon, PlayIcon, SearchIcon } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { KataCatalog } from "@/application/use-cases/katas";
import { normalizeText } from "@/domain/shared/values";
import { Input } from "@/components/ui/input";
import { kataGroupLabel } from "@/lib/labels";
import { cn } from "@/lib/utils";

/** Catálogo de katas com filtro por estilo e busca pelo nome (romaji, kanji ou tradução). */
export function KataBrowser({ catalog }: { catalog: KataCatalog }) {
  const [style, setStyle] = useState("shotokan");
  const [query, setQuery] = useState("");

  const groups = useMemo(() => {
    const q = normalizeText(query);
    return catalog.groups
      .map((g) => ({
        ...g,
        katas: g.katas.filter(
          (k) =>
            (style === "" || k.styleSlug === style) &&
            (q === "" || normalizeText(`${k.name.romaji} ${k.name.kanji} ${k.name.translation}`).includes(q)),
        ),
      }))
      .filter((g) => g.katas.length > 0);
  }, [catalog, style, query]);

  const styles = [{ slug: "", name: "Todos" }, ...catalog.styles];

  return (
    <div className="space-y-12">
      <div className="flex flex-col gap-4 md:flex-row md:items-center">
        <div role="tablist" aria-label="Estilo" className="flex flex-wrap gap-2">
          {styles.map((s) => (
            <button
              key={s.slug}
              role="tab"
              aria-selected={style === s.slug}
              onClick={() => setStyle(s.slug)}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
                style === s.slug
                  ? "border-shu-500 bg-shu-500 text-white shadow-md shadow-shu-500/20"
                  : "border-border bg-card text-muted-foreground hover:border-shu-400 hover:text-foreground",
              )}
            >
              {s.name}
            </button>
          ))}
        </div>
        <label className="relative md:ml-auto md:w-72">
          <span className="sr-only">Buscar kata</span>
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar kata…" className="h-10 pl-9" />
        </label>
      </div>

      {groups.length === 0 && <p className="py-16 text-center text-muted-foreground">Nenhuma kata encontrada.</p>}

      {groups.map((g) => (
        <section key={g.group} aria-labelledby={`grupo-${g.group}`}>
          <div className="flex items-baseline gap-3">
            <span className="kanji text-2xl text-shu-500">{kataGroupLabel[g.group].kanji}</span>
            <h2 id={`grupo-${g.group}`} className="section-title">
              {kataGroupLabel[g.group].name}
            </h2>
            <span className="text-sm text-muted-foreground">{g.katas.length}</span>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">{kataGroupLabel[g.group].description}</p>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {g.katas.map((k) => (
              <li key={k.slug}>
                <Link href={`/katas/${k.slug}`} className="glass lift group flex h-full items-start gap-4 rounded-2xl p-5">
                  <span
                    lang="ja"
                    className={cn(
                      "kanji flex h-14 min-w-14 shrink-0 items-center justify-center rounded-xl bg-shu-500/10 px-2 leading-tight text-shu-600 transition-colors group-hover:bg-shu-500 group-hover:text-white dark:text-shu-400",
                      k.name.kanji.length <= 2 ? "text-xl" : k.name.kanji.length <= 4 ? "text-base" : "text-sm",
                    )}
                  >
                    {k.name.kanji}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{k.name.romaji}</span>
                    <span className="block truncate text-sm italic text-muted-foreground">{k.name.translation}</span>
                    <span className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                      <span>{k.movementCount} movimentos</span>
                      {style === "" && <span>{k.styleName}</span>}
                      {k.hasStepByStep && (
                        <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                          <ListOrderedIcon className="size-3.5" /> passo a passo
                        </span>
                      )}
                      {k.hasVideo && (
                        <span className="inline-flex items-center gap-1 text-shu-600 dark:text-shu-400">
                          <PlayIcon className="size-3.5" /> vídeo
                        </span>
                      )}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
