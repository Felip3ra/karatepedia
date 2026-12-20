import { ArrowLeftIcon, ClipboardCheckIcon, ExternalLinkIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AccessDenied, AdminPage } from "@/components/admin/admin-page";
import { ContentEditorForm } from "@/components/admin/content-editor-form";
import { ReviewBadge } from "@/components/content/review-badge";
import { buttonVariants } from "@/components/ui/button";
import { useCases } from "@/composition/container";
import { isEditableType } from "@/domain/editorial/editorial";
import type { Picture, Video } from "@/domain/shared/values";
import { requireAccess } from "@/lib/admin";
import { editorFields } from "@/lib/editor-fields";
import { contentTypeLabel } from "@/lib/labels";

export const metadata: Metadata = { title: "Editar" };

export default function EditContentPage({ params }: PageProps<"/admin/editar/[tipo]/[slug]">) {
  return (
    <AdminPage
      title="Editar conteúdo"
      description="Salvar devolve o conteúdo para a fila de revisão, mesmo que já estivesse revisado."
      actions={
        <Link href="/admin/editar" className={buttonVariants({ variant: "ghost", size: "sm" })}>
          <ArrowLeftIcon /> Lista
        </Link>
      }
    >
      <Editor params={params} />
    </AdminPage>
  );
}

async function Editor({ params }: { params: PageProps<"/admin/editar/[tipo]/[slug]">["params"] }) {
  const { tipo, slug } = await params;
  const user = await requireAccess(`/admin/editar/${tipo}/${slug}`);
  if (!user) return <AccessDenied what="editar conteúdo" />;
  if (!isEditableType(tipo)) notFound();
  const result = await useCases.getContentForEdit.execute(user, tipo, slug);
  if (!result.ok) return <AccessDenied what="editar conteúdo" />;
  if (!result.value) notFound();
  const { row, title, url, sources, allowsPicture, allowsVideo } = result.value;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-xs text-muted-foreground">{contentTypeLabel[tipo]}</span>
        <h2 className="font-serif text-2xl font-semibold">{title}</h2>
        <ReviewBadge status={row.reviewStatus} />
        <div className="ml-auto flex gap-2">
          <Link href={url} target="_blank" className={buttonVariants({ variant: "outline", size: "sm" })}>
            <ExternalLinkIcon /> Ver no site
          </Link>
          <Link href={`/admin/revisao/${tipo}/${row.id}`} className={buttonVariants({ variant: "outline", size: "sm" })}>
            <ClipboardCheckIcon /> Revisão
          </Link>
        </div>
      </div>
      <ContentEditorForm
        type={tipo}
        slug={slug}
        fields={editorFields[tipo]}
        values={row}
        citations={row.citations}
        sources={sources}
        picture={row.picture as Picture | null}
        video={(row.video as Video | null | undefined) ?? null}
        allowsPicture={allowsPicture}
        allowsVideo={allowsVideo}
      />
    </div>
  );
}
