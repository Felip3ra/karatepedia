import Link from "next/link";
import type { HistoryEvent } from "@/domain/heritage/heritage";
import type { Ref } from "@/application/use-cases/shared";
import { Callout } from "@/components/content/callout";

export interface TimelineEvent extends HistoryEvent {
  readonly master?: Ref | null;
  readonly style?: Ref | null;
}

/** Linha do tempo vertical: o ano à esquerda, o fato à direita, com links para mestres e estilos. */
export function Timeline({ events }: { events: readonly TimelineEvent[] }) {
  return (
    <ol className="relative space-y-6 border-l-2 border-shu-500/25 pl-6 sm:ml-20 sm:pl-8">
      {events.map((e) => (
        <li key={e.id} id={`evento-${e.id}`} className="relative scroll-mt-24">
          <span aria-hidden className="absolute -left-[1.95rem] top-1.5 size-3.5 rounded-full border-2 border-shu-500 bg-background sm:-left-[2.45rem]" />
          <p className="font-mono text-sm font-semibold tabular-nums text-shu-600 sm:absolute sm:-left-[8.25rem] sm:top-0.5 sm:w-20 sm:text-right dark:text-shu-400">
            {e.year}
          </p>
          <div className="glass lift rounded-xl p-4">
            <h3 className="font-serif text-lg font-semibold leading-snug">{e.title}</h3>
            {e.dateLabel && <p className="text-xs text-muted-foreground">{e.dateLabel}</p>}
            <p className="mt-2 text-sm leading-relaxed">{e.description}</p>
            {(e.master || e.style) && (
              <p className="mt-3 flex flex-wrap gap-2 text-xs">
                {e.master && (
                  <Link href={`/mestres/${e.master.slug}`} className="rounded-full bg-muted px-2.5 py-1 hover:bg-shu-500/10 hover:text-shu-600 dark:hover:text-shu-400">
                    師 {e.master.name}
                  </Link>
                )}
                {e.style && (
                  <Link href={`/estilos/${e.style.slug}`} className="rounded-full bg-muted px-2.5 py-1 hover:bg-shu-500/10 hover:text-shu-600 dark:hover:text-shu-400">
                    流 {e.style.name}
                  </Link>
                )}
              </p>
            )}
            {e.note && (
              <div className="mt-3">
                <Callout kind="check">{e.note}</Callout>
              </div>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}
