"use client";

import { STUDY_DECKS, type StudyDeck } from "@/domain/study/study-card";
import { deckLabel } from "@/lib/labels";
import { cn } from "@/lib/utils";

/** Escolha do baralho, com a contagem de cada um. `null` = todos. */
export function DeckPicker({
  value,
  onChange,
  counts,
  allowAll = false,
}: {
  value: StudyDeck | null;
  onChange: (deck: StudyDeck | null) => void;
  counts: Readonly<Partial<Record<StudyDeck, number>>>;
  allowAll?: boolean;
}) {
  const options: (StudyDeck | null)[] = [...(allowAll ? [null] : []), ...STUDY_DECKS.filter((d) => (counts[d] ?? 0) > 0)];
  return (
    <div role="radiogroup" aria-label="Baralho" className="flex flex-wrap gap-2">
      {options.map((deck) => {
        const selected = deck === value;
        const total = deck ? counts[deck] : Object.values(counts).reduce((a, b) => a + (b ?? 0), 0);
        return (
          <button
            key={deck ?? "todos"}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(deck)}
            className={cn(
              "inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-sm transition-colors",
              selected ? "border-shu-500 bg-shu-500 text-white" : "border-border bg-background/60 hover:border-shu-500/60",
            )}
          >
            <span className="kanji" lang="ja">
              {deck ? deckLabel[deck].kanji : "全"}
            </span>
            {deck ? deckLabel[deck].name : "Todos"}
            <span className={cn("text-xs", selected ? "text-white/80" : "text-muted-foreground")}>{total}</span>
          </button>
        );
      })}
    </div>
  );
}
