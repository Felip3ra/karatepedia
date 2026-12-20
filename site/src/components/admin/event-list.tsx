import { CheckCircle2Icon, PencilIcon, SendIcon, Undo2Icon } from "lucide-react";
import Link from "next/link";
import type { EditorialAction, EditorialEvent } from "@/domain/editorial/editorial";
import { contentTypeLabel, editorialActionLabel } from "@/lib/labels";
import { cn } from "@/lib/utils";

const icons: Record<EditorialAction, { icon: typeof SendIcon; className: string }> = {
  submitted: { icon: SendIcon, className: "bg-sky-500/10 text-sky-700 dark:text-sky-300" },
  approved: { icon: CheckCircle2Icon, className: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" },
  changesRequested: { icon: Undo2Icon, className: "bg-amber-500/10 text-amber-800 dark:text-amber-300" },
  edited: { icon: PencilIcon, className: "bg-muted text-muted-foreground" },
};

const dateFormat = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short", timeZone: "America/Sao_Paulo" });

/** Linha do tempo de decisões editoriais. */
export function EventList({ events, showContent = true }: { events: readonly EditorialEvent[]; showContent?: boolean }) {
  if (events.length === 0) return <p className="text-sm text-muted-foreground">Nenhuma decisão registrada ainda.</p>;
  return (
    <ol className="space-y-3">
      {events.map((e) => {
        const { icon: Icon, className } = icons[e.action];
        return (
          <li key={e.id} className="glass flex gap-3 rounded-2xl p-4">
            <span className={cn("grid size-8 shrink-0 place-items-center rounded-full", className)}>
              <Icon className="size-4" aria-hidden />
            </span>
            <div className="min-w-0 flex-1 text-sm">
              <p>
                <span className="font-medium">{editorialActionLabel[e.action]}</span>
                {showContent && (
                  <>
                    {" · "}
                    <Link href={`/admin/revisao/${e.contentType}/${e.contentId}`} className="hover:underline">
                      {e.contentTitle}
                    </Link>{" "}
                    <span className="text-muted-foreground">({contentTypeLabel[e.contentType]})</span>
                  </>
                )}
              </p>
              <p className="text-xs text-muted-foreground">
                {e.userName} · <time dateTime={e.at.toISOString()}>{dateFormat.format(e.at)}</time>
              </p>
              {e.comment && <p className="mt-2 whitespace-pre-line leading-relaxed">{e.comment}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
