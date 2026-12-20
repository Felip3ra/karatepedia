import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AdminSkeleton } from "@/components/admin/admin-page";
import { PrintButton } from "@/components/organizations/print-button";
import { BeltSwatch } from "@/components/organizations/rank-card";
import { useCases } from "@/composition/container";
import { EXAM_SCORES, EXAM_SECTIONS, examSheet } from "@/domain/organizations/organization";
import { getKataNames } from "@/lib/content";
import { examScoreLabel, examSectionLabel } from "@/lib/labels";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Ficha de avaliação", robots: { index: false } };

type Params = PageProps<"/organizacoes/[slug]/ficha/[rankId]">;

export default function SheetPage({ params }: Params) {
  return (
    <div className="container-page max-w-4xl py-10 print:max-w-none print:p-0">
      <Suspense fallback={<AdminSkeleton />}>
        <Sheet params={params} />
      </Suspense>
    </div>
  );
}

/** Ficha em branco para o exame no papel: kihon, katas, kumite e teoria da faixa, com os conceitos para marcar. */
async function Sheet({ params }: Pick<Params, "params">) {
  const { slug, rankId } = await params;
  const user = await requireUser(`/organizacoes/${slug}/ficha/${rankId}`);
  const [result, kataNames] = await Promise.all([useCases.getOrganization.execute(user, slug), getKataNames()]);
  if (!result.ok) notFound();
  const org = result.value;
  const rank = org.ranks.find((r) => r.id === rankId);
  if (!rank) notFound();
  const lines = examSheet(rank, (k) => kataNames[k] ?? k);

  return (
    <article className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="eyebrow">{org.name}</p>
          <h1 className="mt-2 flex items-center gap-3 text-3xl font-bold">
            <BeltSwatch color={rank.beltColor} /> Ficha de avaliação · {rank.name} ({rank.grade})
          </h1>
        </div>
        <PrintButton />
      </div>
      <dl className="grid grid-cols-2 gap-4 text-sm">
        {["Aluno", "Data", "Avaliador", "Resultado"].map((label) => (
          <div key={label} className="border-b border-dashed border-border pb-6">
            <dt className="text-xs uppercase tracking-wide text-muted-foreground">{label}</dt>
          </div>
        ))}
      </dl>
      {EXAM_SECTIONS.map((section) => {
        const items = lines.filter((l) => l.section === section);
        if (items.length === 0) return null;
        return (
          <section key={section} className="break-inside-avoid">
            <h2 className="eyebrow mb-2">{examSectionLabel[section]}</h2>
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-border text-xs text-muted-foreground">
                  <th className="py-1.5 text-left font-medium">Item</th>
                  {EXAM_SCORES.map((s) => (
                    <th key={s} className="w-20 py-1.5 text-center font-medium">{examScoreLabel[s]}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {items.map((l, i) => (
                  <tr key={i} className="border-b border-border/60">
                    <td className="py-2 pr-2">
                      {l.item}
                      {l.hint && <p className="text-xs text-muted-foreground">{l.hint}</p>}
                    </td>
                    {EXAM_SCORES.map((s) => (
                      <td key={s} className="text-center">
                        <span className="inline-block size-4 rounded border border-border" aria-hidden />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        );
      })}
      <div className="border-b border-dashed border-border pb-16 text-xs uppercase tracking-wide text-muted-foreground">Observações</div>
    </article>
  );
}
