import { ChevronRightIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { AccessDenied, AdminPage, FilterChip } from "@/components/admin/admin-page";
import { ReviewBadge } from "@/components/content/review-badge";
import { useCases } from "@/composition/container";
import { EDITABLE_TYPES, isEditableType, type EditableType } from "@/domain/editorial/editorial";
import { param, requireAccess } from "@/lib/admin";
import { contentTypeLabel } from "@/lib/labels";

export const metadata: Metadata = { title: "Editar conteúdo" };

export default function EditListPage({ searchParams }: PageProps<"/admin/editar">) {
  return (
    <AdminPage
      title="Editar conteúdo"
      description="Escolha o tipo e o item. História, preceitos, graduação e kihon são revisados aqui, mas editados nos arquivos de conteúdo."
    >
      <EditList searchParams={searchParams} />
    </AdminPage>
  );
}

async function EditList({ searchParams }: { searchParams: PageProps<"/admin/editar">["searchParams"] }) {
  const user = await requireAccess("/admin/editar");
  if (!user) return <AccessDenied what="editar conteúdo" />;
  const tipo = param((await searchParams).tipo);
  const type: EditableType = tipo && isEditableType(tipo) ? tipo : "kata";
  const result = await useCases.listReviewQueue.execute(user, { type });
  if (!result.ok) return <AccessDenied what="editar conteúdo" />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {EDITABLE_TYPES.map((t) => (
          <FilterChip key={t} href={`/admin/editar?tipo=${t}`} active={t === type}>
            {contentTypeLabel[t]}
          </FilterChip>
        ))}
      </div>
      <ul className="grid gap-2 md:grid-cols-2">
        {result.value
          .filter((i) => i.slug)
          .map((item) => (
            <li key={item.id}>
              <Link
                href={`/admin/editar/${type}/${item.slug}`}
                className="glass group flex items-center gap-3 rounded-2xl px-4 py-3 transition-colors hover:bg-muted/60"
              >
                <span className="min-w-0 flex-1 truncate font-medium">{item.title}</span>
                <ReviewBadge status={item.status} compact />
                <ChevronRightIcon className="size-4 text-muted-foreground" aria-hidden />
              </Link>
            </li>
          ))}
      </ul>
    </div>
  );
}
