import { ChevronRightIcon, UsersIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AdminSkeleton } from "@/components/admin/admin-page";
import { PageHero } from "@/components/content/page-hero";
import { CreateOrganizationForm } from "@/components/organizations/create-organization-form";
import { useCases } from "@/composition/container";
import { isAdmin } from "@/domain/accounts/account";
import { organizationRoleLabel } from "@/lib/labels";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Organizações", robots: { index: false } };

export default function OrganizationsPage() {
  return (
    <>
      <PageHero
        eyebrow="道場 · Dōjō"
        title="Minhas organizações"
        watermark="場"
        description="O programa de faixas da sua associação ou dojo, o seu progresso, os exames e a presença nos treinos. Só os membros veem."
      />
      <div className="container-page py-12">
        <Suspense fallback={<AdminSkeleton />}>
          <List />
        </Suspense>
      </div>
    </>
  );
}

async function List() {
  const user = await requireUser("/organizacoes");
  const result = await useCases.listOrganizations.execute(user);
  const list = result.ok ? result.value : [];
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_24rem]">
      <div>
        {list.length === 0 ? (
          <div className="glass flex flex-col items-start gap-3 rounded-3xl p-7">
            <UsersIcon className="size-8 text-shu-500" aria-hidden />
            <p className="font-serif text-xl font-semibold">Você ainda não faz parte de nenhuma organização</p>
            <p className="text-sm text-muted-foreground">Peça ao seu sensei o link de convite do dojo.</p>
          </div>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {list.map((o) => (
              <li key={o.slug}>
                <Link href={`/organizacoes/${o.slug}`} className="glass lift group flex h-full flex-col rounded-2xl p-5">
                  <span className="eyebrow">{o.acronym}</span>
                  <span className="mt-1 font-serif text-xl font-semibold">{o.name}</span>
                  <span className="mt-auto flex items-center justify-between pt-4 text-xs text-muted-foreground">
                    {o.myRole ? organizationRoleLabel[o.myRole] : "Administração do site"} · {o.memberCount}{" "}
                    {o.memberCount === 1 ? "membro" : "membros"}
                    <ChevronRightIcon className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
      {isAdmin(user) && <CreateOrganizationForm />}
    </div>
  );
}
