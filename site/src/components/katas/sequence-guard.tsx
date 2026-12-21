"use client";

import { EyeIcon } from "lucide-react";
import { useState, type ReactNode } from "react";
import { DEFAULT_PREFS, PLAYER_PREFS_KEY, type PlayerPrefs } from "@/components/katas/embusen-player";
import { Button } from "@/components/ui/button";
import { useLocalStorage } from "@/lib/use-local-storage";

/** No modo memorizar, a lista completa de movimentos fica recolhida para não entregar as respostas. */
export function SequenceGuard({ children }: { children: ReactNode }) {
  const [prefs] = useLocalStorage<PlayerPrefs>(PLAYER_PREFS_KEY, DEFAULT_PREFS);
  const [opened, setOpened] = useState(false);
  if (!prefs.memorize || opened) return children;
  return (
    <div className="glass flex flex-wrap items-center justify-between gap-3 rounded-2xl p-5 text-sm text-muted-foreground">
      A lista de movimentos está recolhida enquanto o modo memorizar estiver ligado.
      <Button variant="outline" size="sm" onClick={() => setOpened(true)}>
        <EyeIcon />
        Mostrar a lista
      </Button>
    </div>
  );
}
