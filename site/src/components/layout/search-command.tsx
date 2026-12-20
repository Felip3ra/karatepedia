"use client";

import { BookTextIcon, GitBranchIcon, HandIcon, ScrollTextIcon, SearchIcon, UserIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import type { SearchEntry, SearchKind } from "@/application/use-cases/search";
import { normalizeText } from "@/domain/shared/values";
import { Button } from "@/components/ui/button";
import { Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Kbd } from "@/components/ui/kbd";

const groups: readonly { kind: SearchKind; heading: string; icon: typeof SearchIcon }[] = [
  { kind: "kata", heading: "Katas", icon: ScrollTextIcon },
  { kind: "technique", heading: "Técnicas", icon: HandIcon },
  { kind: "style", heading: "Estilos", icon: GitBranchIcon },
  { kind: "master", heading: "Mestres", icon: UserIcon },
  { kind: "glossary", heading: "Glossário", icon: BookTextIcon },
];

/** Todas as palavras da busca precisam aparecer, sem diferenciar acentos ("kokutsu" acha "Kōkutsu-dachi"). */
function matches(value: string, search: string, keywords?: string[]): number {
  const haystack = normalizeText(`${value} ${keywords?.join(" ") ?? ""}`);
  return normalizeText(search)
    .split(" ")
    .every((word) => haystack.includes(word))
    ? 1
    : 0;
}

/** Busca rápida do site (⌘K ou Ctrl+K). O índice só é baixado na primeira vez que a busca abre. */
export function SearchCommand() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [entries, setEntries] = useState<readonly SearchEntry[] | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!open || entries) return;
    fetch("/api/busca")
      .then((r) => r.json() as Promise<SearchEntry[]>)
      .then(setEntries)
      .catch(() => setEntries([]));
  }, [open, entries]);

  const navigate = useCallback(
    (url: string) => {
      setOpen(false);
      router.push(url);
    },
    [router],
  );

  return (
    <>
      <Button
        variant="outline"
        onClick={() => setOpen(true)}
        className="h-9 gap-2 rounded-full px-3 text-muted-foreground sm:w-56 sm:justify-start"
        aria-label="Buscar no Karatepedia"
      >
        <SearchIcon />
        <span className="hidden sm:inline">Buscar…</span>
        <Kbd className="ml-auto hidden sm:inline-flex">Ctrl K</Kbd>
      </Button>
      <CommandDialog open={open} onOpenChange={setOpen} className="sm:max-w-xl" title="Buscar no Karatepedia" description="Katas, técnicas, estilos, mestres e termos do glossário">
        <CommandSearch entries={entries} onSelect={navigate} />
      </CommandDialog>
    </>
  );
}

function CommandSearch({ entries, onSelect }: { entries: readonly SearchEntry[] | null; onSelect: (url: string) => void }) {
  return (
    <Command filter={matches}>
      <CommandInput placeholder="Kata, técnica, mestre ou termo em japonês…" />
      <CommandList className="max-h-[60vh]">
        <CommandEmpty>{entries ? "Nada encontrado." : "Carregando…"}</CommandEmpty>
        {entries &&
          groups.map(({ kind, heading, icon: Icon }) => (
            <CommandGroup key={kind} heading={heading}>
              {entries
                .filter((e) => e.kind === kind)
                .map((e) => (
                  <CommandItem key={e.url} value={`${e.title} ${e.url}`} keywords={[e.kanji, e.subtitle]} onSelect={() => onSelect(e.url)}>
                    <Icon className="text-shu-500" />
                    <span className="font-medium">{e.title}</span>
                    <span className="truncate text-xs italic text-muted-foreground">{e.subtitle}</span>
                    <span className="kanji ml-auto text-sm text-muted-foreground" lang="ja">
                      {e.kanji}
                    </span>
                  </CommandItem>
                ))}
            </CommandGroup>
          ))}
      </CommandList>
    </Command>
  );
}
