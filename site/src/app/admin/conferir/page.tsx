import { ExternalLinkIcon, FlagIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { AccessDenied, AdminPage } from "@/components/admin/admin-page";
import { useCases } from "@/composition/container";
import { PENDING_CHECK_KINDS } from "@/domain/editorial/pending-checks";
import { requireAccess } from "@/lib/admin";
import { pendingCheckKindLabel } from "@/lib/labels";

export const metadata: Metadata = { title: "Conferir" };

export default function PendingChecksPage() {
  return (
    <AdminPage
      title="Conferir"
      description="Pontos marcados com “Conferir” no conteúdo: contagens que divergem entre fontes, movimentos do passo a passo, regras e datas a confirmar. Confira na fonte, corrija e apague o aviso."
    >
      <Checks />
    </AdminPage>
  );
}

async function Checks() {
  const user = await requireAccess("/admin/conferir");
  if (!user) return <AccessDenied what="a fila Conferir" />;
  const result = await useCases.listPendingChecks.execute(user);
  if (!result.ok) return <AccessDenied what="a fila Conferir" />;
  const checks = result.value;
  if (checks.length === 0)
    return <div className="glass rounded-2xl p-8 text-center text-sm text-muted-foreground">Nenhum aviso aberto.</div>;

  return (
    <div className="space-y-10">
      <p className="text-sm text-muted-foreground">{checks.length} avisos abertos.</p>
      {PENDING_CHECK_KINDS.map((kind) => {
        const group = checks.filter((c) => c.kind === kind);
        if (group.length === 0) return null;
        return (
          <section key={kind} aria-labelledby={`k-${kind}`}>
            <h2 id={`k-${kind}`} className="section-title mb-4 flex items-center gap-2">
              <FlagIcon className="size-4 text-amber-500" aria-hidden />
              {pendingCheckKindLabel[kind]} <span className="text-sm font-normal text-muted-foreground">({group.length})</span>
            </h2>
            <ul className="grid gap-3 md:grid-cols-2">
              {group.map((c) => (
                <li key={`${c.kind}:${c.url}:${c.title}`} className="glass flex flex-col gap-2 rounded-2xl p-4">
                  <p className="font-medium">{c.title}</p>
                  <p className="flex-1 text-sm leading-relaxed text-muted-foreground">{c.detail}</p>
                  <Link href={c.url} target="_blank" className="inline-flex items-center gap-1 text-sm text-shu-600 hover:underline dark:text-shu-400">
                    Ver no site <ExternalLinkIcon className="size-3.5" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
