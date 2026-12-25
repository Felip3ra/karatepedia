import { ExternalLinkIcon, ShieldAlertIcon } from "lucide-react";
import Link from "next/link";
import type { BunkaiView } from "@/application/use-cases/bunkai";
import { ReviewBadge } from "@/components/content/review-badge";
import { movementsLabel } from "@/domain/katas/bunkai";
import { bunkaiKindLabel } from "@/lib/labels";
import { cn } from "@/lib/utils";

/** Quem deu a explicação e onde ela está. */
export function BunkaiSources({ item }: { item: BunkaiView }) {
  return (
    <p className="text-xs text-muted-foreground">
      Segundo {item.author}.{" "}
      {item.citations.map((c, i) => (
        <span key={c.number}>
          {i > 0 && ", "}
          <a href={c.source.url ?? undefined} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-foreground">
            {c.source.title}
            {c.locator && `, ${c.locator}`}
            <ExternalLinkIcon className="ml-1 inline size-3" aria-label="(abre em outra aba)" />
          </a>
        </span>
      ))}
    </p>
  );
}

export function BunkaiSafety() {
  return (
    <p className="flex gap-3 rounded-xl border border-amber-500/30 bg-amber-50/70 p-4 text-sm leading-relaxed dark:bg-amber-500/5">
      <ShieldAlertIcon className="mt-0.5 size-4 shrink-0 text-amber-600" aria-hidden />
      Chaves, quedas e estrangulamentos machucam de verdade. Treine devagar, com um parceiro que possa parar a qualquer momento e com um instrutor ao lado.
    </p>
  );
}

/** As aplicações dos movimentos de uma kata. */
export function KataBunkai({ items }: { items: readonly BunkaiView[] }) {
  return (
    <div className="space-y-4">
      <p className="text-muted-foreground">
        Uma leitura possível de cada movimento, com o nome de quem a ensina. Outras escolas explicam de outro jeito.{" "}
        <Link href="/bunkai" className="font-medium text-foreground underline underline-offset-4 hover:text-shu-600 dark:hover:text-shu-400">
          Como ler o bunkai
        </Link>
      </p>
      <BunkaiSafety />
      <ul className="space-y-4">
        {items.map((b) => (
          <li key={b.slug} id={b.slug} className="glass scroll-mt-24 space-y-3 rounded-2xl p-5">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <a href={`#movimento-${b.movements[0]}`} className="rounded-full bg-shu-500/10 px-2.5 py-1 font-semibold text-shu-700 hover:underline dark:text-shu-300">
                {movementsLabel(b.movements).replace(/^m/, "M")}
              </a>
              <span
                title={bunkaiKindLabel[b.kind].description}
                className={cn("rounded-full px-2.5 py-1 font-medium", b.kind === "analysis" ? "bg-muted text-muted-foreground" : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300")}
              >
                {bunkaiKindLabel[b.kind].name}
              </span>
              <span className="ml-auto">
                <ReviewBadge status={b.reviewStatus} compact />
              </span>
            </div>
            <h3 className="font-serif text-xl font-semibold">{b.title}</h3>
            {b.situation && (
              <p className="text-sm leading-relaxed">
                <span className="font-semibold">Situação:</span> {b.situation}
              </p>
            )}
            <ol className="space-y-2">
              {b.paragraphs.map((p, i) => (
                <li key={p} className="flex gap-3 text-sm leading-relaxed">
                  {b.paragraphs.length > 1 && <span className="mt-0.5 font-mono text-xs text-shu-600 dark:text-shu-400">{i + 1}</span>}
                  {p}
                </li>
              ))}
            </ol>
            {b.note && <p className="border-l-2 border-l-shu-500 pl-3 text-sm leading-relaxed text-muted-foreground">{b.note}</p>}
            <BunkaiSources item={b} />
          </li>
        ))}
      </ul>
    </div>
  );
}
