import { ArrowDownIcon, ArrowUpIcon, ClipboardListIcon, PlusIcon, PrinterIcon, Trash2Icon } from "lucide-react";
import Link from "next/link";
import { Field, selectClassName } from "@/components/admin/form-field";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { MemberView, OrganizationView } from "@/application/use-cases/organizations";
import { ORGANIZATION_ROLES } from "@/domain/organizations/organization";
import { formatDay, organizationRoleLabel } from "@/lib/labels";
import { cn } from "@/lib/utils";
import { ExamHistory } from "./exam-history";
import { ImportProgramForm } from "./import-program-form";
import { InviteForm } from "./invite-form";
import { OrgForm } from "./org-form";
import { BeltSwatch, RankCard } from "./rank-card";
import { RankEditor } from "./rank-editor";

type Props = { org: OrganizationView; kataNames: Record<string, string> };

const card = "glass space-y-4 rounded-2xl p-6";
const title = "font-serif text-xl font-semibold";

// ---------- Programa ----------

export function ProgramSection({ org, kataNames }: Props) {
  const responsible = org.myRole === "responsible";
  return (
    <div className="space-y-6">
      {org.ranks.length === 0 && (
        <p className="glass rounded-2xl p-6 text-sm text-muted-foreground">
          O programa de faixas ainda está vazio.{responsible && " Adicione as faixas abaixo ou importe um arquivo JSON."}
        </p>
      )}
      <ol className="space-y-3">
        {org.ranks.map((rank, i) => (
          <li key={rank.id}>
            <RankCard rank={rank} kataNames={kataNames}>
              <Link
                href={`/organizacoes/${org.slug}/ficha/${rank.id}`}
                className={buttonVariants({ variant: "ghost", size: "sm" })}
                title="Ficha de avaliação para imprimir"
              >
                <PrinterIcon /> Ficha
              </Link>
              {responsible && (
                <>
                  <OrgForm slug={org.slug} kind="moveRank" hidden={{ rankId: rank.id, direction: "-1" }} submitLabel={<ArrowUpIcon />}
                    variant="ghost" size="icon-sm" buttonLabel={`Subir ${rank.name}`} className={cn(i === 0 && "invisible")} />
                  <OrgForm slug={org.slug} kind="moveRank" hidden={{ rankId: rank.id, direction: "1" }} submitLabel={<ArrowDownIcon />}
                    variant="ghost" size="icon-sm" buttonLabel={`Descer ${rank.name}`} className={cn(i === org.ranks.length - 1 && "invisible")} />
                  <OrgForm slug={org.slug} kind="removeRank" hidden={{ rankId: rank.id }} submitLabel={<Trash2Icon />}
                    variant="ghost" size="icon-sm" buttonLabel={`Remover ${rank.name}`} confirm={`Remover a faixa ${rank.name}?`} />
                </>
              )}
            </RankCard>
            {responsible && (
              <details className="mt-2 rounded-2xl border border-border/60 px-5 py-3">
                <summary className="cursor-pointer text-sm text-muted-foreground">Editar {rank.name}</summary>
                <div className="pt-4">
                  <RankEditor slug={org.slug} rank={rank} />
                </div>
              </details>
            )}
          </li>
        ))}
      </ol>
      {responsible && (
        <>
          <section className={card}>
            <h2 className={title}>Nova faixa</h2>
            <RankEditor slug={org.slug} />
          </section>
          <section className={card}>
            <h2 className={title}>Importar programa</h2>
            <p className="text-sm text-muted-foreground">
              Arquivo JSON com <code className="text-xs">{"{ \"ranks\": [ { \"name\", \"grade\", \"beltColor\", \"katas\", … } ] }"}</code>.
              Substitui o programa inteiro, então só funciona enquanto nenhum aluno tem faixa ou exame.
            </p>
            <ImportProgramForm slug={org.slug} />
          </section>
        </>
      )}
    </div>
  );
}

// ---------- Meu progresso ----------

export function ProgressSection({ org, kataNames }: Props) {
  const me = org.members.find((m) => m.id === org.myMemberId)!;
  const current = org.ranks.find((r) => r.id === me.currentRankId);
  const next = me.nextExam ? org.ranks.find((r) => r.id === me.nextExam!.nextRankId) : undefined;
  const eligible = me.nextExam?.eligibleFrom ? me.nextExam.eligibleFrom <= org.today : null;
  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        <div className={card}>
          <p className="eyebrow">Faixa atual</p>
          {current ? (
            <p className="flex items-center gap-3 font-serif text-2xl font-semibold">
              <BeltSwatch color={current.beltColor} /> {current.name}
            </p>
          ) : (
            <p className="text-sm text-muted-foreground">Ainda sem faixa registrada.</p>
          )}
          {current && <p className="text-sm text-muted-foreground">{current.grade}</p>}
        </div>
        <div className={card}>
          <p className="eyebrow">Próximo exame</p>
          {next ? (
            <>
              <p className="flex items-center gap-3 font-serif text-2xl font-semibold">
                <BeltSwatch color={next.beltColor} /> {next.name}
              </p>
              <p className="text-sm text-muted-foreground">
                {me.nextExam!.eligibleFrom
                  ? eligible
                    ? `Tempo mínimo cumprido desde ${formatDay(me.nextExam!.eligibleFrom)}.`
                    : `Tempo mínimo a partir de ${formatDay(me.nextExam!.eligibleFrom)}.`
                  : "A faixa não tem tempo mínimo cadastrado: fale com o sensei."}
              </p>
              <a href={`#faixa-${next.id}`} className="text-sm text-shu-600 hover:underline dark:text-shu-400">
                O que estudar
              </a>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">Nenhuma faixa seguinte no programa.</p>
          )}
        </div>
        <AttendanceCard member={me} />
      </div>
      {next && <RankCard rank={next} kataNames={kataNames} />}
      <section className={card}>
        <h2 className={title}>Histórico de exames</h2>
        <ExamHistory exams={me.exams} ranks={org.ranks} />
      </section>
    </div>
  );
}

function AttendanceCard({ member }: { member: MemberView }) {
  const a = member.attendance;
  return (
    <div className={card}>
      <p className="eyebrow">Presença</p>
      <p className="font-serif text-2xl font-semibold tabular-nums">{a.percent === null ? "—" : `${a.percent}%`}</p>
      <p className="text-sm text-muted-foreground">
        {a.total === 0 ? "Nenhum treino registrado" : `${a.present} de ${a.total} treinos`} desde {formatDay(a.since)}.
      </p>
    </div>
  );
}

// ---------- Alunos ----------

export function MembersSection({ org }: Props) {
  const invites = org.invites.filter((i) => i.active);
  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <section className={card}>
          <h2 className={title}>Convidar por link</h2>
          <p className="text-sm text-muted-foreground">
            Mande no grupo do dojo: quem abrir cria a conta (se ainda não tiver) e entra como aluno. O mesmo link serve
            para várias pessoas até vencer ou ser revogado.
          </p>
          <InviteForm slug={org.slug} />
          {invites.length > 0 && (
            <ul className="space-y-2 text-sm">
              {invites.map((i) => (
                <li key={i.id} className="flex flex-wrap items-center gap-2 rounded-xl bg-muted/50 px-3 py-2">
                  <span>
                    Criado em {formatDay(i.createdOn)} por {i.createdBy} · vence {formatDay(i.expiresOn)} · {i.uses}{" "}
                    {i.uses === 1 ? "uso" : "usos"}
                  </span>
                  <OrgForm slug={org.slug} kind="revokeInvite" hidden={{ inviteId: i.id }} submitLabel="Revogar" variant="ghost"
                    size="xs" className="ml-auto" confirm="Revogar este link? Quem ainda não entrou não vai conseguir." />
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className={card}>
          <h2 className={title}>Adicionar pessoa</h2>
          <p className="text-sm text-muted-foreground">A pessoa precisa já ter conta no Karatepedia com este e-mail.</p>
          <OrgForm slug={org.slug} kind="addMember" submitLabel={<><PlusIcon /> Adicionar</>} resetOnSuccess className="flex flex-wrap items-end gap-3">
            <Field label="E-mail" htmlFor="member-email" className="min-w-56 flex-1">
              <Input id="member-email" name="email" type="email" required />
            </Field>
            <Field label="Papel" htmlFor="member-role">
              <select id="member-role" name="role" className={selectClassName} defaultValue="member">
                {ORGANIZATION_ROLES.map((r) => (
                  <option key={r} value={r}>{organizationRoleLabel[r]}</option>
                ))}
              </select>
            </Field>
          </OrgForm>
        </section>
      </div>

      <ul className="space-y-3">
        {org.members.map((m) => (
          <MemberCard key={m.id} org={org} member={m} />
        ))}
      </ul>
    </div>
  );
}

function MemberCard({ org, member }: { org: OrganizationView; member: MemberView }) {
  const current = org.ranks.find((r) => r.id === member.currentRankId);
  const next = member.nextExam ? org.ranks.find((r) => r.id === member.nextExam!.nextRankId) : undefined;
  return (
    <li className="glass rounded-2xl p-5">
      <div className="flex flex-wrap items-center gap-3">
        {current && <BeltSwatch color={current.beltColor} />}
        <p className="font-medium">
          {member.displayName}
          {member.id === org.myMemberId && <span className="text-muted-foreground"> (você)</span>}
        </p>
        <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs">{organizationRoleLabel[member.role]}</span>
        <span className="text-xs text-muted-foreground">
          desde {formatDay(member.joinedOn)}
          {member.attendance.percent !== null && ` · presença ${member.attendance.percent}%`}
          {next && member.nextExam?.eligibleFrom && ` · ${next.name} a partir de ${formatDay(member.nextExam.eligibleFrom)}`}
        </span>
        <Link
          href={`/organizacoes/${org.slug}/exames/novo?membro=${member.id}`}
          className={cn(buttonVariants({ variant: "outline", size: "sm" }), "ml-auto")}
        >
          <ClipboardListIcon /> Registrar exame
        </Link>
      </div>
      <details className="mt-3">
        <summary className="cursor-pointer text-sm text-muted-foreground">Faixa, papel e exames</summary>
        <div className="mt-4 space-y-4">
          <div className="flex flex-wrap items-end gap-4">
            <OrgForm key={`rank-${member.currentRankId}`} slug={org.slug} kind="setCurrentRank" hidden={{ memberId: member.id }} submitLabel="Salvar" variant="outline" size="sm"
              className="flex items-end gap-2">
              <Field label="Faixa atual" htmlFor={`rank-${member.id}`}>
                <select id={`rank-${member.id}`} name="rankId" defaultValue={member.currentRankId ?? ""} className={selectClassName}>
                  <option value="">Sem faixa</option>
                  {org.ranks.map((r) => (
                    <option key={r.id} value={r.id}>{r.name} ({r.grade})</option>
                  ))}
                </select>
              </Field>
            </OrgForm>
            <OrgForm key={`role-${member.role}`} slug={org.slug} kind="setRole" hidden={{ memberId: member.id }} submitLabel="Salvar" variant="outline" size="sm"
              className="flex items-end gap-2">
              <Field label="Papel" htmlFor={`role-${member.id}`}>
                <select id={`role-${member.id}`} name="role" defaultValue={member.role} className={selectClassName}>
                  {ORGANIZATION_ROLES.map((r) => (
                    <option key={r} value={r}>{organizationRoleLabel[r]}</option>
                  ))}
                </select>
              </Field>
            </OrgForm>
            <OrgForm slug={org.slug} kind="removeMember" hidden={{ memberId: member.id }} submitLabel="Remover da organização"
              variant="ghost" size="sm" className="ml-auto" confirm={`Remover ${member.displayName}? Os exames dele saem junto.`} />
          </div>
          <ExamHistory
            exams={member.exams}
            ranks={org.ranks}
            actions={(exam) => (
              <>
                <Link href={`/organizacoes/${org.slug}/exames/${exam.id}?membro=${member.id}`} className={buttonVariants({ variant: "ghost", size: "xs" })}>
                  Corrigir
                </Link>
                <OrgForm slug={org.slug} kind="removeExam" hidden={{ memberId: member.id, examId: exam.id }} submitLabel="Apagar"
                  variant="ghost" size="xs" confirm="Apagar este exame? A faixa atual volta à do último exame aprovado." />
              </>
            )}
          />
        </div>
      </details>
    </li>
  );
}

// ---------- Presença ----------

export function AttendanceSection({ org, date }: Props & { date: string }) {
  const editing = org.trainings.find((t) => t.date === date);
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
      <section className={card}>
        <h2 className={title}>{editing ? `Corrigindo o treino de ${formatDay(date)}` : "Chamada do treino"}</h2>
        <OrgForm key={date} slug={org.slug} kind="recordTraining" submitLabel="Salvar presença" className="space-y-4">
          <Field label="Data" htmlFor="training-date" hint="Um treino por dia: salvar de novo a mesma data substitui a lista.">
            <Input id="training-date" name="date" type="date" defaultValue={date} max={org.today} required className="w-44" />
          </Field>
          <fieldset>
            <legend className="mb-2 text-sm font-medium">Presentes</legend>
            <ul className="grid gap-1.5 sm:grid-cols-2">
              {org.members.map((m) => (
                <li key={m.id}>
                  <label className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-muted">
                    <input type="checkbox" name="present" value={m.id} defaultChecked={editing?.attendees.includes(m.id)} className="size-4 accent-shu-500" />
                    {m.displayName}
                  </label>
                </li>
              ))}
            </ul>
          </fieldset>
          <Field label="Observações" htmlFor="training-notes">
            <Textarea id="training-notes" name="notes" rows={2} defaultValue={editing?.notes ?? ""} />
          </Field>
        </OrgForm>
      </section>
      <section className={card}>
        <h2 className={title}>Treinos registrados</h2>
        {org.trainings.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nenhum ainda.</p>
        ) : (
          <ul className="space-y-2 text-sm">
            {org.trainings.slice(0, 30).map((t) => (
              <li key={t.id} className="flex items-center gap-2 rounded-xl bg-muted/50 px-3 py-2">
                <Link href={`/organizacoes/${org.slug}?aba=presenca&data=${t.date}`} className="hover:underline">
                  {formatDay(t.date)}
                </Link>
                <span className="text-muted-foreground">
                  {t.attendees.length} {t.attendees.length === 1 ? "presente" : "presentes"}
                </span>
                <OrgForm slug={org.slug} kind="removeTraining" hidden={{ trainingId: t.id }} submitLabel={<Trash2Icon />} variant="ghost"
                  size="icon-sm" buttonLabel={`Apagar treino de ${formatDay(t.date)}`} className="ml-auto" confirm="Apagar este treino?" />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
