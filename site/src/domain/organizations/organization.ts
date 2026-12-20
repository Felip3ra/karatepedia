import { fail, ok, type Result } from "../shared/result";

/**
 * Organização (associação ou dojo) com membros e um programa de faixas próprio.
 * É dado privado dos membros, não conteúdo da enciclopédia: não exige fonte nem revisão.
 * Agregado imutável: toda mudança passa por uma função daqui e devolve uma organização nova,
 * para as regras (último responsável, faixa atual, presença) valerem sempre.
 * Datas são dias no formato ISO (AAAA-MM-DD).
 */

export const ORGANIZATION_ROLES = ["member", "responsible"] as const;
export type OrganizationRole = (typeof ORGANIZATION_ROLES)[number];

export const EXAM_SECTIONS = ["kihon", "kata", "kumite", "theory"] as const;
export type ExamSection = (typeof EXAM_SECTIONS)[number];

export const EXAM_SCORES = ["insufficient", "fair", "good", "excellent"] as const;
export type ExamScore = (typeof EXAM_SCORES)[number];

export interface ExamItem {
  readonly section: ExamSection;
  readonly item: string;
  readonly score: ExamScore;
  readonly comment: string | null;
}

export interface Exam {
  readonly id: string;
  readonly rankId: string;
  readonly date: string;
  readonly passed: boolean;
  readonly notes: string | null;
  readonly recordedBy: string;
  readonly items: readonly ExamItem[];
}

export interface Member {
  readonly id: string;
  readonly userId: string;
  readonly displayName: string;
  readonly role: OrganizationRole;
  readonly joinedOn: string;
  readonly currentRankId: string | null;
  readonly exams: readonly Exam[];
}

export interface RankData {
  readonly name: string;
  readonly grade: string;
  readonly beltColor: string;
  readonly requirements: string | null;
  readonly katas: readonly string[];
  readonly kihon: readonly string[];
  readonly kumite: string | null;
  readonly emphasis: string | null;
  readonly theory: readonly string[];
  readonly minMonths: number | null;
}

export interface Rank extends RankData {
  readonly id: string;
  readonly order: number;
}

export interface Invite {
  readonly id: string;
  readonly tokenHash: string;
  readonly createdBy: string;
  readonly createdOn: string;
  readonly expiresOn: string;
  readonly revoked: boolean;
  readonly uses: number;
}

export interface Training {
  readonly id: string;
  readonly date: string;
  readonly notes: string | null;
  readonly recordedBy: string;
  readonly attendees: readonly string[];
}

export interface Organization {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
  readonly acronym: string;
  readonly description: string | null;
  readonly members: readonly Member[];
  readonly ranks: readonly Rank[];
  readonly invites: readonly Invite[];
  readonly trainings: readonly Training[];
}

export const MAX_EXAM_ITEMS = 100;
export const MAX_INVITE_DAYS = 60;
export const MAX_RANKS = 40;
const DEFAULT_BELT = "#d6d3d1";

export const ERRORS = {
  nameRequired: "Informe o nome e a sigla da organização.",
  acronymFormat: "A sigla usa só letras, números e hífen (até 20).",
  alreadyMember: "Esta pessoa já faz parte da organização.",
  memberNotFound: "Membro não encontrado.",
  lastResponsible: "A organização precisa de pelo menos um responsável.",
  rankNameRequired: "Informe o nome e a graduação da faixa.",
  rankNotFound: "Faixa não encontrada no programa.",
  rankInUse: "Há alunos com esta faixa ou com exames nela: não é possível removê-la.",
  programInUse: "O programa já está em uso por alunos: altere as faixas uma a uma.",
  futureTraining: "A data do treino não pode estar no futuro.",
  trainingNotFound: "Treino não encontrado.",
  invalidInvite: "Convite inválido, vencido ou revogado. Peça um link novo ao seu sensei.",
  examNotFound: "Exame não encontrado.",
  invalidExamItem: "A ficha tem um item sem nome ou com conceito inválido.",
  futureExam: "A data do exame não pode estar no futuro.",
  invalidDate: "Use uma data válida.",
} as const;

// ---------- Datas ----------

const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
export const isDay = (value: string): boolean => DAY_RE.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`));

export function addDays(day: string, days: number): string {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Soma meses mantendo o dia; se o mês não tem o dia (31/01 + 1 mês), usa o último dia do mês. */
export function addMonths(day: string, months: number): string {
  const [y, m, d] = day.split("-").map(Number);
  const target = new Date(Date.UTC(y, m - 1 + months, 1));
  const lastDay = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  target.setUTCDate(Math.min(d, lastDay));
  return target.toISOString().slice(0, 10);
}

// ---------- Criação e dados ----------

const clean = (text: string | null | undefined): string | null => text?.trim() || null;

export function slugFromAcronym(acronym: string): string {
  return acronym.trim().toLowerCase();
}

export function createOrganization(
  input: { id: string; name: string; acronym: string; description: string | null },
  responsible: { memberId: string; userId: string; displayName: string },
  today: string,
): Result<Organization> {
  const name = input.name.trim();
  const acronym = input.acronym.trim();
  if (!name || !acronym || name.length > 120) return fail(ERRORS.nameRequired);
  if (!/^[A-Za-z0-9-]{1,20}$/.test(acronym)) return fail(ERRORS.acronymFormat);
  const org: Organization = {
    id: input.id,
    slug: slugFromAcronym(acronym),
    name,
    acronym: acronym.toUpperCase(),
    description: clean(input.description)?.slice(0, 500) ?? null,
    members: [],
    ranks: [],
    invites: [],
    trainings: [],
  };
  return addMember(org, { id: responsible.memberId, userId: responsible.userId, displayName: responsible.displayName }, "responsible", today);
}

/** Muda nome, sigla e descrição. O slug continua o mesmo, para não quebrar links já enviados aos alunos. */
export function updateDetails(org: Organization, input: { name: string; acronym: string; description: string | null }): Result<Organization> {
  const name = input.name.trim();
  const acronym = input.acronym.trim();
  if (!name || !acronym || name.length > 120) return fail(ERRORS.nameRequired);
  if (!/^[A-Za-z0-9-]{1,20}$/.test(acronym)) return fail(ERRORS.acronymFormat);
  return ok({ ...org, name, acronym: acronym.toUpperCase(), description: clean(input.description)?.slice(0, 500) ?? null });
}

// ---------- Membros ----------

export const memberFor = (org: Organization, userId: string): Member | undefined => org.members.find((m) => m.userId === userId);

const responsibleCount = (org: Organization) => org.members.filter((m) => m.role === "responsible").length;
const isLastResponsible = (org: Organization, member: Member) => member.role === "responsible" && responsibleCount(org) === 1;

export function addMember(
  org: Organization,
  person: { id: string; userId: string; displayName: string },
  role: OrganizationRole,
  today: string,
): Result<Organization> {
  if (memberFor(org, person.userId)) return fail(ERRORS.alreadyMember);
  const member: Member = {
    id: person.id,
    userId: person.userId,
    displayName: person.displayName.trim(),
    role,
    joinedOn: today,
    currentRankId: null,
    exams: [],
  };
  return ok({ ...org, members: [...org.members, member] });
}

export function removeMember(org: Organization, memberId: string): Result<Organization> {
  const member = org.members.find((m) => m.id === memberId);
  if (!member) return fail(ERRORS.memberNotFound);
  if (isLastResponsible(org, member)) return fail(ERRORS.lastResponsible);
  return ok({
    ...org,
    members: org.members.filter((m) => m.id !== memberId),
    trainings: org.trainings.map((t) => ({ ...t, attendees: t.attendees.filter((a) => a !== memberId) })),
  });
}

export function setRole(org: Organization, memberId: string, role: OrganizationRole): Result<Organization> {
  const member = org.members.find((m) => m.id === memberId);
  if (!member) return fail(ERRORS.memberNotFound);
  if (role !== "responsible" && isLastResponsible(org, member)) return fail(ERRORS.lastResponsible);
  return ok(updateMember(org, memberId, (m) => ({ ...m, role })));
}

export function setCurrentRank(org: Organization, memberId: string, rankId: string | null): Result<Organization> {
  if (!org.members.some((m) => m.id === memberId)) return fail(ERRORS.memberNotFound);
  if (rankId && !org.ranks.some((r) => r.id === rankId)) return fail(ERRORS.rankNotFound);
  return ok(updateMember(org, memberId, (m) => ({ ...m, currentRankId: rankId })));
}

function updateMember(org: Organization, memberId: string, change: (m: Member) => Member): Organization {
  return { ...org, members: org.members.map((m) => (m.id === memberId ? change(m) : m)) };
}

// ---------- Programa de faixas ----------

export const orderedRanks = (org: Organization): Rank[] => [...org.ranks].sort((a, b) => a.order - b.order);

function normalizeRank(data: RankData): RankData {
  const list = (items: readonly string[]) => items.map((i) => i.trim()).filter(Boolean);
  return {
    name: data.name.trim(),
    grade: data.grade.trim(),
    beltColor: /^#[0-9a-fA-F]{6}$/.test(data.beltColor) ? data.beltColor.toLowerCase() : DEFAULT_BELT,
    requirements: clean(data.requirements),
    katas: list(data.katas),
    kihon: list(data.kihon),
    kumite: clean(data.kumite),
    emphasis: clean(data.emphasis),
    theory: list(data.theory),
    minMonths: data.minMonths && data.minMonths > 0 && data.minMonths <= 240 ? Math.round(data.minMonths) : null,
  };
}

/** Cria (rankId nulo, entra no fim do programa) ou edita uma faixa. */
export function saveRank(org: Organization, rankId: string | null, data: RankData, newId: string): Result<Organization> {
  const rank = normalizeRank(data);
  if (!rank.name || !rank.grade) return fail(ERRORS.rankNameRequired);
  if (!rankId) {
    if (org.ranks.length >= MAX_RANKS) return fail(`O programa tem no máximo ${MAX_RANKS} faixas.`);
    const order = Math.max(0, ...org.ranks.map((r) => r.order)) + 1;
    return ok({ ...org, ranks: [...org.ranks, { ...rank, id: newId, order }] });
  }
  if (!org.ranks.some((r) => r.id === rankId)) return fail(ERRORS.rankNotFound);
  return ok({ ...org, ranks: org.ranks.map((r) => (r.id === rankId ? { ...r, ...rank } : r)) });
}

/** Troca a faixa de lugar com a vizinha (direção -1 sobe, 1 desce). Nas pontas não faz nada. */
export function moveRank(org: Organization, rankId: string, direction: -1 | 1): Result<Organization> {
  const ordered = orderedRanks(org);
  const index = ordered.findIndex((r) => r.id === rankId);
  if (index < 0) return fail(ERRORS.rankNotFound);
  const target = index + direction;
  if (target < 0 || target >= ordered.length) return ok(org);
  const [a, b] = [ordered[index], ordered[target]];
  return ok({
    ...org,
    ranks: org.ranks.map((r) => (r.id === a.id ? { ...r, order: b.order } : r.id === b.id ? { ...r, order: a.order } : r)),
  });
}

export function removeRank(org: Organization, rankId: string): Result<Organization> {
  if (!org.ranks.some((r) => r.id === rankId)) return fail(ERRORS.rankNotFound);
  if (org.members.some((m) => m.currentRankId === rankId || m.exams.some((e) => e.rankId === rankId)))
    return fail(ERRORS.rankInUse);
  return ok({ ...org, ranks: org.ranks.filter((r) => r.id !== rankId) });
}

/** Troca o programa inteiro (importação). Só enquanto nenhum aluno tem faixa ou exame. */
export function replaceProgram(org: Organization, ranks: readonly RankData[], newId: () => string): Result<Organization> {
  if (org.members.some((m) => m.currentRankId || m.exams.length > 0)) return fail(ERRORS.programInUse);
  if (ranks.length === 0 || ranks.length > MAX_RANKS) return fail(`O programa precisa ter de 1 a ${MAX_RANKS} faixas.`);
  const normalized = ranks.map(normalizeRank);
  if (normalized.some((r) => !r.name || !r.grade)) return fail(ERRORS.rankNameRequired);
  return ok({ ...org, ranks: normalized.map((r, i) => ({ ...r, id: newId(), order: i + 1 })) });
}

/** Arquivos antigos não têm "minMonths": aproveita o primeiro prazo escrito nos requisitos ("3 meses", "1 ano"). */
export function minMonthsFrom(requirements: string | null | undefined): number | null {
  const match = /(\d{1,3})\s*(m[eê]s|meses|anos?)\b/i.exec(requirements ?? "");
  if (!match) return null;
  const amount = Number(match[1]);
  return match[2].toLowerCase().startsWith("ano") ? amount * 12 : amount;
}

// ---------- Exames ----------

/** A ficha sugere aprovação quando nenhum item ficou insuficiente; nulo quando nada foi avaliado. A decisão é do responsável. */
export function suggestedResult(scores: readonly ExamScore[]): boolean | null {
  return scores.length === 0 ? null : scores.every((s) => s !== "insufficient");
}

/** Itens que pedem atenção (insuficiente ou regular), para o aluno saber o que treinar. */
export const toImprove = (exam: Exam): ExamItem[] => exam.items.filter((i) => i.score === "insufficient" || i.score === "fair");

export interface ExamInput {
  readonly rankId: string;
  readonly date: string;
  readonly passed: boolean;
  readonly notes: string | null;
  readonly items: readonly ExamItem[];
}

function validateExam(org: Organization, member: Member | undefined, input: ExamInput, today: string): string | null {
  if (
    input.items.length > MAX_EXAM_ITEMS ||
    input.items.some(
      (i) => !i.item.trim() || !EXAM_SECTIONS.includes(i.section) || !EXAM_SCORES.includes(i.score),
    )
  )
    return ERRORS.invalidExamItem;
  if (!member) return ERRORS.memberNotFound;
  if (!org.ranks.some((r) => r.id === input.rankId)) return ERRORS.rankNotFound;
  if (!isDay(input.date)) return ERRORS.invalidDate;
  return input.date > today ? ERRORS.futureExam : null;
}

/** A faixa atual acompanha o exame aprovado mais recente. */
function latestPassedRank(exams: readonly Exam[]): string | null {
  return [...exams].filter((e) => e.passed).sort((a, b) => b.date.localeCompare(a.date))[0]?.rankId ?? null;
}

function toExam(id: string, input: ExamInput, recordedBy: string): Exam {
  return {
    id,
    rankId: input.rankId,
    date: input.date,
    passed: input.passed,
    notes: clean(input.notes),
    recordedBy,
    items: input.items.map((i) => ({ ...i, item: i.item.trim().slice(0, 200), comment: clean(i.comment) })),
  };
}

/** Registra um exame (examId nulo) ou corrige um existente. */
export function saveExam(
  org: Organization,
  memberId: string,
  examId: string | null,
  input: ExamInput,
  recordedBy: string,
  today: string,
  newId: string,
): Result<Organization> {
  const member = org.members.find((m) => m.id === memberId);
  if (member && examId && !member.exams.some((e) => e.id === examId)) return fail(ERRORS.examNotFound);
  const invalid = validateExam(org, member, input, today);
  if (invalid) return fail(invalid);
  return ok(
    updateMember(org, memberId, (m) => {
      const exams = [...m.exams.filter((e) => e.id !== examId), toExam(examId ?? newId, input, recordedBy)];
      return { ...m, exams, currentRankId: latestPassedRank(exams) ?? m.currentRankId };
    }),
  );
}

/**
 * Apaga um exame. A faixa volta à do aprovado mais recente; se não sobrou nenhum e a faixa atual
 * tinha vindo deste exame, o aluno fica sem faixa. Uma faixa definida à mão (sem exame) é mantida.
 */
export function removeExam(org: Organization, memberId: string, examId: string): Result<Organization> {
  const member = org.members.find((m) => m.id === memberId);
  if (!member) return fail(ERRORS.memberNotFound);
  const exam = member.exams.find((e) => e.id === examId);
  if (!exam) return fail(ERRORS.examNotFound);
  return ok(
    updateMember(org, memberId, (m) => {
      const exams = m.exams.filter((e) => e.id !== examId);
      const fallback = exam.passed && m.currentRankId === exam.rankId ? null : m.currentRankId;
      return { ...m, exams, currentRankId: latestPassedRank(exams) ?? fallback };
    }),
  );
}

export interface ExamEligibility {
  readonly nextRankId: string;
  readonly since: string;
  /** Nulo: a faixa não tem tempo mínimo cadastrado. */
  readonly eligibleFrom: string | null;
}

/** Data da última graduação (ou da entrada): é dela que contam o tempo mínimo e a presença. */
export function lastPromotion(member: Member): string {
  return [...member.exams.filter((e) => e.passed).map((e) => e.date), member.joinedOn].sort().at(-1)!;
}

/** Próximo exame: a faixa seguinte e a partir de quando o aluno cumpre o tempo mínimo. */
export function nextExamFor(org: Organization, member: Member): ExamEligibility | null {
  const ranks = orderedRanks(org);
  const current = ranks.find((r) => r.id === member.currentRankId);
  const next = current ? ranks.find((r) => r.order > current.order) : ranks[0];
  if (!next) return null;
  const since = lastPromotion(member);
  return { nextRankId: next.id, since, eligibleFrom: next.minMonths ? addMonths(since, next.minMonths) : null };
}

/** Linha da ficha de avaliação montada a partir do programa da faixa: kihon, katas, kumite e teoria. */
export interface SheetLine {
  readonly section: ExamSection;
  readonly item: string;
  readonly hint: string | null;
}

export function examSheet(rank: Rank | undefined, kataName: (slug: string) => string = (s) => s): SheetLine[] {
  if (!rank) return [];
  const line = (section: ExamSection, item: string, hint: string | null = null): SheetLine => ({ section, item: item.slice(0, 200), hint });
  const kumiteItem = rank.kumite?.split(".")[0].trim() || "Kumite";
  const kumiteText = rank.kumite?.trim().replace(/\.$/, "");
  // A frase inteira só vira dica quando é mais longa que o item (senão repetiria o mesmo texto).
  const kumite = rank.kumite ? [line("kumite", kumiteItem, kumiteText === kumiteItem ? null : rank.kumite)] : [];
  return [
    ...rank.kihon.map((k) => line("kihon", k)),
    ...rank.katas.map((k) => line("kata", kataName(k))),
    ...kumite,
    ...rank.theory.map((t) => line("theory", t)),
  ];
}

// ---------- Convites ----------

/**
 * Link de convite para alunos. Só o hash do código fica guardado: o link aparece uma vez para o responsável copiar.
 * O mesmo link serve para vários alunos até vencer ou ser revogado.
 */
export function createInvite(
  org: Organization,
  input: { id: string; tokenHash: string; createdBy: string; validDays: number },
  today: string,
): Result<Organization> {
  if (!input.tokenHash || input.validDays < 1 || input.validDays > MAX_INVITE_DAYS) return fail(ERRORS.invalidInvite);
  const invite: Invite = {
    id: input.id,
    tokenHash: input.tokenHash,
    createdBy: input.createdBy,
    createdOn: today,
    expiresOn: addDays(today, input.validDays),
    revoked: false,
    uses: 0,
  };
  return ok({ ...org, invites: [...org.invites, invite] });
}

export function revokeInvite(org: Organization, inviteId: string): Result<Organization> {
  if (!org.invites.some((i) => i.id === inviteId)) return fail(ERRORS.invalidInvite);
  return ok({ ...org, invites: org.invites.map((i) => (i.id === inviteId ? { ...i, revoked: true } : i)) });
}

export const isInviteActive = (invite: Invite, today: string): boolean => !invite.revoked && today <= invite.expiresOn;

/** Entra como aluno pelo link de convite. */
export function acceptInvite(
  org: Organization,
  tokenHash: string,
  person: { id: string; userId: string; displayName: string },
  today: string,
): Result<Organization> {
  const invite = org.invites.find((i) => i.tokenHash === tokenHash);
  if (!invite || !isInviteActive(invite, today)) return fail(ERRORS.invalidInvite);
  const added = addMember(org, person, "member", today);
  if (!added.ok) return added;
  return ok({ ...added.value, invites: added.value.invites.map((i) => (i.id === invite.id ? { ...i, uses: i.uses + 1 } : i)) });
}

// ---------- Presença ----------

/** Registra a chamada de um treino. Um treino por dia: registrar de novo a mesma data substitui a lista. */
export function recordTraining(
  org: Organization,
  input: { id: string; date: string; presentMemberIds: readonly string[]; notes: string | null; recordedBy: string },
  today: string,
): Result<Organization> {
  if (!isDay(input.date)) return fail(ERRORS.invalidDate);
  if (input.date > today) return fail(ERRORS.futureTraining);
  if (input.presentMemberIds.some((id) => !org.members.some((m) => m.id === id))) return fail(ERRORS.memberNotFound);
  const existing = org.trainings.find((t) => t.date === input.date);
  const training: Training = {
    id: existing?.id ?? input.id,
    date: input.date,
    notes: clean(input.notes),
    recordedBy: input.recordedBy,
    attendees: [...new Set(input.presentMemberIds)],
  };
  return ok({ ...org, trainings: [...org.trainings.filter((t) => t.date !== input.date), training] });
}

export function removeTraining(org: Organization, trainingId: string): Result<Organization> {
  if (!org.trainings.some((t) => t.id === trainingId)) return fail(ERRORS.trainingNotFound);
  return ok({ ...org, trainings: org.trainings.filter((t) => t.id !== trainingId) });
}

export interface Attendance {
  readonly since: string;
  readonly present: number;
  readonly total: number;
  readonly percent: number | null;
}

/** Presença desde a última graduação (ou desde a entrada): treinos em que esteve, de quantos registrados. */
export function attendanceOf(org: Organization, member: Member): Attendance {
  const since = lastPromotion(member);
  const period = org.trainings.filter((t) => t.date >= since);
  const present = period.filter((t) => t.attendees.includes(member.id)).length;
  return { since, present, total: period.length, percent: period.length ? Math.round((100 * present) / period.length) : null };
}
