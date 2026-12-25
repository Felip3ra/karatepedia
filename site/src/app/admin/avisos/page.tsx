import type { Metadata } from "next";
import Link from "next/link";
import { AccessDenied, AdminPage, FilterChip } from "@/components/admin/admin-page";
import { ResolveReport } from "@/components/admin/resolve-report";
import { useCases } from "@/composition/container";
import { REPORT_STATUSES, type ErrorReport } from "@/domain/editorial/error-report";
import { param, requireAccess } from "@/lib/admin";
import { reportStatusLabel } from "@/lib/labels";

export const metadata: Metadata = { title: "Avisos de erro" };

export default function ReportsPage({ searchParams }: PageProps<"/admin/avisos">) {
  return (
    <AdminPage
      title="Avisos de erro"
      description="O que os leitores apontaram nas katas e técnicas. Confira na fonte antes de corrigir: o aviso é uma pista, não uma prova."
    >
      <Reports searchParams={searchParams} />
    </AdminPage>
  );
}

const pageOf = (r: ErrorReport) =>
  r.contentType === "kata" ? `/katas/${r.contentSlug}${r.movement ? `#movimento-${r.movement}` : ""}` : `/tecnicas/${r.contentSlug}`;
const when = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short", timeZone: "America/Sao_Paulo" });

async function Reports({ searchParams }: Pick<PageProps<"/admin/avisos">, "searchParams">) {
  const user = await requireAccess("/admin/avisos");
  if (!user) return <AccessDenied what="os avisos de erro" />;
  const wanted = param((await searchParams).status);
  const status = REPORT_STATUSES.find((s) => s === wanted) ?? "open";
  const result = await useCases.listErrorReports.execute(user, { status });
  if (!result.ok) return <AccessDenied what="os avisos de erro" />;
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {REPORT_STATUSES.map((s) => (
          <FilterChip key={s} href={`/admin/avisos?status=${s}`} active={s === status}>
            {reportStatusLabel[s]}
          </FilterChip>
        ))}
      </div>
      {result.value.length === 0 ? (
        <p className="glass rounded-2xl p-5 text-sm text-muted-foreground">Nenhum aviso aqui.</p>
      ) : (
        <ul className="space-y-3">
          {result.value.map((r) => (
            <li key={r.id} className="glass space-y-3 rounded-2xl p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <Link href={pageOf(r)} className="font-serif text-lg font-semibold hover:underline">
                  {r.contentTitle}
                  {r.movement && <span className="text-muted-foreground"> · movimento {r.movement}</span>}
                </Link>
                <span className="text-xs text-muted-foreground">
                  {r.reporterName ?? "Sem nome"} · {when.format(r.at)}
                </span>
              </div>
              <p className="whitespace-pre-line break-words text-sm leading-relaxed">{r.text}</p>
              {r.status === "open" ? (
                <div className="flex flex-wrap items-center gap-3">
                  <ResolveReport id={r.id} />
                  <Link href={`/admin/editar/${r.contentType}/${r.contentSlug}`} className="text-sm text-shu-600 hover:underline dark:text-shu-400">
                    Editar o conteúdo
                  </Link>
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">
                  {reportStatusLabel[r.status]} · {r.resolvedBy}
                  {r.resolvedAt && `, ${when.format(r.resolvedAt)}`}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
