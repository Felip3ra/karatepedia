import Link from "next/link";
import { AccessDenied, AdminPage } from "@/components/admin/admin-page";
import { EventList } from "@/components/admin/event-list";
import { ReviewBadge } from "@/components/content/review-badge";
import { useCases } from "@/composition/container";
import { CONTENT_TYPES } from "@/domain/editorial/editorial";
import { REVIEW_STATUSES } from "@/domain/shared/review-status";
import { requireAccess } from "@/lib/admin";
import { contentTypeLabel, reviewStatusLabel } from "@/lib/labels";

export default function AdminHomePage() {
  return (
    <AdminPage
      title="Visão geral"
      description="Todo conteúdo nasce como rascunho, vai para a fila de revisão e só fica “Revisado” quando um faixa preta aprova. Qualquer edição devolve o conteúdo para a fila."
    >
      <Overview />
    </AdminPage>
  );
}

async function Overview() {
  const user = await requireAccess("/admin");
  if (!user) return <AccessDenied what="o painel editorial" />;
  const result = await useCases.getEditorialOverview.execute(user);
  if (!result.ok) return <AccessDenied what="o painel editorial" />;
  const { counts, totals, recent } = result.value;

  return (
    <div className="space-y-10">
      <div className="grid gap-4 sm:grid-cols-3">
        {REVIEW_STATUSES.map((s) => (
          <Link key={s} href={`/admin/revisao?status=${s}`} className="glass lift rounded-2xl p-5">
            <ReviewBadge status={s} />
            <p className="mt-3 font-serif text-4xl font-semibold tabular-nums">{totals[s]}</p>
            <p className="text-xs text-muted-foreground">{reviewStatusLabel[s].toLowerCase()}</p>
          </Link>
        ))}
      </div>

      <section aria-labelledby="por-tipo">
        <h2 id="por-tipo" className="section-title mb-4">Por tipo de conteúdo</h2>
        <div className="glass overflow-x-auto rounded-2xl">
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-muted-foreground">
              <tr className="border-b border-border/60">
                <th className="px-4 py-3 font-medium">Tipo</th>
                {REVIEW_STATUSES.map((s) => (
                  <th key={s} className="px-4 py-3 text-right font-medium">{reviewStatusLabel[s]}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {CONTENT_TYPES.map((t) => (
                <tr key={t} className="border-b border-border/40 last:border-0">
                  <td className="px-4 py-2.5">
                    <Link href={`/admin/revisao?tipo=${t}&status=todos`} className="hover:underline">{contentTypeLabel[t]}</Link>
                  </td>
                  {REVIEW_STATUSES.map((s) => (
                    <td key={s} className="px-4 py-2.5 text-right tabular-nums">
                      {counts[t][s] > 0 ? (
                        <Link href={`/admin/revisao?tipo=${t}&status=${s}`} className="hover:underline">{counts[t][s]}</Link>
                      ) : (
                        <span className="text-muted-foreground/50">0</span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="recentes">
        <div className="mb-4 flex items-baseline justify-between">
          <h2 id="recentes" className="section-title">Decisões recentes</h2>
          <Link href="/admin/historico" className="text-sm text-shu-600 hover:underline dark:text-shu-400">Ver tudo</Link>
        </div>
        <EventList events={recent} />
      </section>
    </div>
  );
}
