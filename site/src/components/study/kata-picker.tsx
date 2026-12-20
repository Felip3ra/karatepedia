"use client";

import { PlusIcon, SlidersHorizontalIcon, XIcon } from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";
import type { RouletteKata } from "@/application/use-cases/study";
import { KATA_GROUPS } from "@/domain/katas/kata";
import {
  addCustomKata,
  coverage,
  customSlug,
  MAX_CUSTOM_NAME,
  removeCustomKata,
  setSelected,
  type RouletteSelection,
} from "@/domain/study/roulette-selection";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { kataGroupLabel } from "@/lib/labels";
import { cn } from "@/lib/utils";

interface KataPickerProps {
  readonly katas: readonly RouletteKata[];
  readonly selection: RouletteSelection;
  readonly onChange: (next: RouletteSelection) => void;
}

/** Caixa de marcar com o estado "algumas" (indeterminado), para grupos e estilos. */
function GroupCheckbox({ state, onToggle, label }: { state: "all" | "some" | "none"; onToggle: () => void; label: string }) {
  return (
    <input
      type="checkbox"
      aria-label={label}
      checked={state === "all"}
      ref={(el) => {
        if (el) el.indeterminate = state === "some";
      }}
      onChange={onToggle}
      className="size-4 accent-[var(--color-shu-500)]"
    />
  );
}

/** Escolher kata por kata o que entra na roleta, de qualquer estilo, e adicionar katas próprias. */
export function KataPicker({ katas, selection, onChange }: KataPickerProps) {
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const marked = useMemo(() => new Set(selection.selected), [selection.selected]);
  const styles = useMemo(() => {
    const byStyle = new Map<string, { name: string; katas: RouletteKata[] }>();
    for (const k of katas) {
      const entry = byStyle.get(k.styleSlug) ?? { name: k.styleName, katas: [] };
      entry.katas.push(k);
      byStyle.set(k.styleSlug, entry);
    }
    return [...byStyle.entries()].map(([slug, v]) => ({ slug, ...v }));
  }, [katas]);
  const allSlugs = useMemo(
    () => [...katas.map((k) => k.slug), ...selection.custom.map((c) => customSlug(c.id))],
    [katas, selection.custom],
  );

  const toggleMany = (slugs: readonly string[]) => onChange(setSelected(selection, slugs, coverage(selection, slugs) !== "all"));

  function add(event: FormEvent) {
    event.preventDefault();
    const result = addCustomKata(
      selection,
      { id: crypto.randomUUID().slice(0, 8), name },
      katas.map((k) => k.name.romaji),
    );
    if (!result.ok) return setError(result.error);
    onChange(result.value);
    setName("");
    setError(null);
  }

  const kataRow = (slug: string, label: string, extra?: React.ReactNode) => (
    <li key={slug}>
      <label className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 hover:bg-muted">
        <input
          type="checkbox"
          checked={marked.has(slug)}
          onChange={() => onChange(setSelected(selection, [slug], !marked.has(slug)))}
          className="size-4 accent-[var(--color-shu-500)]"
        />
        <span className="flex-1">{label}</span>
        {extra}
      </label>
    </li>
  );

  return (
    <Sheet>
      <SheetTrigger render={<Button variant="outline" className="w-full" />}>
        <SlidersHorizontalIcon /> Personalizar a lista
      </SheetTrigger>
      <SheetContent side="right" className="w-full gap-0 sm:max-w-md">
        <SheetHeader className="border-b border-border/60">
          <SheetTitle className="font-serif text-xl">Katas na roleta</SheetTitle>
          <SheetDescription>
            {selection.selected.length} de {allSlugs.length} marcadas. Fica salvo só neste navegador.
          </SheetDescription>
          <div className="flex gap-2 pt-1">
            <Button size="sm" variant="outline" onClick={() => onChange(setSelected(selection, allSlugs, true))}>
              Marcar todas
            </Button>
            <Button size="sm" variant="ghost" onClick={() => onChange(setSelected(selection, allSlugs, false))}>
              Limpar
            </Button>
          </div>
        </SheetHeader>

        <div className="flex-1 space-y-6 overflow-y-auto p-4">
          <section className="space-y-3">
            <h3 className="eyebrow">Minhas katas</h3>
            <p className="text-xs text-muted-foreground">
              Uma kata do seu dojo, de outro estilo ou uma variação que não está no site. Entra na roleta só com o nome.
            </p>
            <form onSubmit={add} className="flex gap-2">
              <Input
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setError(null);
                }}
                maxLength={MAX_CUSTOM_NAME}
                placeholder="Ex.: Taikyoku Shodan"
                aria-label="Nome da kata"
                aria-invalid={!!error}
              />
              <Button type="submit" disabled={!name.trim()}>
                <PlusIcon /> Adicionar
              </Button>
            </form>
            {error && <p className="text-xs text-destructive">{error}</p>}
            {selection.custom.length > 0 && (
              <ul className="text-sm">
                {selection.custom.map((c) =>
                  kataRow(
                    customSlug(c.id),
                    c.name,
                    <Button
                      size="icon-xs"
                      variant="ghost"
                      aria-label={`Apagar ${c.name}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onChange(removeCustomKata(selection, c.id));
                      }}
                    >
                      <XIcon />
                    </Button>,
                  ),
                )}
              </ul>
            )}
          </section>

          {styles.map((style, si) => {
            const slugs = style.katas.map((k) => k.slug);
            const state = coverage(selection, slugs);
            const count = slugs.filter((s) => marked.has(s)).length;
            const groups = KATA_GROUPS.map((g) => ({ group: g, katas: style.katas.filter((k) => k.group === g) })).filter(
              (g) => g.katas.length > 0,
            );
            return (
              <details key={style.slug} open={si === 0} className="group/style rounded-xl border border-border/60">
                <summary className="flex cursor-pointer items-center gap-2.5 px-3 py-2.5 [&::-webkit-details-marker]:hidden">
                  <span onClick={(e) => e.stopPropagation()} className="flex">
                    <GroupCheckbox state={state} onToggle={() => toggleMany(slugs)} label={`Todas de ${style.name}`} />
                  </span>
                  <span className="flex-1 font-medium">{style.name}</span>
                  <span className={cn("text-xs tabular-nums", count ? "text-shu-600 dark:text-shu-400" : "text-muted-foreground")}>
                    {count}/{slugs.length}
                  </span>
                </summary>
                <div className="space-y-3 border-t border-border/60 px-2 py-3">
                  {groups.map(({ group, katas: inGroup }) => {
                    const groupSlugs = inGroup.map((k) => k.slug);
                    return (
                      <div key={group}>
                        {groups.length > 1 && (
                          <label className="flex items-center gap-2.5 px-2 pb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                            <GroupCheckbox
                              state={coverage(selection, groupSlugs)}
                              onToggle={() => toggleMany(groupSlugs)}
                              label={`Todas do grupo ${kataGroupLabel[group].name}`}
                            />
                            {kataGroupLabel[group].name}
                          </label>
                        )}
                        <ul className="text-sm">{inGroup.map((k) => kataRow(k.slug, k.name.romaji))}</ul>
                      </div>
                    );
                  })}
                </div>
              </details>
            );
          })}
        </div>
      </SheetContent>
    </Sheet>
  );
}
