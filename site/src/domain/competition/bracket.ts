import { shuffle, type Random } from "../study/random";
import type { Side } from "./scoreboard";

/**
 * Chave de eliminação simples para torneios no dojo.
 * - O tamanho da chave é a próxima potência de 2; as vagas que sobram viram "bye" (passa direto).
 * - As posições seguem a ordem clássica de cabeças de chave (1×16, 8×9…), que espalha os byes pela chave.
 * - A chave guarda só os participantes e os resultados; quem enfrenta quem é sempre recalculado.
 *   Um resultado vale enquanto a luta tiver os mesmos dois atletas: mudar uma luta anterior invalida as seguintes.
 */
export const MIN_ENTRANTS = 2;
export const MAX_ENTRANTS = 64;

export type ThirdPlace = "two-bronzes" | "match";

export interface MatchResult {
  readonly aka: number;
  readonly ao: number;
  readonly winner: Side;
  readonly score: string | null;
  readonly reason: string | null;
}

export interface Bracket {
  readonly names: readonly string[];
  /** Ordem de sorteio: drawOrder[k] é o índice (em names) de quem ficou na cabeça de chave k+1. */
  readonly drawOrder: readonly number[];
  readonly size: number;
  readonly thirdPlace: ThirdPlace;
  readonly results: Readonly<Record<string, MatchResult>>;
}

/** Um lado de uma luta: um atleta (índice em names), uma vaga vazia (bye) ou alguém que ainda vai sair de outra luta. */
export type Entrant = number | "bye" | "pending";

export interface BracketMatch {
  readonly id: string;
  readonly round: number;
  readonly aka: Entrant;
  readonly ao: Entrant;
  readonly winner: Side | null;
  readonly result: MatchResult | null;
  /** Luta com bye: um lado passa direto, sem lutar. */
  readonly bye: boolean;
  /** Os dois atletas estão definidos e a luta ainda não tem resultado. */
  readonly ready: boolean;
}

export interface Podium {
  readonly gold: number | null;
  readonly silver: number | null;
  readonly bronze: readonly number[];
}

export interface ResolvedBracket {
  readonly rounds: readonly (readonly BracketMatch[])[];
  readonly thirdPlaceMatch: BracketMatch | null;
  readonly podium: Podium;
  readonly finished: boolean;
}

export const THIRD_PLACE_ID = "terceiro";
export const matchId = (round: number, index: number) => `r${round}-${index}`;

/** Ordem clássica das cabeças de chave: [1, 4, 2, 3] para 4; [1, 8, 4, 5, 2, 7, 3, 6] para 8. */
export function seedOrder(size: number): number[] {
  let seeds = [1];
  while (seeds.length < size) {
    const total = seeds.length * 2 + 1;
    seeds = seeds.flatMap((s) => [s, total - s]);
  }
  return seeds;
}

export function nextPowerOfTwo(n: number): number {
  let size = 1;
  while (size < n) size *= 2;
  return size;
}

/** Limpa a lista: tira linhas vazias e espaços; nomes repetidos ganham um número para não se confundirem. */
export function cleanNames(raw: readonly string[]): string[] {
  const seen = new Map<string, number>();
  return raw
    .map((n) => n.trim().replace(/\s+/g, " ").slice(0, 60))
    .filter(Boolean)
    .map((n) => {
      const count = (seen.get(n.toLowerCase()) ?? 0) + 1;
      seen.set(n.toLowerCase(), count);
      return count > 1 ? `${n} (${count})` : n;
    });
}

export function createBracket(
  rawNames: readonly string[],
  options: { readonly draw: boolean; readonly thirdPlace: ThirdPlace; readonly random: Random },
): Bracket | null {
  const names = cleanNames(rawNames);
  if (names.length < MIN_ENTRANTS || names.length > MAX_ENTRANTS) return null;
  const indices = names.map((_, i) => i);
  return {
    names,
    drawOrder: options.draw ? shuffle(indices, options.random) : indices,
    size: nextPowerOfTwo(names.length),
    thirdPlace: options.thirdPlace,
    results: {},
  };
}

const sideOf = (match: { aka: Entrant; ao: Entrant }, winner: Side) => (winner === "aka" ? match.aka : match.ao);
const loserOf = (match: { aka: Entrant; ao: Entrant }, winner: Side) => (winner === "aka" ? match.ao : match.aka);

function settle(id: string, round: number, aka: Entrant, ao: Entrant, results: Bracket["results"]): BracketMatch {
  const bye = (aka === "bye") !== (ao === "bye") && aka !== "pending" && ao !== "pending";
  const stored = results[id];
  const valid = typeof aka === "number" && typeof ao === "number" && stored && stored.aka === aka && stored.ao === ao;
  const winner: Side | null = bye ? (aka === "bye" ? "ao" : "aka") : valid ? stored.winner : null;
  return {
    id,
    round,
    aka,
    ao,
    winner,
    result: valid ? stored : null,
    bye,
    ready: typeof aka === "number" && typeof ao === "number" && !valid,
  };
}

/** Quem avança de uma luta: o vencedor; um bye se a luta era vazia; "pending" se ainda não acabou. */
function advance(match: BracketMatch): Entrant {
  if (match.aka === "bye" && match.ao === "bye") return "bye";
  return match.winner ? sideOf(match, match.winner) : "pending";
}

export function resolveBracket(bracket: Bracket): ResolvedBracket {
  const seeds = seedOrder(bracket.size);
  const entrantAtSeed = (seed: number): Entrant => (seed <= bracket.names.length ? bracket.drawOrder[seed - 1] : "bye");

  const rounds: BracketMatch[][] = [];
  const first: BracketMatch[] = [];
  for (let i = 0; i < bracket.size / 2; i++)
    first.push(settle(matchId(0, i), 0, entrantAtSeed(seeds[2 * i]), entrantAtSeed(seeds[2 * i + 1]), bracket.results));
  rounds.push(first);

  while (rounds[rounds.length - 1].length > 1) {
    const previous = rounds[rounds.length - 1];
    const round = rounds.length;
    const next: BracketMatch[] = [];
    for (let i = 0; i < previous.length / 2; i++)
      next.push(settle(matchId(round, i), round, advance(previous[2 * i]), advance(previous[2 * i + 1]), bracket.results));
    rounds.push(next);
  }

  const final = rounds[rounds.length - 1][0];
  const semis = rounds.length >= 2 ? rounds[rounds.length - 2] : [];
  // Perdedores das semifinais que lutaram de verdade (quem perdeu para um bye não existe).
  const semiLosers = semis
    .filter((m) => m.winner && !m.bye)
    .map((m) => loserOf(m, m.winner!))
    .filter((e): e is number => typeof e === "number");
  const semisDone = semis.every((m) => m.winner || (m.aka === "bye" && m.ao === "bye"));

  let thirdPlaceMatch: BracketMatch | null = null;
  let bronze: number[] = [];
  if (bracket.thirdPlace === "match" && semis.length === 2 && semisDone && semiLosers.length === 2) {
    thirdPlaceMatch = settle(THIRD_PLACE_ID, rounds.length - 1, semiLosers[0], semiLosers[1], bracket.results);
    if (thirdPlaceMatch.winner) bronze = [sideOf(thirdPlaceMatch, thirdPlaceMatch.winner) as number];
  } else if (semisDone) {
    bronze = semiLosers;
  }

  const gold = final.winner ? (sideOf(final, final.winner) as number) : null;
  const silver = final.winner && !final.bye ? (loserOf(final, final.winner) as number) : null;
  const thirdDone = bracket.thirdPlace !== "match" || !thirdPlaceMatch || !!thirdPlaceMatch.winner;
  return { rounds, thirdPlaceMatch, podium: { gold, silver, bronze }, finished: gold !== null && thirdDone };
}

/** Registra o vencedor de uma luta pronta. Resultados que deixaram de valer são descartados. */
export function recordResult(
  bracket: Bracket,
  id: string,
  winner: Side,
  details: { readonly score?: string | null; readonly reason?: string | null } = {},
): Bracket | null {
  const resolved = resolveBracket(bracket);
  const match = [...resolved.rounds.flat(), ...(resolved.thirdPlaceMatch ? [resolved.thirdPlaceMatch] : [])].find((m) => m.id === id);
  if (!match || typeof match.aka !== "number" || typeof match.ao !== "number") return null;
  const results = {
    ...bracket.results,
    [id]: { aka: match.aka, ao: match.ao, winner, score: details.score ?? null, reason: details.reason ?? null },
  };
  return prune({ ...bracket, results });
}

/** Desfaz o resultado de uma luta (e, por consequência, os que dependiam dela). */
export function clearResult(bracket: Bracket, id: string): Bracket {
  const results = { ...bracket.results };
  delete results[id];
  return prune({ ...bracket, results });
}

function prune(bracket: Bracket): Bracket {
  const resolved = resolveBracket(bracket);
  const valid = new Set(
    [...resolved.rounds.flat(), ...(resolved.thirdPlaceMatch ? [resolved.thirdPlaceMatch] : [])].filter((m) => m.result).map((m) => m.id),
  );
  const results = Object.fromEntries(Object.entries(bracket.results).filter(([id]) => valid.has(id)));
  return { ...bracket, results };
}

export function findMatch(bracket: Bracket, id: string): BracketMatch | null {
  const resolved = resolveBracket(bracket);
  return [...resolved.rounds.flat(), ...(resolved.thirdPlaceMatch ? [resolved.thirdPlaceMatch] : [])].find((m) => m.id === id) ?? null;
}

/** Nome da rodada contando do fim: final, semifinal, quartas… */
export function roundName(round: number, totalRounds: number): string {
  const fromEnd = totalRounds - 1 - round;
  return ["Final", "Semifinal", "Quartas de final", "Oitavas de final", "16 avos de final", "32 avos de final"][fromEnd] ?? `Rodada ${round + 1}`;
}
