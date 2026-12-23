import { afterEach, describe, expect, it, vi } from "vitest";

const seedContent = vi.hoisted(() => vi.fn());
vi.mock("@/infrastructure/db/seed", () => ({ seedContent }));

afterEach(() => vi.unstubAllEnvs());

describe("conexão com o banco", () => {
  it("tenta de novo depois de uma falha e reaproveita a conexão que deu certo", async () => {
    vi.stubEnv("DATABASE_URL", "");
    seedContent.mockRejectedValueOnce(new Error("tabela ausente")).mockResolvedValue(undefined);
    const { getDatabase } = await import("@/infrastructure/db/client");

    await expect(getDatabase()).rejects.toThrow("tabela ausente");
    const db = await getDatabase();
    expect(await getDatabase()).toBe(db);
    expect(seedContent).toHaveBeenCalledTimes(2);
  }, 30_000); // abre dois bancos em memória
});
