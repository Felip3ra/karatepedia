"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

const EVENT = "karatepedia:storage";

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(EVENT, onChange);
  };
}

/**
 * Estado guardado no navegador (localStorage), sincronizado entre abas.
 * No servidor e na primeira pintura vale o padrão; `ready` diz quando o valor salvo já foi lido.
 * Nada disso sai do aparelho de quem usa.
 */
export function useLocalStorage<T>(key: string, fallback: T): readonly [T, (update: (previous: T) => T) => void, boolean] {
  const raw = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(key),
    () => undefined,
  );

  const value = useMemo(() => {
    if (raw == null) return fallback;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
    // O padrão é constante para cada uso; só o texto salvo importa.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [raw]);

  const update = useCallback(
    (next: (previous: T) => T) => {
      const current = (() => {
        try {
          const saved = localStorage.getItem(key);
          return saved == null ? fallback : (JSON.parse(saved) as T);
        } catch {
          return fallback;
        }
      })();
      localStorage.setItem(key, JSON.stringify(next(current)));
      window.dispatchEvent(new Event(EVENT));
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key],
  );

  return [value, update, raw !== undefined] as const;
}
