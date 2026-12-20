import type { Metadata } from "next";
import { AccessDenied, AdminPage, FilterChip } from "@/components/admin/admin-page";
import { EventList } from "@/components/admin/event-list";
import { useCases } from "@/composition/container";
import { CONTENT_TYPES, isContentType } from "@/domain/editorial/editorial";
import { param, requireAccess } from "@/lib/admin";
import { contentTypeLabel } from "@/lib/labels";

export const metadata: Metadata = { title: "Histórico editorial" };

export default function HistoryPage({ searchParams }: PageProps<"/admin/historico">) {
  return (
    <AdminPage title="Histórico editorial" description="Quem editou, enviou, aprovou ou devolveu cada conteúdo, e por quê. As 200 decisões mais recentes.">
      <History searchParams={searchParams} />
    </AdminPage>
  );
}

async function History({ searchParams }: { searchParams: PageProps<"/admin/historico">["searchParams"] }) {
  const user = await requireAccess("/admin/historico");
  if (!user) return <AccessDenied what="o histórico" />;
  const tipo = param((await searchParams).tipo);
  const type = tipo && isContentType(tipo) ? tipo : undefined;
  const result = await useCases.listEditorialHistory.execute(user, { type });
  if (!result.ok) return <AccessDenied what="o histórico" />;
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        <FilterChip href="/admin/historico" active={!type}>Todos</FilterChip>
        {CONTENT_TYPES.map((t) => (
          <FilterChip key={t} href={`/admin/historico?tipo=${t}`} active={type === t}>{contentTypeLabel[t]}</FilterChip>
        ))}
      </div>
      <EventList events={result.value} />
    </div>
  );
}
