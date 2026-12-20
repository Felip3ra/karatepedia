/**
 * Limite simples por chave (o IP) em janela fixa, em memória. É uma proteção de melhor esforço contra abuso da cota
 * do modelo: cada instância do servidor conta separado. O limite principal é o da página (perguntas por visita).
 */
export class RateLimiter {
  private readonly hits = new Map<string, { count: number; resetAt: number }>();

  constructor(
    private readonly limit: number,
    private readonly windowMs: number,
    private readonly now: () => number = Date.now,
  ) {}

  /** true se a chamada pode seguir; conta a chamada. */
  take(key: string): boolean {
    const now = this.now();
    if (this.hits.size > 10_000) for (const [k, v] of this.hits) if (v.resetAt <= now) this.hits.delete(k);

    const entry = this.hits.get(key);
    if (!entry || entry.resetAt <= now) {
      this.hits.set(key, { count: 1, resetAt: now + this.windowMs });
      return true;
    }
    if (entry.count >= this.limit) return false;
    entry.count++;
    return true;
  }
}
