"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export interface Heading {
  readonly id: string;
  readonly label: string;
}

/** Índice lateral "Nesta página", que destaca a seção visível enquanto se rola. */
export function OnThisPage({ headings }: { headings: readonly Heading[] }) {
  const [active, setActive] = useState(headings[0]?.id);

  useEffect(() => {
    // A seção ativa é a última cujo título já passou do topo (abaixo do cabeçalho fixo).
    const update = () => {
      const passed = headings.filter((h) => (document.getElementById(h.id)?.getBoundingClientRect().top ?? Infinity) < 140);
      setActive(passed.at(-1)?.id ?? headings[0]?.id);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [headings]);

  if (headings.length < 2) return null;

  return (
    <nav aria-label="Nesta página" className="glass rounded-2xl p-5">
      <p className="eyebrow mb-3">Nesta página</p>
      <ul className="space-y-1 border-l border-border text-sm">
        {headings.map((h) => (
          <li key={h.id}>
            <a
              href={`#${h.id}`}
              aria-current={active === h.id ? "location" : undefined}
              className={cn(
                "-ml-px block border-l-2 py-1 pl-3 transition-colors",
                active === h.id ? "border-shu-500 font-medium text-foreground" : "border-transparent text-muted-foreground hover:text-foreground",
              )}
            >
              {h.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
