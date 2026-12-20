import { ArrowLeftIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AdminSkeleton } from "@/components/admin/admin-page";
import { ExamForm } from "@/components/organizations/exam-form";
import { useCases } from "@/composition/container";
import { examSheet } from "@/domain/organizations/organization";
import { param } from "@/lib/admin";
import { getKataNames } from "@/lib/content";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Exame", robots: { index: false } };

type Params = PageProps<"/organizacoes/[slug]/exames/[examId]">;

export default function ExamPage({ params, searchParams }: Params) {
  return (
    <div className="container-page max-w-5xl space-y-8 py-10">
      <Suspense fallback={<AdminSkeleton />}>
        <Exam params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Exam({ params, searchParams }: Pick<Params, "params" | "searchParams">) {
  const { slug, examId } = await params;
  const memberId = param((await searchParams).membro);
  const user = await requireUser(`/organizacoes/${slug}`);
  const [result, kataNames] = await Promise.all([useCases.getOrganization.execute(user, slug), getKataNames()]);
  if (!result.ok || result.value.myRole !== "responsible") notFound();
  const org = result.value;
  const member = org.members.find((m) => m.id === memberId);
  if (!member) notFound();
  const exam = examId === "novo" ? null : (member.exams.find((e) => e.id === examId) ?? notFound());
  if (org.ranks.length === 0)
    return <p className="glass rounded-2xl p-6 text-sm">Cadastre o programa de faixas antes de registrar exames.</p>;

  return (
    <>
      <Link href={`/organizacoes/${slug}?aba=alunos`} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeftIcon className="size-4" /> Alunos
      </Link>
      <header>
        <p className="eyebrow">{org.acronym} · {exam ? "Corrigir exame" : "Novo exame"}</p>
        <h1 className="mt-2 text-4xl font-bold">{member.displayName}</h1>
      </header>
      <ExamForm
        slug={slug}
        memberId={member.id}
        ranks={org.ranks.map((r) => ({ id: r.id, label: `${r.name} (${r.grade})` }))}
        sheets={Object.fromEntries(org.ranks.map((r) => [r.id, examSheet(r, (k) => kataNames[k] ?? k)]))}
        exam={exam}
        defaultRankId={member.nextExam?.nextRankId ?? org.ranks[0].id}
        today={org.today}
      />
    </>
  );
}
