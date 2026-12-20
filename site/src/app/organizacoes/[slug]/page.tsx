import { ArrowLeftIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { FilterChip } from "@/components/admin/admin-page";
import { AdminSkeleton } from "@/components/admin/admin-page";
import { Field } from "@/components/admin/form-field";
import { Input } from "@/components/ui/input";
import { OrgForm } from "@/components/organizations/org-form";
import { AttendanceSection, MembersSection, ProgramSection, ProgressSection } from "@/components/organizations/sections";
import { useCases } from "@/composition/container";
import { param } from "@/lib/admin";
import { getKataNames } from "@/lib/content";
import { organizationRoleLabel } from "@/lib/labels";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Organização", robots: { index: false } };

type Params = PageProps<"/organizacoes/[slug]">;

export default function OrganizationPage({ params, searchParams }: Params) {
  return (
    <div className="container-page space-y-8 py-10">
      <Link href="/organizacoes" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeftIcon className="size-4" /> Minhas organizações
      </Link>
      <Suspense fallback={<AdminSkeleton />}>
        <Organization params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Organization({ params, searchParams }: Pick<Params, "params" | "searchParams">) {
  const { slug } = await params;
  const user = await requireUser(`/organizacoes/${slug}`);
  const [result, kataNames, query] = await Promise.all([
    useCases.getOrganization.execute(user, slug),
    getKataNames(),
    searchParams,
  ]);
  if (!result.ok)
    return (
      <div className="glass max-w-xl rounded-3xl p-7">
        <p className="font-serif text-xl font-semibold">Organização não encontrada</p>
        <p className="mt-1 text-sm text-muted-foreground">Ela não existe ou você não faz parte dela.</p>
      </div>
    );
  const org = result.value;
  const responsible = org.myRole === "responsible";
  const tabs = responsible
    ? [["programa", "Programa de faixas"], ["alunos", `Alunos (${org.members.length})`], ["presenca", "Presença"], ["dados", "Dados"]]
    : [["programa", "Programa de faixas"], ["progresso", "Meu progresso"]];
  const requested = param(query.aba);
  const tab = tabs.some(([id]) => id === requested) ? requested! : "programa";
  const props = { org, kataNames };

  return (
    <>
      <header>
        <p className="eyebrow">
          {org.acronym} · {organizationRoleLabel[org.myRole]}
        </p>
        <h1 className="mt-2 text-4xl font-bold sm:text-5xl">{org.name}</h1>
        {org.description && <p className="mt-3 max-w-2xl text-muted-foreground">{org.description}</p>}
      </header>
      <nav aria-label="Seções da organização" className="flex flex-wrap gap-2">
        {tabs.map(([id, label]) => (
          <FilterChip key={id} href={`/organizacoes/${org.slug}?aba=${id}`} active={tab === id}>
            {label}
          </FilterChip>
        ))}
      </nav>
      {tab === "programa" && <ProgramSection {...props} />}
      {tab === "progresso" && <ProgressSection {...props} />}
      {tab === "alunos" && <MembersSection {...props} />}
      {tab === "presenca" && <AttendanceSection {...props} date={param(query.data) ?? org.today} />}
      {tab === "dados" && (
        <OrgForm slug={org.slug} kind="updateDetails" submitLabel="Salvar" className="glass max-w-2xl space-y-4 rounded-2xl p-6">
          <div className="grid gap-4 sm:grid-cols-[1fr_9rem]">
            <Field label="Nome completo" htmlFor="o-name">
              <Input id="o-name" name="name" defaultValue={org.name} required maxLength={120} />
            </Field>
            <Field label="Sigla" htmlFor="o-acronym">
              <Input id="o-acronym" name="acronym" defaultValue={org.acronym} required maxLength={20} />
            </Field>
          </div>
          <Field
            label="Descrição (opcional)"
            htmlFor="o-description"
            hint={`O endereço (/organizacoes/${org.slug}) continua o mesmo, para não quebrar links já enviados aos alunos.`}
          >
            <Input id="o-description" name="description" defaultValue={org.description ?? ""} maxLength={500} />
          </Field>
        </OrgForm>
      )}
    </>
  );
}
