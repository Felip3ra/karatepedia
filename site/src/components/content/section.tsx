import type { ReactNode } from "react";

/** Seção com título âncora (para o índice "Nesta página") e uma linha de apoio opcional. */
export function Section({ id, title, kanji, lead, children }: { id: string; title: string; kanji?: string; lead?: ReactNode; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="scroll-mt-24">
      <h2 id={id} className="section-title flex items-baseline gap-3 scroll-mt-24">
        {kanji && (
          <span className="kanji text-shu-500" lang="ja">
            {kanji}
          </span>
        )}
        {title}
      </h2>
      {lead && <p className="mt-2 max-w-3xl text-muted-foreground">{lead}</p>}
      <div className="mt-6">{children}</div>
    </section>
  );
}
