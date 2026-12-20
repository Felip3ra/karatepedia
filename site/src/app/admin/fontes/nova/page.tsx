import type { Metadata } from "next";
import { AccessDenied, AdminPage } from "@/components/admin/admin-page";
import { SourceForm } from "@/components/admin/source-form";
import { requireAccess } from "@/lib/admin";

export const metadata: Metadata = { title: "Nova fonte" };

export default function NewSourcePage() {
  return (
    <AdminPage
      title="Nova fonte"
      description="Só fontes confiáveis: livros dos mestres, documentos oficiais (JKA, WKF), federações e pesquisa histórica séria. Livros são citados, nunca copiados."
    >
      <Gate />
    </AdminPage>
  );
}

async function Gate() {
  const user = await requireAccess("/admin/fontes/nova");
  return user ? <SourceForm /> : <AccessDenied what="cadastrar fontes" />;
}
