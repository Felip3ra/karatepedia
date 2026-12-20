import { BookOpenIcon, ExternalLinkIcon } from "lucide-react";
import type { CitationView } from "@/application/citations";
import type { ReviewStatus } from "@/domain/shared/review-status";
import { sourceKindLabel } from "@/lib/labels";
import { ReviewBadge } from "./review-badge";

/** Lista numerada de referências, com o estado de revisão do conteúdo. */
export function CitationList({ citations, status }: { citations: readonly CitationView[]; status: ReviewStatus }) {
  if (citations.length === 0) return null;

  return (
    <section aria-labelledby="referencias-titulo" id="referencias" className="glass scroll-mt-24 rounded-2xl p-6">
      <div className="flex flex-wrap items-center gap-3">
        <BookOpenIcon className="size-5 text-shu-500" aria-hidden />
        <h2 id="referencias-titulo" className="text-lg font-semibold">
          Referências
        </h2>
        <ReviewBadge status={status} />
      </div>
      <ol className="mt-4 space-y-3 text-sm">
        {citations.map((c) => (
          <li key={`${c.source.id}-${c.number}`} className="flex gap-3">
            <span className="mt-0.5 font-mono text-xs text-shu-600 dark:text-shu-400">[{c.number}]</span>
            <div className="leading-relaxed">
              <span className="text-muted-foreground">{c.source.author}. </span>
              {c.source.url ? (
                <a
                  href={c.source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium underline-offset-4 hover:text-shu-600 hover:underline dark:hover:text-shu-400"
                >
                  <cite className="not-italic">{c.source.title}</cite>
                  <ExternalLinkIcon className="size-3" aria-hidden />
                </a>
              ) : (
                <cite className="font-medium not-italic">{c.source.title}</cite>
              )}
              <span className="text-muted-foreground">
                {c.source.year ? `, ${c.source.year}` : ""}
                {c.locator ? `, ${c.locator}` : ""}.
              </span>
              <span className="ml-2 text-xs text-muted-foreground/70">{sourceKindLabel[c.source.kind]}</span>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
