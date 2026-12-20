import { describe, expect, it } from "vitest";
import { nodeTokens, ScryptPasswordHasher } from "@/infrastructure/security/node-security";

describe("segurança", () => {
  it("scrypt: cada hash tem sal próprio e só a senha certa confere", async () => {
    const hasher = new ScryptPasswordHasher({ N: 1024, r: 8, p: 1 });
    const a = await hasher.hash("senha-longa-1");
    const b = await hasher.hash("senha-longa-1");
    expect(a).not.toBe(b);
    expect(a.startsWith("scrypt$1024$8$1$")).toBe(true);
    expect(await hasher.verify("senha-longa-1", a)).toBe(true);
    expect(await hasher.verify("senha-longa-2", a)).toBe(false);
    expect(await hasher.verify("senha-longa-1", "lixo")).toBe(false);
  });

  it("tokens: segredo aleatório e hash estável", () => {
    expect(nodeTokens.newSecret()).not.toBe(nodeTokens.newSecret());
    expect(nodeTokens.hash("x")).toBe(nodeTokens.hash("x"));
    expect(nodeTokens.hash("x")).toHaveLength(64);
  });
});
