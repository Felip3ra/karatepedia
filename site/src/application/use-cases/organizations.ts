import { isAdmin, normalizeEmail, type User } from "@/domain/accounts/account";
import * as O from "@/domain/organizations/organization";
import { fail, ok, type Result } from "@/domain/shared/result";
import type { Clock, Tokens, UserRepository } from "../ports/accounts";
import type { OrganizationRepository } from "../ports/organizations";

const NOT_FOUND = "Organização não encontrada. Ela não existe ou você não faz parte dela.";
const ONLY_RESPONSIBLE = "Só o responsável da organização pode fazer isto.";

/** "Hoje" no fuso do Brasil: exames e treinos são datas do dojo, não do servidor. */
export const todayIn = (clock: Clock, timeZone = "America/Sao_Paulo") =>
  new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(clock.now());

export interface OrganizationSummary {
  readonly slug: string;
  readonly name: string;
  readonly acronym: string;
  readonly myRole: O.OrganizationRole | null;
  readonly memberCount: number;
}

export interface MemberView extends O.Member {
  readonly nextExam: O.ExamEligibility | null;
  readonly attendance: O.Attendance;
}

export type InviteView = Omit<O.Invite, "tokenHash"> & { readonly active: boolean };

/** O que o usuário vê: o responsável recebe todos os membros, convites e treinos; o aluno, só o próprio registro. */
export interface OrganizationView {
  readonly slug: string;
  readonly name: string;
  readonly acronym: string;
  readonly description: string | null;
  readonly myRole: O.OrganizationRole;
  readonly myMemberId: string;
  readonly today: string;
  readonly ranks: readonly O.Rank[];
  readonly members: readonly MemberView[];
  readonly invites: readonly InviteView[];
  readonly trainings: readonly O.Training[];
}

export class ListOrganizations {
  constructor(private readonly organizations: OrganizationRepository) {}

  /** As organizações do usuário. O admin do site vê todas (para criar e acompanhar). */
  async execute(actor: User | null): Promise<Result<readonly OrganizationSummary[]>> {
    if (!actor) return fail(NOT_FOUND);
    const all = await this.organizations.list();
    return ok(
      all
        .filter((o) => isAdmin(actor) || O.memberFor(o, actor.id))
        .map((o) => ({
          slug: o.slug,
          name: o.name,
          acronym: o.acronym,
          myRole: O.memberFor(o, actor.id)?.role ?? null,
          memberCount: o.members.length,
        }))
        .sort((a, b) => a.name.localeCompare(b.name, "pt-BR")),
    );
  }
}

export class CreateOrganization {
  constructor(
    private readonly organizations: OrganizationRepository,
    private readonly users: UserRepository,
    private readonly tokens: Tokens,
    private readonly clock: Clock,
  ) {}

  async execute(
    actor: User | null,
    input: { name: string; acronym: string; description: string | null; responsibleEmail: string },
  ): Promise<Result<string>> {
    if (!isAdmin(actor)) return fail("Só administradores criam organizações.");
    const responsible = await this.users.findByEmail(normalizeEmail(input.responsibleEmail));
    if (!responsible) return fail(`Não há conta com o e-mail "${input.responsibleEmail.trim()}". A pessoa precisa criar a conta antes.`);
    const created = O.createOrganization(
      { id: this.tokens.newId(), name: input.name, acronym: input.acronym, description: input.description },
      { memberId: this.tokens.newId(), userId: responsible.id, displayName: responsible.displayName },
      todayIn(this.clock),
    );
    if (!created.ok) return created;
    if (await this.organizations.findBySlug(created.value.slug)) return fail("Já existe uma organização com esta sigla.");
    await this.organizations.insert(created.value);
    return ok(created.value.slug);
  }
}

export class GetOrganization {
  constructor(
    private readonly organizations: OrganizationRepository,
    private readonly clock: Clock,
  ) {}

  async execute(actor: User | null, slug: string): Promise<Result<OrganizationView>> {
    const org = actor ? await this.organizations.findBySlug(slug) : null;
    const me = org && actor ? O.memberFor(org, actor.id) : undefined;
    if (!org || !me) return fail(NOT_FOUND);
    const today = todayIn(this.clock);
    const responsible = me.role === "responsible";
    const visible = responsible ? org.members : [me];
    return ok({
      slug: org.slug,
      name: org.name,
      acronym: org.acronym,
      description: org.description,
      myRole: me.role,
      myMemberId: me.id,
      today,
      ranks: O.orderedRanks(org),
      members: [...visible]
        .sort((a, b) => (a.role === b.role ? a.displayName.localeCompare(b.displayName, "pt-BR") : a.role === "responsible" ? -1 : 1))
        .map((m) => ({
          ...m,
          exams: [...m.exams].sort((a, b) => b.date.localeCompare(a.date)),
          nextExam: m.role === "member" ? O.nextExamFor(org, m) : null,
          attendance: O.attendanceOf(org, m),
        })),
      invites: responsible
        ? [...org.invites]
            .sort((a, b) => b.createdOn.localeCompare(a.createdOn))
            .map(({ tokenHash, ...i }) => ({ ...i, active: O.isInviteActive({ ...i, tokenHash }, today) }))
        : [],
      trainings: responsible ? [...org.trainings].sort((a, b) => b.date.localeCompare(a.date)) : [],
    });
  }
}

/** Tudo o que o responsável pode mudar. Cada comando vira uma função pura do domínio. */
export type OrganizationCommand =
  | { readonly kind: "updateDetails"; readonly name: string; readonly acronym: string; readonly description: string | null }
  | { readonly kind: "addMember"; readonly email: string; readonly role: O.OrganizationRole }
  | { readonly kind: "removeMember"; readonly memberId: string }
  | { readonly kind: "setRole"; readonly memberId: string; readonly role: O.OrganizationRole }
  | { readonly kind: "setCurrentRank"; readonly memberId: string; readonly rankId: string | null }
  | { readonly kind: "saveRank"; readonly rankId: string | null; readonly data: O.RankData }
  | { readonly kind: "moveRank"; readonly rankId: string; readonly direction: -1 | 1 }
  | { readonly kind: "removeRank"; readonly rankId: string }
  | { readonly kind: "importProgram"; readonly json: string }
  | { readonly kind: "saveExam"; readonly memberId: string; readonly examId: string | null; readonly exam: O.ExamInput }
  | { readonly kind: "removeExam"; readonly memberId: string; readonly examId: string }
  | {
      readonly kind: "recordTraining";
      readonly date: string;
      readonly presentMemberIds: readonly string[];
      readonly notes: string | null;
    }
  | { readonly kind: "removeTraining"; readonly trainingId: string }
  | { readonly kind: "revokeInvite"; readonly inviteId: string };

export class ChangeOrganization {
  constructor(
    private readonly organizations: OrganizationRepository,
    private readonly users: UserRepository,
    private readonly tokens: Tokens,
    private readonly clock: Clock,
  ) {}

  async execute(actor: User | null, slug: string, command: OrganizationCommand): Promise<Result> {
    const org = actor ? await this.organizations.findBySlug(slug) : null;
    const me = org && actor ? O.memberFor(org, actor.id) : undefined;
    if (!org || !me) return fail(NOT_FOUND);
    if (me.role !== "responsible") return fail(ONLY_RESPONSIBLE);
    const changed = await this.apply(org, me, command);
    if (!changed.ok) return changed;
    await this.organizations.update(changed.value);
    return ok();
  }

  private async apply(org: O.Organization, me: O.Member, c: OrganizationCommand): Promise<Result<O.Organization>> {
    const today = todayIn(this.clock);
    switch (c.kind) {
      case "updateDetails":
        return O.updateDetails(org, c);
      case "addMember": {
        const user = await this.users.findByEmail(normalizeEmail(c.email));
        if (!user) return fail(`Não há conta com o e-mail "${c.email.trim()}". A pessoa precisa criar a conta antes (ou use um link de convite).`);
        return O.addMember(org, { id: this.tokens.newId(), userId: user.id, displayName: user.displayName }, c.role, today);
      }
      case "removeMember":
        return O.removeMember(org, c.memberId);
      case "setRole":
        return O.setRole(org, c.memberId, c.role);
      case "setCurrentRank":
        return O.setCurrentRank(org, c.memberId, c.rankId);
      case "saveRank":
        return O.saveRank(org, c.rankId, c.data, this.tokens.newId());
      case "moveRank":
        return O.moveRank(org, c.rankId, c.direction);
      case "removeRank":
        return O.removeRank(org, c.rankId);
      case "importProgram": {
        const ranks = parseProgram(c.json);
        return ranks ? O.replaceProgram(org, ranks, () => this.tokens.newId()) : fail("Arquivo inválido: use o formato JSON de programa de faixas.");
      }
      case "saveExam":
        return O.saveExam(org, c.memberId, c.examId, c.exam, me.displayName, today, this.tokens.newId());
      case "removeExam":
        return O.removeExam(org, c.memberId, c.examId);
      case "recordTraining":
        return O.recordTraining(org, { id: this.tokens.newId(), ...c, recordedBy: me.displayName }, today);
      case "removeTraining":
        return O.removeTraining(org, c.trainingId);
      case "revokeInvite":
        return O.revokeInvite(org, c.inviteId);
    }
  }
}

/** Lê o JSON de programa ({ "ranks": [...] }), o mesmo formato da versão anterior do site. */
export function parseProgram(json: string): O.RankData[] | null {
  if (!json.trim() || json.length > 500_000) return null;
  let file: unknown;
  try {
    file = JSON.parse(json);
  } catch {
    return null;
  }
  const ranks = (file as { ranks?: unknown })?.ranks;
  if (!Array.isArray(ranks) || ranks.length === 0 || ranks.length > O.MAX_RANKS) return null;
  const str = (v: unknown) => (typeof v === "string" ? v : "");
  const opt = (v: unknown) => (typeof v === "string" ? v : null);
  const list = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
  return ranks.map((r: Record<string, unknown>) => ({
    name: str(r?.name),
    grade: str(r?.grade),
    beltColor: str(r?.beltColor),
    requirements: opt(r?.requirements),
    katas: list(r?.katas),
    kihon: list(r?.kihon),
    kumite: opt(r?.kumite),
    emphasis: opt(r?.emphasis),
    theory: list(r?.theory),
    minMonths: typeof r?.minMonths === "number" ? r.minMonths : O.minMonthsFrom(opt(r?.requirements)),
  }));
}

export class CreateInvite {
  constructor(
    private readonly organizations: OrganizationRepository,
    private readonly tokens: Tokens,
    private readonly clock: Clock,
  ) {}

  /** Devolve o código do convite. Só o hash fica guardado: o link aparece uma vez. */
  async execute(actor: User | null, slug: string, validDays: number): Promise<Result<string>> {
    const org = actor ? await this.organizations.findBySlug(slug) : null;
    const me = org && actor ? O.memberFor(org, actor.id) : undefined;
    if (!org || !me) return fail(NOT_FOUND);
    if (me.role !== "responsible") return fail(ONLY_RESPONSIBLE);
    const token = this.tokens.newSecret();
    const created = O.createInvite(
      org,
      { id: this.tokens.newId(), tokenHash: this.tokens.hash(token), createdBy: me.displayName, validDays },
      todayIn(this.clock),
    );
    if (!created.ok) return created;
    await this.organizations.update(created.value);
    return ok(token);
  }
}

export interface InvitePreview {
  readonly slug: string;
  readonly name: string;
  readonly acronym: string;
  readonly expiresOn: string;
  readonly alreadyMember: boolean;
}

export class GetInvite {
  constructor(
    private readonly organizations: OrganizationRepository,
    private readonly tokens: Tokens,
    private readonly clock: Clock,
  ) {}

  async execute(actor: User | null, token: string): Promise<Result<InvitePreview>> {
    const hash = this.tokens.hash(token);
    const org = await this.organizations.findByInviteHash(hash);
    const invite = org?.invites.find((i) => i.tokenHash === hash);
    if (!org || !invite || !O.isInviteActive(invite, todayIn(this.clock))) return fail(O.ERRORS.invalidInvite);
    return ok({
      slug: org.slug,
      name: org.name,
      acronym: org.acronym,
      expiresOn: invite.expiresOn,
      alreadyMember: !!actor && !!O.memberFor(org, actor.id),
    });
  }
}

export class AcceptInvite {
  constructor(
    private readonly organizations: OrganizationRepository,
    private readonly tokens: Tokens,
    private readonly clock: Clock,
  ) {}

  async execute(actor: User | null, token: string): Promise<Result<string>> {
    if (!actor) return fail("Entre na sua conta para aceitar o convite.");
    const hash = this.tokens.hash(token);
    const org = await this.organizations.findByInviteHash(hash);
    if (!org) return fail(O.ERRORS.invalidInvite);
    if (O.memberFor(org, actor.id)) return ok(org.slug);
    const accepted = O.acceptInvite(org, hash, { id: this.tokens.newId(), userId: actor.id, displayName: actor.displayName }, todayIn(this.clock));
    if (!accepted.ok) return accepted;
    await this.organizations.update(accepted.value);
    return ok(org.slug);
  }
}
