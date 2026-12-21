import { describe, expect, it } from "vitest";
import type { Clock, Tokens, UserRecord, UserRepository } from "@/application/ports/accounts";
import type { OrganizationRepository } from "@/application/ports/organizations";
import {
  AcceptInvite,
  ChangeOrganization,
  CreateInvite,
  CreateOrganization,
  GetInvite,
  GetOrganization,
  ListOrganizations,
  parseProgram,
} from "@/application/use-cases/organizations";
import type { User } from "@/domain/accounts/account";
import * as O from "@/domain/organizations/organization";
import type { Result } from "@/domain/shared/result";

const TODAY = "2026-12-20";

function value<T>(result: Result<T>): T {
  if (!result.ok) throw new Error(result.error);
  return result.value;
}

const rank = (name: string, extra: Partial<O.RankData> = {}): O.RankData => ({
  name,
  grade: `${name} kyu`,
  beltColor: "#facc15",
  requirements: null,
  katas: [],
  kihon: [],
  kumite: null,
  emphasis: null,
  theory: [],
  minMonths: 3,
  ...extra,
});

/** Organização com responsável (m-sensei), um aluno (m-aluno) e duas faixas (r1, r2). */
function dojo(): O.Organization {
  let org = value(
    O.createOrganization(
      { id: "org", name: "Dojo Teste", acronym: "dojo-1", description: null },
      { memberId: "m-sensei", userId: "u-sensei", displayName: "Sensei" },
      "2026-01-10",
    ),
  );
  org = value(O.addMember(org, { id: "m-aluno", userId: "u-aluno", displayName: "Aluno" }, "member", "2026-01-10"));
  org = value(O.saveRank(org, null, rank("Amarela", { kihon: ["Oi-zuki"], katas: ["heian-shodan"] }), "r1"));
  return value(O.saveRank(org, null, rank("Vermelha"), "r2"));
}

const aluno = (org: O.Organization) => org.members.find((m) => m.id === "m-aluno")!;

const exam = (rankId: string, date: string, passed: boolean, score: O.ExamScore = "good"): O.ExamInput => ({
  rankId,
  date,
  passed,
  notes: null,
  items: [{ section: "kihon", item: "Oi-zuki", score, comment: null }],
});

describe("organização (domínio)", () => {
  it("cria com slug pela sigla e o responsável como membro", () => {
    const org = dojo();
    expect(org.slug).toBe("dojo-1");
    expect(org.acronym).toBe("DOJO-1");
    expect(O.memberFor(org, "u-sensei")?.role).toBe("responsible");
    expect(O.createOrganization({ id: "x", name: "X", acronym: "com espaço", description: null }, { memberId: "m", userId: "u", displayName: "U" }, TODAY).ok).toBe(false);
  });

  it("mantém o slug ao mudar a sigla", () => {
    const org = value(O.updateDetails(dojo(), { name: "Novo nome", acronym: "NOVO", description: "Desc" }));
    expect(org.slug).toBe("dojo-1");
    expect(org.acronym).toBe("NOVO");
  });

  it("não deixa a organização sem responsável", () => {
    const org = dojo();
    expect(O.removeMember(org, "m-sensei")).toEqual({ ok: false, error: O.ERRORS.lastResponsible });
    expect(O.setRole(org, "m-sensei", "member")).toEqual({ ok: false, error: O.ERRORS.lastResponsible });
    expect(O.addMember(org, { id: "m2", userId: "u-aluno", displayName: "Aluno" }, "member", TODAY)).toEqual({ ok: false, error: O.ERRORS.alreadyMember });
  });

  it("reordena faixas e não remove faixa em uso", () => {
    let org = dojo();
    org = value(O.moveRank(org, "r2", -1));
    expect(O.orderedRanks(org).map((r) => r.id)).toEqual(["r2", "r1"]);
    org = value(O.setCurrentRank(org, "m-aluno", "r1"));
    expect(O.removeRank(org, "r1")).toEqual({ ok: false, error: O.ERRORS.rankInUse });
    expect(O.replaceProgram(org, [rank("Branca")], () => "n")).toEqual({ ok: false, error: O.ERRORS.programInUse });
  });

  it("promove pelo último exame aprovado e volta ao apagar", () => {
    let org = value(O.saveExam(dojo(), "m-aluno", null, exam("r1", "2026-06-01", true), "Sensei", TODAY, "e1"));
    expect(aluno(org).currentRankId).toBe("r1");
    org = value(O.saveExam(org, "m-aluno", null, exam("r2", "2026-10-01", false, "insufficient"), "Sensei", TODAY, "e2"));
    expect(aluno(org).currentRankId).toBe("r1");
    expect(O.nextExamFor(org, aluno(org))).toMatchObject({ nextRankId: "r2", eligibleFrom: "2026-09-01" });
    expect(O.toImprove(aluno(org).exams.find((e) => e.id === "e2")!)).toHaveLength(1);
    org = value(O.removeExam(org, "m-aluno", "e1"));
    expect(aluno(org).currentRankId).toBeNull();
  });

  it("recusa exame no futuro, item inválido e exame inexistente", () => {
    const org = dojo();
    expect(O.saveExam(org, "m-aluno", null, exam("r1", "2027-01-01", true), "S", TODAY, "e")).toEqual({ ok: false, error: O.ERRORS.futureExam });
    expect(O.saveExam(org, "m-aluno", null, { ...exam("r1", TODAY, true), items: [{ section: "kihon", item: " ", score: "good", comment: null }] }, "S", TODAY, "e").ok).toBe(false);
    expect(O.saveExam(org, "m-aluno", "nao-existe", exam("r1", TODAY, true), "S", TODAY, "e")).toEqual({ ok: false, error: O.ERRORS.examNotFound });
  });

  it("sugere o resultado pela ficha", () => {
    expect(O.suggestedResult([])).toBeNull();
    expect(O.suggestedResult(["good", "fair"])).toBe(true);
    expect(O.suggestedResult(["excellent", "insufficient"])).toBe(false);
  });

  it("monta a ficha com nomes de kata e sem repetir o kumite na dica", () => {
    const r = { ...rank("A", { kihon: ["Oi-zuki"], katas: ["heian-shodan"], kumite: "Gohon kumite", theory: ["Dōjō kun"] }), id: "r", order: 0 };
    const sheet = O.examSheet(r, (s) => (s === "heian-shodan" ? "Heian Shodan" : s));
    expect(sheet.map((l) => [l.section, l.item])).toEqual([
      ["kihon", "Oi-zuki"],
      ["kata", "Heian Shodan"],
      ["kumite", "Gohon kumite"],
      ["theory", "Dōjō kun"],
    ]);
    expect(sheet[2].hint).toBeNull();
    const long = O.examSheet({ ...r, kumite: "Gohon kumite. Jōdan e chūdan." });
    expect(long.find((l) => l.section === "kumite")?.hint).toBe("Gohon kumite. Jōdan e chūdan.");
  });

  it("convites: vencem, são revogados e contam os usos", () => {
    let org = value(O.createInvite(dojo(), { id: "i1", tokenHash: "h1", createdBy: "Sensei", validDays: 7 }, TODAY));
    const invite = org.invites[0];
    expect(invite.expiresOn).toBe("2026-12-27");
    expect(O.isInviteActive(invite, "2026-12-28")).toBe(false);
    org = value(O.acceptInvite(org, "h1", { id: "m3", userId: "u3", displayName: "Novo" }, TODAY));
    expect(org.invites[0].uses).toBe(1);
    expect(O.memberFor(org, "u3")?.role).toBe("member");
    org = value(O.revokeInvite(org, "i1"));
    expect(O.acceptInvite(org, "h1", { id: "m4", userId: "u4", displayName: "Outro" }, TODAY)).toEqual({ ok: false, error: O.ERRORS.invalidInvite });
  });

  it("presença: um treino por dia, sem data futura, e percentual desde a entrada", () => {
    let org = value(O.recordTraining(dojo(), { id: "t1", date: "2026-12-01", presentMemberIds: ["m-aluno"], notes: null, recordedBy: "S" }, TODAY));
    org = value(O.recordTraining(org, { id: "t2", date: "2026-12-02", presentMemberIds: [], notes: null, recordedBy: "S" }, TODAY));
    org = value(O.recordTraining(org, { id: "t3", date: "2026-12-02", presentMemberIds: ["m-sensei"], notes: null, recordedBy: "S" }, TODAY));
    expect(org.trainings).toHaveLength(2);
    expect(O.attendanceOf(org, aluno(org))).toMatchObject({ present: 1, total: 2, percent: 50 });
    expect(O.recordTraining(org, { id: "t4", date: "2027-01-01", presentMemberIds: [], notes: null, recordedBy: "S" }, TODAY)).toEqual({ ok: false, error: O.ERRORS.futureTraining });
    org = value(O.removeMember(org, "m-aluno"));
    expect(org.trainings.every((t) => !t.attendees.includes("m-aluno"))).toBe(true);
  });

  it("lê o tempo mínimo dos requisitos", () => {
    expect(O.minMonthsFrom("Mínimo de 6 meses na faixa")).toBe(6);
    expect(O.minMonthsFrom("1 ano de prática")).toBe(12);
    expect(O.minMonthsFrom(null)).toBeNull();
  });
});

// ---------- Casos de uso ----------

class MemoryOrganizations implements OrganizationRepository {
  readonly items = new Map<string, O.Organization>();
  async list() {
    return [...this.items.values()];
  }
  async findBySlug(slug: string) {
    return [...this.items.values()].find((o) => o.slug === slug) ?? null;
  }
  async findByInviteHash(hash: string) {
    return [...this.items.values()].find((o) => o.invites.some((i) => i.tokenHash === hash)) ?? null;
  }
  async insert(o: O.Organization) {
    this.items.set(o.id, o);
  }
  async update(o: O.Organization) {
    this.items.set(o.id, o);
  }
}

const user = (id: string, roles: User["roles"] = []): User => ({ id, email: `${id}@x.test`, displayName: id, roles });
const admin = user("u-admin", ["admin"]);
const sensei = user("u-sensei");
const student = user("u-aluno");
const stranger = user("u-outro");

const users: UserRepository = {
  async findByEmail(email) {
    const found = [admin, sensei, student, stranger].find((u) => u.email === email);
    return found ? ({ ...found, passwordHash: "x" } satisfies UserRecord) : null;
  },
  async findById() {
    return null;
  },
  async findByGoogleId() {
    return null;
  },
  async linkGoogle() {},
  async setPasswordHash() {},
  async list() {
    return [];
  },
  async create() {},
  async setRoles() {},
  async countWithRole() {
    return 1;
  },
};

let counter = 0;
const tokens: Tokens = { newId: () => `id-${++counter}`, newSecret: () => `secret-${++counter}`, hash: (s) => `hash:${s}` };
const clock: Clock = { now: () => new Date("2026-12-20T15:00:00Z") };

function setup() {
  const repo = new MemoryOrganizations();
  repo.items.set("org", dojo());
  return {
    repo,
    list: new ListOrganizations(repo),
    create: new CreateOrganization(repo, users, tokens, clock),
    get: new GetOrganization(repo, clock),
    change: new ChangeOrganization(repo, users, tokens, clock),
    invite: new CreateInvite(repo, tokens, clock),
    preview: new GetInvite(repo, tokens, clock),
    accept: new AcceptInvite(repo, tokens, clock),
  };
}

describe("organizações (casos de uso)", () => {
  it("só o admin cria, e o responsável precisa ter conta", async () => {
    const s = setup();
    const input = { name: "Nova", acronym: "NOVA", description: null, responsibleEmail: "u-sensei@x.test" };
    expect((await s.create.execute(sensei, input)).ok).toBe(false);
    expect(await s.create.execute(admin, input)).toEqual({ ok: true, value: "nova" });
    expect((await s.create.execute(admin, input)).ok).toBe(false);
    const missing = await s.create.execute(admin, { ...input, acronym: "X", responsibleEmail: "ninguem@x.test" });
    expect(missing.ok || missing.error).toContain("precisa criar a conta");
  });

  it("quem não é membro não vê a organização; o admin a vê na lista", async () => {
    const s = setup();
    expect((await s.get.execute(stranger, "dojo-1")).ok).toBe(false);
    expect(value(await s.list.execute(stranger))).toHaveLength(0);
    expect(value(await s.list.execute(admin))).toMatchObject([{ slug: "dojo-1", myRole: null }]);
  });

  it("o aluno vê só o próprio registro; o responsável vê todos", async () => {
    const s = setup();
    await s.invite.execute(sensei, "dojo-1", 14);
    const mine = value(await s.get.execute(student, "dojo-1"));
    expect(mine.members.map((m) => m.id)).toEqual(["m-aluno"]);
    expect(mine.invites).toEqual([]);
    const all = value(await s.get.execute(sensei, "dojo-1"));
    expect(all.members.map((m) => m.id)).toEqual(["m-sensei", "m-aluno"]);
    expect(all.invites[0]).not.toHaveProperty("tokenHash");
    expect(all.today).toBe("2026-12-20");
  });

  it("só o responsável altera", async () => {
    const s = setup();
    const command = { kind: "removeMember", memberId: "m-aluno" } as const;
    expect(await s.change.execute(student, "dojo-1", command)).toEqual({ ok: false, error: "Só o responsável da organização pode fazer isto." });
    expect((await s.invite.execute(student, "dojo-1", 7)).ok).toBe(false);
    expect((await s.change.execute(sensei, "dojo-1", command)).ok).toBe(true);
    expect(s.repo.items.get("org")!.members).toHaveLength(1);
  });

  it("registra exame com o nome de quem avaliou", async () => {
    const s = setup();
    const saved = await s.change.execute(sensei, "dojo-1", { kind: "saveExam", memberId: "m-aluno", examId: null, exam: exam("r1", "2026-12-20", true) });
    expect(saved.ok).toBe(true);
    expect(aluno(s.repo.items.get("org")!).exams[0]).toMatchObject({ recordedBy: "Sensei", passed: true });
  });

  it("convite: o código aparece uma vez e só o hash fica guardado", async () => {
    const s = setup();
    const token = value(await s.invite.execute(sensei, "dojo-1", 30));
    const stored = s.repo.items.get("org")!.invites[0];
    expect(stored.tokenHash).toBe(`hash:${token}`);
    expect(JSON.stringify(stored)).not.toContain(`"${token}"`);
    expect(value(await s.preview.execute(stranger, token))).toMatchObject({ slug: "dojo-1", alreadyMember: false });
    expect((await s.preview.execute(stranger, "errado")).ok).toBe(false);
    expect((await s.accept.execute(null, token)).ok).toBe(false);
    expect(await s.accept.execute(stranger, token)).toEqual({ ok: true, value: "dojo-1" });
    expect(await s.accept.execute(stranger, token)).toEqual({ ok: true, value: "dojo-1" });
    expect(s.repo.items.get("org")!.invites[0].uses).toBe(1);
  });

  it("importa programa em JSON e recusa arquivo inválido", async () => {
    const s = setup();
    const empty = new MemoryOrganizations();
    const fresh = value(
      O.createOrganization({ id: "o2", name: "Vazio", acronym: "VAZIO", description: null }, { memberId: "ms", userId: "u-sensei", displayName: "Sensei" }, TODAY),
    );
    empty.items.set("o2", fresh);
    const change = new ChangeOrganization(empty, users, tokens, clock);
    const json = JSON.stringify({ ranks: [{ name: "Branca", grade: "9º kyu", beltColor: "#fff", requirements: "3 meses", katas: ["heian-shodan"] }] });
    expect((await change.execute(sensei, "vazio", { kind: "importProgram", json })).ok).toBe(true);
    expect(empty.items.get("o2")!.ranks[0]).toMatchObject({ name: "Branca", minMonths: 3, katas: ["heian-shodan"] });
    expect((await s.change.execute(sensei, "dojo-1", { kind: "importProgram", json: "{" })).ok).toBe(false);
    expect(parseProgram(JSON.stringify({ ranks: [] }))).toBeNull();
  });
});
