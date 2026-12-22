import { describe, expect, it } from "vitest";
import type {
  ExternalIdentity,
  IdentityProvider,
  Mail,
  PasswordHasher,
  PasswordResetStore,
  SessionStore,
  Tokens,
  UserRecord,
  UserRepository,
} from "@/application/ports/accounts";
import type { ContentEditor, ContentRow, EditorialStore } from "@/application/ports/editorial";
import {
  ListUsers,
  Register,
  RequestPasswordReset,
  ResetPassword,
  Sessions,
  SetUserRole,
  SignIn,
  SignInWithGoogle,
} from "@/application/use-cases/accounts";
import { CreateSource, SaveContent } from "@/application/use-cases/editing";
import { ListPendingChecks, ListReviewQueue, ReviewContent } from "@/application/use-cases/editorial";
import { changeRole, initialRoles, validateRegistration, type Role, type User } from "@/domain/accounts/account";
import { decide, markEdited, type ContentType, type EditableType, type EditorialEvent, type ReviewState } from "@/domain/editorial/editorial";
import { createPicture, createVideo, isFreeLicense, parseYouTubeId } from "@/domain/editorial/media";
import { excerpt, findPendingChecks } from "@/domain/editorial/pending-checks";
import type { Source } from "@/domain/sources/source";
import { content } from "./content";
import * as repos from "./fakes";

// ---------- Domínio ----------

describe("contas", () => {
  const admin: User = { id: "a", email: "a@x.com", displayName: "A", roles: ["admin"] };

  it("valida o cadastro", () => {
    expect(validateRegistration({ email: "x", displayName: "Ana", password: "1234567890" }).ok).toBe(false);
    expect(validateRegistration({ email: "a@b.co", displayName: "A", password: "1234567890" }).ok).toBe(false);
    expect(validateRegistration({ email: "a@b.co", displayName: "Ana", password: "curta" }).ok).toBe(false);
    expect(validateRegistration({ email: " A@B.co ", displayName: "Ana", password: "1234567890" }).ok).toBe(true);
  });

  it("ninguém tira o próprio admin, e o site nunca fica sem admin", () => {
    expect(changeRole(admin, "admin", false, "a", 2)).toEqual({ ok: false, error: expect.stringContaining("próprio") });
    expect(changeRole(admin, "admin", false, "b", 1)).toEqual({ ok: false, error: expect.stringContaining("pelo menos um") });
    expect(changeRole(admin, "admin", false, "b", 2)).toEqual({ ok: true, value: [] });
  });

  it("liga papéis sem repetir e na ordem canônica", () => {
    const editor: User = { ...admin, roles: ["editor"] };
    expect(changeRole(editor, "reviewer", true, "x", 1)).toEqual({ ok: true, value: ["reviewer", "editor"] });
    expect(changeRole(editor, "editor", true, "x", 1)).toEqual({ ok: true, value: ["editor"] });
  });

  it("e-mails da lista ADMIN_EMAILS entram como admin", () => {
    expect(initialRoles("Sensei@Dojo.com", ["sensei@dojo.com"])).toEqual(["admin"]);
    expect(initialRoles("aluno@dojo.com", ["sensei@dojo.com"])).toEqual([]);
  });
});

describe("fluxo editorial", () => {
  const cited: ReviewState = { reviewStatus: "draft", reviewedBy: null, citations: [{ sourceId: "s1", locator: null }] };

  it("envia, aprova e devolve seguindo as regras", () => {
    const sent = decide(cited, "submit", "Editor", null);
    expect(sent.ok && sent.value.state.reviewStatus).toBe("pendingReview");
    const pending = { ...cited, reviewStatus: "pendingReview" as const };
    expect(decide(pending, "submit", "Editor", null).ok).toBe(false);
    const approved = decide(pending, "approve", " Sensei ", null);
    expect(approved.ok && approved.value.state).toMatchObject({ reviewStatus: "reviewed", reviewedBy: "Sensei" });
    expect(decide(cited, "approve", "Sensei", null).ok).toBe(false);
    expect(decide(pending, "requestChanges", "Sensei", "  ").ok).toBe(false);
    const returned = decide(pending, "requestChanges", "Sensei", "Conferir a data");
    expect(returned.ok && returned.value).toMatchObject({ action: "changesRequested", state: { reviewStatus: "draft" } });
  });

  it("nada é enviado ou aprovado sem fonte", () => {
    const empty = { ...cited, citations: [] };
    expect(decide(empty, "submit", "E", null).ok).toBe(false);
    expect(decide({ ...empty, reviewStatus: "pendingReview" }, "approve", "S", null).ok).toBe(false);
  });

  it("editar devolve para a fila e exige o resumo da mudança", () => {
    expect(markEdited([], "x").ok).toBe(false);
    expect(markEdited(cited.citations, " ").ok).toBe(false);
    const edited = markEdited(
      [
        { sourceId: "s1", locator: " p. 3 " },
        { sourceId: "s1", locator: "p. 3" },
      ],
      "Corrigi",
    );
    expect(edited).toEqual({
      ok: true,
      value: { reviewStatus: "pendingReview", reviewedBy: null, citations: [{ sourceId: "s1", locator: "p. 3" }] },
    });
  });
});

describe("mídia", () => {
  it("só aceita licenças livres", () => {
    for (const ok of ["CC BY-SA 4.0", "CC BY 2.0", "CC0", "Domínio público", "Public domain"]) expect(isFreeLicense(ok)).toBe(true);
    for (const no of ["CC BY-NC 4.0", "CC BY-ND 3.0", "Todos os direitos reservados", ""]) expect(isFreeLicense(no)).toBe(false);
  });

  it("só aceita imagens da Wikimedia Commons, com crédito", () => {
    const base = {
      url: "https://upload.wikimedia.org/wikipedia/commons/a/ab/X.jpg",
      sourcePage: "https://commons.wikimedia.org/wiki/File:X.jpg",
      author: "Autor",
      license: "CC BY-SA 4.0",
      licenseUrl: "",
      caption: "Legenda",
    };
    expect(createPicture(base)).toMatchObject({ ok: true, value: { licenseUrl: null } });
    expect(createPicture({ ...base, url: "" })).toEqual({ ok: true, value: null });
    expect(createPicture({ ...base, url: "https://example.com/x.jpg" }).ok).toBe(false);
    expect(createPicture({ ...base, author: " " }).ok).toBe(false);
    expect(createPicture({ ...base, license: "CC BY-NC 2.0" }).ok).toBe(false);
  });

  it("lê links do YouTube e recusa outros sites", () => {
    expect(parseYouTubeId("https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=10")).toBe("dQw4w9WgXcQ");
    expect(parseYouTubeId("https://youtu.be/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
    expect(parseYouTubeId("https://youtube.com/shorts/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
    expect(parseYouTubeId("http://youtu.be/dQw4w9WgXcQ")).toBeNull();
    expect(parseYouTubeId("https://vimeo.com/123")).toBeNull();
    const video = createVideo({ url: "https://youtube.com/shorts/dQw4w9WgXcQ", channel: "JKA", caption: "Kata", isVertical: false });
    expect(video).toMatchObject({ ok: true, value: { isVertical: true, channel: "JKA" } });
    expect(createVideo({ url: "https://youtu.be/dQw4w9WgXcQ", channel: "", caption: "x", isVertical: false }).ok).toBe(false);
  });
});

describe("avisos Conferir", () => {
  it("recorta a frase do aviso", () => {
    expect(excerpt("Kata longa. Conferir a contagem: 29. Outra frase.")).toBe("Conferir a contagem: 29.");
    expect(excerpt("Sem aviso.")).toBeNull();
  });

  it("encontra os avisos do conteúdo real", () => {
    const checks = findPendingChecks(content);
    expect(checks.length).toBeGreaterThan(0);
    expect(checks.every((c) => c.url.startsWith("/"))).toBe(true);
    const kinds = checks.map((c) => c.kind);
    expect([...kinds].sort((a, b) => ["kataCount", "stepByStep", "competitionRule", "kumite", "history"].indexOf(a) - ["kataCount", "stepByStep", "competitionRule", "kumite", "history"].indexOf(b))).toEqual(kinds);
  });
});

// ---------- Casos de uso ----------

function fakeAccounts() {
  const users = new Map<string, UserRecord>();
  const sessionsById = new Map<string, { userId: string; expiresAt: Date }>();
  let n = 0;
  const repo: UserRepository = {
    findByEmail: async (email) => [...users.values()].find((u) => u.email === email) ?? null,
    findById: async (id) => users.get(id) ?? null,
    findByGoogleId: async (g) => [...users.values()].find((u) => u.googleId === g) ?? null,
    linkGoogle: async (id, googleId) => void users.set(id, { ...users.get(id)!, googleId }),
    setPasswordHash: async (id, passwordHash) => void users.set(id, { ...users.get(id)!, passwordHash }),
    list: async () => [...users.values()],
    create: async (u) => void users.set(u.id, u),
    setRoles: async (id, roles) => void users.set(id, { ...users.get(id)!, roles }),
    countWithRole: async (role) => [...users.values()].filter((u) => u.roles.includes(role)).length,
  };
  const store: SessionStore = {
    create: async (hash, userId, expiresAt) => void sessionsById.set(hash, { userId, expiresAt }),
    findUserId: async (hash, now) => {
      const s = sessionsById.get(hash);
      return s && s.expiresAt > now ? s.userId : null;
    },
    delete: async (hash) => void sessionsById.delete(hash),
    deleteForUser: async (userId) => {
      for (const [hash, s] of sessionsById) if (s.userId === userId) sessionsById.delete(hash);
    },
  };
  const hasher: PasswordHasher = { hash: async (p) => `h:${p}`, verify: async (p, h) => h === `h:${p}` };
  const tokens: Tokens = { newId: () => `id${++n}`, newSecret: () => `secret${++n}`, hash: (s) => `#${s}` };
  let now = new Date("2026-01-01T00:00:00Z");
  const clock = { now: () => now };
  const sessions = new Sessions(store, repo, tokens, clock);
  return { users, repo, store, hasher, tokens, clock, sessions, advance: (days: number) => (now = new Date(now.getTime() + days * 86_400_000)) };
}

describe("contas (casos de uso)", () => {
  it("cadastra, entra e sai; a sessão vence em 30 dias", async () => {
    const f = fakeAccounts();
    const register = new Register(f.repo, f.hasher, f.tokens, f.sessions, ["sensei@dojo.com"]);
    const created = await register.execute({ email: "Sensei@Dojo.com", displayName: "Sensei", password: "senha-longa-1" });
    expect(created.ok).toBe(true);
    if (!created.ok) return;
    expect((await f.sessions.currentUser(created.value.token))?.roles).toEqual(["admin"]);
    expect((await register.execute({ email: "sensei@dojo.com", displayName: "Outro", password: "senha-longa-2" })).ok).toBe(false);

    const signIn = new SignIn(f.repo, f.hasher, f.sessions);
    expect(await signIn.execute({ email: "sensei@dojo.com", password: "errada-123" })).toEqual({ ok: false, error: "E-mail ou senha incorretos." });
    expect(await signIn.execute({ email: "ninguem@dojo.com", password: "errada-123" })).toEqual({ ok: false, error: "E-mail ou senha incorretos." });
    const session = await signIn.execute({ email: " SENSEI@dojo.com", password: "senha-longa-1" });
    expect(session.ok).toBe(true);
    if (!session.ok) return;
    f.advance(29);
    expect(await f.sessions.currentUser(session.value.token)).not.toBeNull();
    f.advance(2);
    expect(await f.sessions.currentUser(session.value.token)).toBeNull();
    await f.sessions.close(created.value.token);
    expect(await f.sessions.currentUser(created.value.token)).toBeNull();
  });

  it("só admin lista usuários e muda papéis", async () => {
    const f = fakeAccounts();
    const admin = { id: "a", email: "a@x.com", displayName: "A", roles: ["admin"] as Role[], passwordHash: "" };
    const editor = { id: "e", email: "e@x.com", displayName: "E", roles: ["editor"] as Role[], passwordHash: "" };
    f.users.set("a", admin).set("e", editor);
    expect((await new ListUsers(f.repo).execute(editor)).ok).toBe(false);
    const setRole = new SetUserRole(f.repo);
    expect((await setRole.execute(editor, { userId: "e", role: "admin", enabled: true })).ok).toBe(false);
    expect((await setRole.execute(admin, { userId: "e", role: "reviewer", enabled: true })).ok).toBe(true);
    expect(f.users.get("e")?.roles).toEqual(["reviewer", "editor"]);
  });
});

describe("login com o Google", () => {
  const identity: ExternalIdentity = { subject: "g-1", email: "Aluno@Gmail.com", emailVerified: true, name: "Aluno Teste" };
  const provider = (result: ExternalIdentity | null): IdentityProvider & { seen: unknown[] } => {
    const seen: unknown[] = [];
    return {
      seen,
      isConfigured: true,
      authorizationUrl: ({ state }) => `https://google.test/auth?state=${state}`,
      exchange: async (input) => {
        seen.push(input);
        return result;
      },
    };
  };
  const finish = (g: SignInWithGoogle, state = "s") =>
    g.finish({ code: "c", state, expectedState: "s", codeVerifier: "v", redirectUri: "https://site/retorno" });

  it("sem credenciais, o botão some", () => {
    const f = fakeAccounts();
    const g = new SignInWithGoogle({ ...provider(identity), isConfigured: false }, f.repo, f.tokens, f.sessions, []);
    expect(g.isAvailable).toBe(false);
    expect(g.start("https://site/retorno")).toBeNull();
  });

  it("começa com state e verificador novos", () => {
    const f = fakeAccounts();
    const start = new SignInWithGoogle(provider(identity), f.repo, f.tokens, f.sessions, []).start("x");
    expect(start?.url).toContain(`state=${start?.state}`);
    expect(start?.state).not.toBe(start?.codeVerifier);
  });

  it("recusa a volta com state diferente, sem falar com o Google", async () => {
    const f = fakeAccounts();
    const p = provider(identity);
    const g = new SignInWithGoogle(p, f.repo, f.tokens, f.sessions, []);
    expect((await finish(g, "forjado")).ok).toBe(false);
    expect(p.seen).toHaveLength(0);
  });

  it("cria a conta sem senha e entra; na volta seguinte acha pelo Google", async () => {
    const f = fakeAccounts();
    const g = new SignInWithGoogle(provider(identity), f.repo, f.tokens, f.sessions, ["aluno@gmail.com"]);
    const first = await finish(g);
    expect(first.ok).toBe(true);
    expect([...f.users.values()]).toMatchObject([
      { email: "aluno@gmail.com", displayName: "Aluno Teste", passwordHash: null, googleId: "g-1", roles: ["admin"] },
    ]);
    expect((await finish(g)).ok).toBe(true);
    expect(f.users.size).toBe(1);
    const signIn = new SignIn(f.repo, f.hasher, f.sessions);
    expect((await signIn.execute({ email: "aluno@gmail.com", password: "qualquer-coisa" })).ok).toBe(false);
  });

  it("liga o Google à conta de senha com o mesmo e-mail", async () => {
    const f = fakeAccounts();
    await new Register(f.repo, f.hasher, f.tokens, f.sessions, []).execute({
      email: "aluno@gmail.com",
      displayName: "Aluno",
      password: "senha-longa-1",
    });
    const result = await finish(new SignInWithGoogle(provider(identity), f.repo, f.tokens, f.sessions, []));
    expect(result.ok).toBe(true);
    expect([...f.users.values()]).toMatchObject([{ displayName: "Aluno", googleId: "g-1", passwordHash: "h:senha-longa-1" }]);
  });

  it("não liga e-mail que o Google não confirmou", async () => {
    const f = fakeAccounts();
    await new Register(f.repo, f.hasher, f.tokens, f.sessions, []).execute({
      email: "aluno@gmail.com",
      displayName: "Aluno",
      password: "senha-longa-1",
    });
    const g = new SignInWithGoogle(provider({ ...identity, emailVerified: false }), f.repo, f.tokens, f.sessions, []);
    expect((await finish(g)).ok).toBe(false);
    expect([...f.users.values()][0].googleId).toBeUndefined();
  });

  it("falha quando o Google recusa o código", async () => {
    const f = fakeAccounts();
    expect((await finish(new SignInWithGoogle(provider(null), f.repo, f.tokens, f.sessions, []))).ok).toBe(false);
  });
});

describe("recuperar senha", () => {
  function setup() {
    const f = fakeAccounts();
    const resets = new Map<string, { userId: string; expiresAt: Date }>();
    const store: PasswordResetStore = {
      create: async (hash, userId, expiresAt) => {
        for (const [k, v] of resets) if (v.userId === userId) resets.delete(k);
        resets.set(hash, { userId, expiresAt });
      },
      consume: async (hash, now) => {
        const r = resets.get(hash);
        resets.delete(hash);
        return r && r.expiresAt > now ? r.userId : null;
      },
    };
    const sent: Mail[] = [];
    const request = new RequestPasswordReset(f.repo, store, { send: async (m) => void sent.push(m) }, f.tokens, f.clock);
    const reset = new ResetPassword(f.repo, store, f.store, f.hasher, f.tokens, f.sessions, f.clock);
    const tokenFrom = (mail: Mail) => decodeURIComponent(/token=([^\s]+)/.exec(mail.text)![1]);
    return { ...f, sent, request, reset, tokenFrom };
  }

  it("manda o link, troca a senha uma vez só e derruba as sessões antigas", async () => {
    const f = setup();
    const created = await new Register(f.repo, f.hasher, f.tokens, f.sessions, []).execute({
      email: "aluno@dojo.com",
      displayName: "Aluno",
      password: "senha-antiga-1",
    });
    await f.request.execute({ email: " ALUNO@dojo.com", siteUrl: "https://karatepedia.test" });
    expect(f.sent).toHaveLength(1);
    expect(f.sent[0]).toMatchObject({ to: "aluno@dojo.com" });
    expect(f.sent[0].text).toContain("https://karatepedia.test/conta/nova-senha?token=");
    const token = f.tokenFrom(f.sent[0]);

    expect((await f.reset.execute({ token, password: "curta" })).ok).toBe(false);
    expect((await f.reset.execute({ token, password: "senha-nova-123" })).ok).toBe(true);
    expect((await f.reset.execute({ token, password: "senha-nova-456" })).ok).toBe(false);
    if (created.ok) expect(await f.sessions.currentUser(created.value.token)).toBeNull();
    const signIn = new SignIn(f.repo, f.hasher, f.sessions);
    expect((await signIn.execute({ email: "aluno@dojo.com", password: "senha-nova-123" })).ok).toBe(true);
    expect((await signIn.execute({ email: "aluno@dojo.com", password: "senha-antiga-1" })).ok).toBe(false);
  });

  it("não revela quem tem conta e o link vence em 1 hora", async () => {
    const f = setup();
    await f.request.execute({ email: "ninguem@dojo.com", siteUrl: "https://k.test" });
    expect(f.sent).toHaveLength(0);
    await new Register(f.repo, f.hasher, f.tokens, f.sessions, []).execute({
      email: "aluno@dojo.com",
      displayName: "Aluno",
      password: "senha-antiga-1",
    });
    await f.request.execute({ email: "aluno@dojo.com", siteUrl: "https://k.test" });
    f.advance(1 / 24 + 0.001);
    expect((await f.reset.execute({ token: f.tokenFrom(f.sent[0]), password: "senha-nova-123" })).ok).toBe(false);
  });

  it("sem envio de e-mail, a opção fica indisponível", () => {
    const f = setup();
    expect(f.request.isAvailable).toBe(true);
    expect(new RequestPasswordReset(f.repo, { create: async () => {}, consume: async () => null }, null, f.tokens, f.clock).isAvailable).toBe(false);
  });
});

function fakeEditorial() {
  const rows = new Map<string, { type: ContentType; row: ContentRow }>();
  for (const t of content.techniques) rows.set(t.id, { type: "technique", row: { ...t, reviewedBy: null } as unknown as ContentRow });
  const events: EditorialEvent[] = [];
  const store: EditorialStore = {
    listAll: async () => [...rows.values()],
    find: async (type, id) => (rows.get(id)?.type === type ? rows.get(id)!.row : null),
    saveReview: async (type, id, state, event) => {
      rows.set(id, { type, row: { ...rows.get(id)!.row, ...state } });
      events.unshift(event);
    },
    history: async ({ type, contentId, take }) =>
      events.filter((e) => (!type || e.contentType === type) && (!contentId || e.contentId === contentId)).slice(0, take),
  };
  const editor: ContentEditor = {
    findBySlug: async (type: EditableType, slug) =>
      [...rows.values()].find((r) => r.type === type && r.row.slug === slug)?.row ?? null,
    save: async (type, id, fields, state, event) => {
      rows.set(id, { type, row: { ...rows.get(id)!.row, ...fields, ...state } });
      events.unshift(event);
    },
  };
  let invalidations = 0;
  const cache = { invalidate: () => void invalidations++ };
  let n = 0;
  const tokens: Tokens = { newId: () => `ev${++n}`, newSecret: () => "s", hash: (s) => s };
  const clock = { now: () => new Date("2026-01-01T00:00:00Z") };
  return { rows, events, store, editor, cache, tokens, clock, invalidations: () => invalidations };
}

const sensei: User = { id: "s", email: "s@x.com", displayName: "Sensei", roles: ["reviewer"] };
const writer: User = { id: "w", email: "w@x.com", displayName: "Escritor", roles: ["editor"] };
const visitor: User = { id: "v", email: "v@x.com", displayName: "Visitante", roles: [] };

describe("revisão (casos de uso)", () => {
  it("editor envia, revisor aprova; visitante não faz nada", async () => {
    const f = fakeEditorial();
    const review = new ReviewContent(f.store, f.cache, f.tokens, f.clock);
    const oiZuki = content.techniques.find((t) => t.slug === "oi-zuki")!;
    f.rows.set(oiZuki.id, { type: "technique", row: { ...f.rows.get(oiZuki.id)!.row, reviewStatus: "draft" } });

    expect((await review.execute(visitor, { type: "technique", id: oiZuki.id, decision: "submit", comment: null })).ok).toBe(false);
    expect((await review.execute(writer, { type: "technique", id: oiZuki.id, decision: "submit", comment: null })).ok).toBe(true);
    expect((await review.execute(writer, { type: "technique", id: oiZuki.id, decision: "approve", comment: null })).ok).toBe(false);
    expect((await review.execute(sensei, { type: "technique", id: oiZuki.id, decision: "approve", comment: "Ok" })).ok).toBe(true);

    expect(f.rows.get(oiZuki.id)?.row).toMatchObject({ reviewStatus: "reviewed", reviewedBy: "Sensei" });
    expect(f.events.map((e) => e.action)).toEqual(["approved", "submitted"]);
    expect(f.events[0]).toMatchObject({ contentTitle: "Oi-zuki", userName: "Sensei", comment: "Ok" });
    expect(f.invalidations()).toBe(2);

    const queue = await new ListReviewQueue(f.store).execute(writer, { status: "reviewed" });
    expect(queue.ok && queue.value.map((i) => [i.title, i.url, i.lastEvent?.action])).toEqual([["Oi-zuki", "/tecnicas/oi-zuki", "approved"]]);
  });

  it("salvar uma edição valida os campos, a foto e as fontes, e volta para a fila", async () => {
    const f = fakeEditorial();
    const save = new SaveContent(f.editor, repos.sources, f.cache, f.tokens, f.clock);
    const t = content.techniques.find((x) => x.slug === "oi-zuki")!;
    const fields = {
      name: t.name,
      summary: "Resumo novo",
      contactSurface: "",
      styleNote: "",
      executionSteps: ["Passo 1", " ", "Passo 2"],
      commonErrors: [],
    };
    const citations = [{ sourceId: content.sources[0].id, locator: "p. 1" }];
    const input = { type: "technique" as const, slug: "oi-zuki", fields, citations, changeSummary: "Novo resumo" };

    expect((await save.execute(visitor, input)).ok).toBe(false);
    expect((await save.execute(writer, { ...input, fields: { ...fields, summary: " " } })).ok).toBe(false);
    expect((await save.execute(writer, { ...input, citations: [{ sourceId: "nao-existe", locator: null }] })).ok).toBe(false);
    expect(
      (await save.execute(writer, { ...input, picture: { url: "https://example.com/x.jpg", sourcePage: "", author: "", license: "", licenseUrl: "", caption: "" } })).ok,
    ).toBe(false);

    expect(await save.execute(writer, input)).toEqual({ ok: true, value: undefined });
    expect(f.rows.get(t.id)?.row).toMatchObject({
      summary: "Resumo novo",
      contactSurface: null,
      executionSteps: ["Passo 1", "Passo 2"],
      reviewStatus: "pendingReview",
      citations,
    });
    expect(f.events[0]).toMatchObject({ action: "edited", comment: "Novo resumo", userName: "Escritor" });
  });

  it("a quantidade de movimentos da kata precisa bater com o passo a passo", async () => {
    const f = fakeEditorial();
    const kata = content.katas.find((k) => k.movements.length > 0)!;
    f.rows.set(kata.id, { type: "kata", row: { ...kata, reviewedBy: null } as unknown as ContentRow });
    const save = new SaveContent(f.editor, repos.sources, f.cache, f.tokens, f.clock);
    const result = await save.execute(writer, {
      type: "kata",
      slug: kata.slug,
      fields: { name: kata.name, description: kata.description, origin: [...kata.origin], embusenShape: kata.embusenShape ?? "", movementCount: kata.movements.length + 1 },
      citations: kata.citations,
      changeSummary: "Contagem",
    });
    expect(result).toEqual({ ok: false, error: expect.stringContaining(String(kata.movements.length)) });
  });

  it("fontes novas exigem título, autor e link https", async () => {
    const created: Source[] = [];
    const create = new CreateSource({ create: async (s) => void created.push(s) }, { invalidate: () => {} }, { newId: () => "src1", newSecret: () => "", hash: (s) => s });
    const base = { title: "Livro", author: "Autor", kind: "book", reliability: "primary", year: 1990, publisher: "", url: "", notes: "" };
    expect((await create.execute(writer, { ...base, url: "http://inseguro.com" })).ok).toBe(false);
    expect((await create.execute(writer, { ...base, kind: "blog" })).ok).toBe(false);
    expect(await create.execute(writer, base)).toEqual({ ok: true, value: "src1" });
    expect(created[0]).toMatchObject({ publisher: null, url: null, year: 1990 });
  });

  it("a fila Conferir é só da equipe", async () => {
    const list = new ListPendingChecks(repos.katas, repos.rules, repos.kumiteForms, repos.history);
    expect((await list.execute(visitor)).ok).toBe(false);
    const result = await list.execute(writer);
    expect(result.ok && result.value.length).toBeGreaterThan(0);
  });
});
