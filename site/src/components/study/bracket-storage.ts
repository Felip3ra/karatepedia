"use client";

import type { Bracket } from "@/domain/competition/bracket";
import { useLocalStorage } from "@/lib/use-local-storage";

/** A chave do torneio fica só neste navegador, como o placar. */
export const BRACKET_KEY = "karatepedia:chave";

export function useBracket() {
  return useLocalStorage<Bracket | null>(BRACKET_KEY, null);
}
