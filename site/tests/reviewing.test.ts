import { describe, expect, it } from "vitest";
import type { ErrorReportRepository, ReviewerInvite, ReviewerInviteStore } from "@/application/ports/reviewing";
import {
  AcceptReviewerInvite,
  CreateReviewerInvite,
  GetReviewerInvite,
  ListErrorReports,
  ReportError,
  ResolveErrorReport,
} from "@/application/use-cases/reviewing";
import type { Role, User } from "@/domain/accounts/account";
import type { ErrorReport } from "@/domain/editorial/error-report";
import type { ContentRow } from "@/application/ports/editorial";
import { content } from "./content";

const user = (roles: Role[], id = "u"): User => ({ id, email: `${id}@x.com`, displayName: `Nome ${id}`, roles });

function setup() {
  let n = 0;
  let now = new Date("2026-01-01T12:00:00Z");
  const clock = { now: () => now };
  const tokens = { newId: () => `id${++n}`, newSecret: () => `segredo${++n}`, hash: (s: string) => `#${s}` };
  const stored = new Map<string, ErrorReport>();
  const reports: ErrorReportRepository = {
    add: async (r) => void stored.set(r.id, r),
    find: async (id) => stored.get(id) ?? null,
    update: async (r) => void stored.set(r.id, r),
    list: async ({ status, take }) => [...stored.values()].filter((r) => !status || r.status === status).slice(0, take),
  };
  const rows = { kata: content.katas, technique: content.techniques };
  const findBySlug = async (type: string, slug: string) =>
    (rows[type as keyof typeof rows] as readonly { slug: string }[]).find((r) => r.slug === slug) as unknown as ContentRow | null;
  const saved = new Map<string, ReviewerInvite>();
  const invites: ReviewerInviteStore = {
    create: async (hash, invite) => void saved.set(hash, invite),
    find: async (hash, at) => {
      const invite = saved.get(hash);
      return invite && invite.expiresAt > at ? invite : null;
    },
    consume: async (hash, at) => {
      const invite = saved.get(hash);
      saved.delete(hash);
      return !!invite && invite.expiresAt > at;
    },
  };
  const roles = new Map<string, readonly Role[]>();
  return {
    stored,
    saved,
    roles,
    report: new ReportError({ findBySlug }, reports, tokens, clock),
    list: new ListErrorReports(reports),
    resolve: new ResolveErrorReport(reports, clock),
    create: new CreateReviewerInvite(invites, tokens, clock),
    get: new GetReviewerInvite(invites, tokens, clock),
    accept: new AcceptReviewerInvite(invites, { setRoles: async (id, r) => void roles.set(id, r) }, tokens, clock),
    advance: (days: number) => (now = new Date(now.getTime() + days * 86_400_000)),
  };
}

const input = { type: "kata" as const, slug: "heian-shodan", movement: 3, text: "  O pé que avança é o direito.  ", name: " Ana " };

describe("avisos de erro", () => {
  it("aceita aviso sem conta, com o nome opcional", async () => {
    const s = setup();
    expect((await s.report.execute(null, input)).ok).toBe(true);
    expect((await s.report.execute(null, { ...input, movement: null, name: null })).ok).toBe(true);
    const [first, second] = [...s.stored.values()];
    expect(first).toMatchObject({ contentTitle: "Heian Shodan", movement: 3, text: "O pé que avança é o direito.", reporterName: "Ana", status: "open" });
    expect(second).toMatchObject({ movement: null, reporterName: null });
  });

  it("quem entrou assina com o nome da conta", async () => {
    const s = setup();
    await s.report.execute(user([]), { ...input, name: "Outra pessoa" });
    expect([...s.stored.values()][0].reporterName).toBe("Nome u");
  });

  it("recusa página, movimento ou texto inválido", async () => {
    const s = setup();
    for (const bad of [{ slug: "nao-existe" }, { movement: 99 }, { text: "errado" }, { text: "x".repeat(1001) }, { name: "x".repeat(81) }])
      expect((await s.report.execute(null, { ...input, ...bad })).ok, JSON.stringify(bad).slice(0, 40)).toBe(false);
    expect((await s.report.execute(null, { ...input, type: "technique", slug: "gedan-barai", movement: 1 })).ok).toBe(false);
    expect(s.stored.size).toBe(0);
  });

  it("só a equipe lê e resolve, uma vez só", async () => {
    const s = setup();
    await s.report.execute(null, input);
    const [id] = s.stored.keys();
    expect((await s.list.execute(user([]), {})).ok).toBe(false);
    expect((await s.list.execute(null, {})).ok).toBe(false);
    expect((await s.resolve.execute(user([]), { id, status: "fixed" })).ok).toBe(false);
    expect((await s.resolve.execute(user(["editor"]), { id, status: "fixed" })).ok).toBe(true);
    expect(s.stored.get(id)).toMatchObject({ status: "fixed", resolvedBy: "Nome u" });
    expect((await s.resolve.execute(user(["editor"]), { id, status: "dismissed" })).ok).toBe(false);
    expect(await s.list.execute(user(["editor"]), { status: "open" })).toEqual({ ok: true, value: [] });
  });
});

describe("convite para revisor", () => {
  const invite = async (s: ReturnType<typeof setup>) => {
    const created = await s.create.execute(user(["admin"], "a"));
    if (!created.ok) throw new Error(created.error);
    return created.value;
  };

  it("só o administrador convida, e o banco não guarda o código", async () => {
    const s = setup();
    for (const who of [null, user([]), user(["editor"]), user(["reviewer"])]) expect((await s.create.execute(who)).ok).toBe(false);
    const token = await invite(s);
    expect([...s.saved.keys()]).toEqual([`#${token}`]);
    expect(await s.get.execute(token)).toMatchObject({ ok: true, value: { createdBy: "Nome a" } });
  });

  it("dá o papel de revisor a uma pessoa só, sem tirar os que ela já tem", async () => {
    const s = setup();
    const token = await invite(s);
    expect((await s.accept.execute(null, token)).ok).toBe(false);
    expect((await s.accept.execute(user(["editor"], "b"), token)).ok).toBe(true);
    expect(s.roles.get("b")).toEqual(["reviewer", "editor"]);
    expect((await s.accept.execute(user([], "c"), token)).ok).toBe(false);
    expect(s.roles.has("c")).toBe(false);
  });

  it("quem já revisa não gasta o convite", async () => {
    const s = setup();
    const token = await invite(s);
    expect((await s.accept.execute(user(["reviewer"], "b"), token)).ok).toBe(true);
    expect((await s.get.execute(token)).ok).toBe(true);
  });

  it("vence em 14 dias, e código inventado não vale", async () => {
    const s = setup();
    const token = await invite(s);
    expect((await s.accept.execute(user([], "b"), "inventado")).ok).toBe(false);
    s.advance(14);
    expect((await s.get.execute(token)).ok).toBe(false);
    expect((await s.accept.execute(user([], "b"), token)).ok).toBe(false);
    expect(s.roles.size).toBe(0);
  });
});
