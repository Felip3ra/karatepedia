"use client";

import { CheckIcon } from "lucide-react";
import Link from "next/link";
import { useOptimistic, useState, useTransition } from "react";
import { markExamItemAction } from "@/app/graduacao/preparar/actions";
import type { ExamGroup } from "@/application/use-cases/exam-prep";
import { examProgress, type ExamItemKind } from "@/domain/study/exam-prep";
import { cn } from "@/lib/utils";

const groupLabel: Record<ExamItemKind, { title: string; kanji: string; hint: string }> = {
  kata: { title: "Katas", kanji: "形", hint: "As katas que o exame pede nesta graduação." },
  kumite: { title: "Kumite", kanji: "組", hint: "Os ataques do kumite do exame; você defende e contra-ataca." },
  technique: {
    title: "Técnicas das katas",
    kanji: "技",
    hint: "Para estudar: as bases e técnicas que aparecem nas katas acima. Saber o nome e a execução de cada uma ajuda no exame.",
  },
};

type Change = { readonly key: string; readonly done: boolean };

/** Lista de estudo com marcação otimista: o item fica marcado na hora, e o servidor salva em seguida. */
export function ExamChecklist({ groups, done, signedIn }: { groups: readonly ExamGroup[]; done: readonly string[]; signedIn: boolean }) {
  const [optimistic, apply] = useOptimistic(new Set(done), (current: Set<string>, change: Change) => {
    const next = new Set(current);
    if (change.done) next.add(change.key);
    else next.delete(change.key);
    return next;
  });
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();
  const all = groups.flatMap((g) => g.items);
  const total = examProgress(all, optimistic);

  const toggle = (key: string) => {
    const next = !optimistic.has(key);
    startTransition(async () => {
      apply({ key, done: next });
      const result = await markExamItemAction(key, next);
      setError(result.error ?? null);
    });
  };

  return (
    <div className="space-y-10">
      <div className="glass rounded-2xl p-5">
        <div className="flex items-baseline justify-between gap-3">
          <p className="font-serif text-lg font-semibold">Seu preparo</p>
          <p className="font-mono text-sm tabular-nums text-muted-foreground">
            {total.done}/{total.total} · {total.percent}%
          </p>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
          <div className="h-full rounded-full bg-shu-500 transition-all duration-500" style={{ width: `${total.percent}%` }} />
        </div>
        {error && (
          <p role="alert" className="mt-3 text-sm text-destructive">
            {error}
          </p>
        )}
      </div>

      {groups.map((group) => {
        const label = groupLabel[group.kind];
        const progress = examProgress(group.items, optimistic);
        return (
          <section key={group.kind} aria-labelledby={`grupo-${group.kind}`}>
            <div className="flex items-baseline justify-between gap-3">
              <h2 id={`grupo-${group.kind}`} className="section-title flex items-baseline gap-3">
                <span className="kanji text-shu-500" lang="ja">
                  {label.kanji}
                </span>
                {label.title}
              </h2>
              <span className="font-mono text-xs tabular-nums text-muted-foreground">
                {progress.done}/{progress.total}
              </span>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">{label.hint}</p>
            <ul className={cn("mt-5 grid gap-2", group.kind === "technique" ? "sm:grid-cols-2 lg:grid-cols-3" : "sm:grid-cols-2")}>
              {group.items.map((item) => {
                const checked = optimistic.has(item.key);
                return (
                  <li key={item.key} className={cn("glass flex items-center gap-3 rounded-xl p-3 transition-colors", checked && "ring-1 ring-emerald-600/40")}>
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={checked}
                      aria-label={`${item.label}: ${checked ? "dominado" : "ainda estudando"}`}
                      disabled={!signedIn}
                      onClick={() => toggle(item.key)}
                      className={cn(
                        "grid size-6 shrink-0 place-items-center rounded-md border transition-colors disabled:cursor-not-allowed disabled:opacity-50",
                        checked ? "border-emerald-600 bg-emerald-600 text-white" : "border-border hover:border-shu-500",
                      )}
                    >
                      {checked && <CheckIcon className="size-4" />}
                    </button>
                    <span className="min-w-0">
                      {item.href ? (
                        <Link href={item.href} className="font-medium hover:text-shu-600 hover:underline dark:hover:text-shu-400">
                          {item.label}
                        </Link>
                      ) : (
                        <span className="font-medium">{item.label}</span>
                      )}
                      {item.detail && <span className="block truncate text-xs text-muted-foreground">{item.detail}</span>}
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
