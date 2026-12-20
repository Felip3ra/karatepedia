import Link from "next/link";
import type { Rank } from "@/domain/organizations/organization";

export function BeltSwatch({ color, className = "h-3 w-10" }: { color: string; className?: string }) {
  return <span aria-hidden className={`inline-block shrink-0 rounded-full ring-1 ring-black/10 dark:ring-white/15 ${className}`} style={{ backgroundColor: color }} />;
}

/** Uma faixa do programa: o que se cobra no exame dela. */
export function RankCard({ rank, kataNames, children }: { rank: Rank; kataNames: Record<string, string>; children?: React.ReactNode }) {
  const list = (title: string, items: readonly React.ReactNode[]) =>
    items.length > 0 && (
      <div>
        <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{title}</dt>
        <dd className="mt-1 text-sm">
          <ul className="list-inside list-disc space-y-0.5">{items.map((item, i) => <li key={i}>{item}</li>)}</ul>
        </dd>
      </div>
    );
  const text = (title: string, value: string | null) =>
    value && (
      <div>
        <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{title}</dt>
        <dd className="mt-1 whitespace-pre-line text-sm leading-relaxed">{value}</dd>
      </div>
    );
  return (
    <article className="glass rounded-2xl p-5" id={`faixa-${rank.id}`}>
      <header className="flex flex-wrap items-center gap-3">
        <BeltSwatch color={rank.beltColor} />
        <h3 className="font-serif text-lg font-semibold">{rank.name}</h3>
        <span className="text-sm text-muted-foreground">{rank.grade}</span>
        {rank.minMonths && (
          <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs">
            mín. {rank.minMonths} {rank.minMonths === 1 ? "mês" : "meses"}
          </span>
        )}
        {children && <div className="ml-auto flex flex-wrap items-center gap-1.5">{children}</div>}
      </header>
      <dl className="mt-4 grid gap-4 sm:grid-cols-2">
        {list("Kihon", rank.kihon)}
        {list(
          "Katas",
          rank.katas.map((k) =>
            kataNames[k] ? (
              <Link key={k} href={`/katas/${k}`} className="text-shu-600 hover:underline dark:text-shu-400">
                {kataNames[k]}
              </Link>
            ) : (
              k
            ),
          ),
        )}
        {text("Kumite", rank.kumite)}
        {list("Teoria", rank.theory)}
        {text("Ênfase", rank.emphasis)}
        {text("Requisitos", rank.requirements)}
      </dl>
    </article>
  );
}
