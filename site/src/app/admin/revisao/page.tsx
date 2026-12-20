import { BookOpenIcon, ChevronRightIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { AccessDenied, AdminPage, FilterChip } from "@/components/admin/admin-page";
import { ReviewBadge } from "@/components/content/review-badge";
import { useCases } from "@/composition/container";
import { CONTENT_TYPES, isContentType } from "@/domain/editorial/editorial";
import { REVIEW_STATUSES, type ReviewStatus } from "@/domain/shared/review-status";
import { param, requireAccess } from "@/lib/admin";
import { contentTypeLabel, editorialActionLabel, reviewStatusLabel } from "@/lib/labels";

export const metadata: Metadata = { title: "Revisão" };

export default function ReviewQueuePage({ searchParams }: PageProps<"/admin/revisao">) {
  return (
    <AdminPage
      title="Fila de revisão"
      description="Abra um item para ver o histórico e aprovar, devolver para correção ou reenviar. Aprovar e devolver são do revisor (faixa preta)."
    >
      <Queue searchParams={searchParams} />
    </AdminPage>
  );
}

async function Queue({ searchParams }: { searchParams: PageProps<"/admin/revisao">["searchParams"] }) {
  const user = await requireAccess("/admin/revisao");
  if (!user) return <AccessDenied what="a revisão" />;
  const query = await searchParams;
  const tipo = param(query.tipo);
  const statusParam = param(query.status) ?? "pendingReview";
  const type = tipo && isContentType(tipo) ? tipo : undefined;
  const status = (REVIEW_STATUSES as readonly string[]).includes(statusParam) ? (statusParam as ReviewStatus) : undefined;
  const result = await useCases.listReviewQueue.execute(user, { type, status });
  if (!result.ok) return <AccessDenied what="a revisão" />;

  const href = (next: { tipo?: string; status?: string }) => {
    const p = new URLSearchParams();
    const t = "tipo" in next ? next.tipo : type;
    const s = "status" in next ? next.status : (status ?? "todos");
    if (t) p.set("tipo", t);
    if (s && s !== "pendingReview") p.set("status", s);
    const q = p.toString();
    return q ? `/admin/revisao?${q}` : "/admin/revisao";
  };

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2" aria-label="Filtrar por estado">
          {REVIEW_STATUSES.map((s) => (
            <FilterChip key={s} href={href({ status: s })} active={status === s}>{reviewStatusLabel[s]}</FilterChip>
          ))}
          <FilterChip href={href({ status: "todos" })} active={!status}>Todos</FilterChip>
        </div>
        <div className="flex flex-wrap gap-2" aria-label="Filtrar por tipo">
          <FilterChip href={href({ tipo: undefined })} active={!type}>Todos os tipos</FilterChip>
          {CONTENT_TYPES.map((t) => (
            <FilterChip key={t} href={href({ tipo: t })} active={type === t}>{contentTypeLabel[t]}</FilterChip>
          ))}
        </div>
      </div>

      <p className="text-sm text-muted-foreground" aria-live="polite">
        {result.value.length === 1 ? "1 item" : `${result.value.length} itens`}
      </p>

      {result.value.length === 0 ? (
        <div className="glass rounded-2xl p-8 text-center text-sm text-muted-foreground">Nada aqui. Fila limpa!</div>
      ) : (
        <ul className="space-y-2">
          {result.value.map((item) => (
            <li key={`${item.type}:${item.id}`}>
              <Link
                href={`/admin/revisao/${item.type}/${item.id}`}
                className="glass group flex items-center gap-4 rounded-2xl px-4 py-3 transition-colors hover:bg-muted/60"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{item.title}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {contentTypeLabel[item.type]}
                    {" · "}
                    <BookOpenIcon className="inline size-3 align-[-1px]" aria-hidden /> {item.citationCount}{" "}
                    {item.citationCount === 1 ? "fonte" : "fontes"}
                    {item.lastEvent && ` · ${editorialActionLabel[item.lastEvent.action]} por ${item.lastEvent.userName}`}
                    {item.reviewedBy && ` · revisado por ${item.reviewedBy}`}
                  </p>
                </div>
                <ReviewBadge status={item.status} />
                <ChevronRightIcon className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
