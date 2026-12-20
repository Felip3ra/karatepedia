import { ArrowLeftIcon, ExternalLinkIcon, PencilLineIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AccessDenied, AdminPage } from "@/components/admin/admin-page";
import { EventList } from "@/components/admin/event-list";
import { ReviewDecisionForm } from "@/components/admin/review-decision-form";
import { CitationList } from "@/components/content/citation-list";
import { ReviewBadge } from "@/components/content/review-badge";
import { buttonVariants } from "@/components/ui/button";
import { useCases } from "@/composition/container";
import { canReview } from "@/domain/accounts/account";
import { isContentType, isEditableType } from "@/domain/editorial/editorial";
import { requireAccess } from "@/lib/admin";
import { contentTypeLabel } from "@/lib/labels";

export const metadata: Metadata = { title: "Item da revisão" };

export default function ReviewItemPage({ params }: PageProps<"/admin/revisao/[tipo]/[id]">) {
  return (
    <AdminPage
      title="Item da revisão"
      actions={
        <Link href="/admin/revisao" className={buttonVariants({ variant: "ghost", size: "sm" })}>
          <ArrowLeftIcon /> Fila
        </Link>
      }
    >
      <Item params={params} />
    </AdminPage>
  );
}

async function Item({ params }: { params: PageProps<"/admin/revisao/[tipo]/[id]">["params"] }) {
  const { tipo, id } = await params;
  const user = await requireAccess(`/admin/revisao/${tipo}/${id}`);
  if (!user) return <AccessDenied what="a revisão" />;
  if (!isContentType(tipo)) notFound();
  const result = await useCases.getReviewItem.execute(user, tipo, id);
  if (!result.ok) return <AccessDenied what="a revisão" />;
  if (!result.value) notFound();
  const { item, history, citations } = result.value;

  return (
    <div className="grid gap-8 xl:grid-cols-[1fr_22rem]">
      <div className="space-y-8">
        <div className="glass space-y-4 rounded-2xl p-6">
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span>{contentTypeLabel[item.type]}</span>
            <ReviewBadge status={item.status} />
            {item.reviewedBy && <span>revisado por {item.reviewedBy}</span>}
          </div>
          <h2 className="font-serif text-2xl font-semibold">{item.title}</h2>
          <div className="flex flex-wrap gap-2">
            <Link href={item.url} target="_blank" className={buttonVariants({ variant: "outline", size: "sm" })}>
              <ExternalLinkIcon /> Ver no site
            </Link>
            {isEditableType(item.type) && item.slug && (
              <Link href={`/admin/editar/${item.type}/${item.slug}`} className={buttonVariants({ variant: "outline", size: "sm" })}>
                <PencilLineIcon /> Editar
              </Link>
            )}
          </div>
        </div>
        {citations.length > 0 ? (
          <CitationList citations={citations} status={item.status} />
        ) : (
          <p className="glass rounded-2xl p-5 text-sm text-muted-foreground">Sem fonte citada: não pode ser enviado nem aprovado.</p>
        )}
        <section aria-labelledby="historico">
          <h2 id="historico" className="section-title mb-4">Histórico</h2>
          <EventList events={history} showContent={false} />
        </section>
      </div>
      <aside className="xl:sticky xl:top-24 xl:self-start">
        <ReviewDecisionForm type={item.type} id={item.id} status={item.status} canReview={canReview(user)} />
      </aside>
    </div>
  );
}
