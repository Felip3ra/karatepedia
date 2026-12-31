import Link from "next/link";
import type { MovementView } from "@/application/use-cases/katas";
import { ReportError } from "@/components/review/report-error";
import { levelLabel, sideLabel } from "@/lib/labels";
import { cn } from "@/lib/utils";

export function MovementList({ kata, movements }: { kata: { slug: string; name: string }; movements: readonly MovementView[] }) {
  return (
    <ol className="relative space-y-3 before:absolute before:bottom-4 before:left-[1.15rem] before:top-4 before:w-px before:bg-border">
      {movements.map((m) => (
        <li key={m.number} id={`movimento-${m.number}`} className="relative flex scroll-mt-24 gap-4">
          <span
            className={cn(
              "z-10 flex size-9 shrink-0 items-center justify-center rounded-full border text-sm font-bold tabular-nums",
              m.isKiai ? "border-shu-500 bg-shu-500 text-white shadow-md shadow-shu-500/30" : "border-border bg-background",
            )}
          >
            {m.number}
          </span>
          <div className="glass flex-1 rounded-xl px-4 py-3">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              {m.technique ? (
                <Link href={`/tecnicas/${m.technique.slug}`} className="font-semibold hover:text-shu-600 hover:underline dark:hover:text-shu-400">
                  {m.technique.name}
                </Link>
              ) : (
                <span className="font-semibold">—</span>
              )}
              {m.stance && m.stance.slug !== m.technique?.slug && (
                <>
                  <span className="text-muted-foreground">em</span>
                  <Link href={`/tecnicas/${m.stance.slug}`} className="hover:text-shu-600 hover:underline dark:hover:text-shu-400">
                    {m.stance.name}
                  </Link>
                </>
              )}
              {m.isKiai && <span className="rounded-full bg-shu-500/10 px-2 py-0.5 text-xs font-bold text-shu-600 dark:text-shu-400">Kiai!</span>}
              <span className="ml-auto flex items-center gap-2 text-xs text-muted-foreground">
                {sideLabel[m.side] && <span>{sideLabel[m.side]}</span>}
                {levelLabel[m.level] && <span>{levelLabel[m.level]}</span>}
                <span className="font-mono">{m.facing}</span>
                <ReportError compact type="kata" slug={kata.slug} movement={m.number} label={`${kata.name}, movimento ${m.number}`} />
              </span>
            </div>
            {m.notes && <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{m.notes}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}
