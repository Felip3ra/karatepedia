/**
 * Placar de kumite. As regras vêm das páginas de regras do site (WKF e JKA, com fontes):
 * - WKF: yuko 1, waza-ari 2, ippon 3; 8 pontos de diferença encerram a luta; senshu; escala única de penalidades;
 *   desempate por senshu, mais ippons, mais waza-aris e, por fim, decisão dos juízes (hantei).
 * - JKA (shobu ippon): um ippon ou dois waza-ari encerram a luta; sem ippon no tempo, os juízes decidem.
 * - JKA (shobu sanbon): apesar do nome, vence quem soma primeiro dois ippons no tempo; dois waza-ari valem um ippon
 *   (regulamento da JKA, Item/Art. 19 e Art. 21).
 * - Treino livre: a pontuação da WKF, com tempo à escolha e, se quiser, sem os 8 pontos ou sem senshu.
 * O placar é derivado de uma lista de eventos: desfazer é só tirar o último.
 */
export type Side = "aka" | "ao";
export const SIDES: readonly Side[] = ["aka", "ao"];
export const opponent = (side: Side): Side => (side === "aka" ? "ao" : "aka");

export type RuleSet = "wkf" | "jka" | "sanbon" | "livre";
export type ScoreKind = "yuko" | "waza-ari" | "ippon";

export const SCORE_VALUES: Record<RuleSet, Partial<Record<ScoreKind, number>>> = {
  wkf: { yuko: 1, "waza-ari": 2, ippon: 3 },
  jka: { "waza-ari": 1, ippon: 2 },
  sanbon: { "waza-ari": 1, ippon: 2 },
  livre: { yuko: 1, "waza-ari": 2, ippon: 3 },
};

/** Opções do treino livre; nas regras oficiais, valem sempre as da regra. */
export interface MatchOptions {
  readonly gapEnds: boolean;
  readonly senshu: boolean;
}

export const OFFICIAL_OPTIONS: MatchOptions = { gapEnds: true, senshu: true };

/** Pontuação acumulada (WKF e treino livre) ou shobu ippon (JKA). */
export const isPointsRule = (rules: RuleSet) => rules === "wkf" || rules === "livre";

/** Shobu ippon e sanbon contam em meios ippons: waza-ari vale 1, ippon vale 2. Quantos meios encerram a luta. */
export const SHOBU_TARGET: Partial<Record<RuleSet, number>> = { jka: 2, sanbon: 4 };

/** Tempos de luta citados nas regras (em segundos). */
export const DURATIONS: Record<RuleSet, readonly { readonly seconds: number; readonly label: string }[]> = {
  wkf: [
    { seconds: 180, label: "3 min · Sênior e Sub-21" },
    { seconds: 120, label: "2 min · Júnior e Cadete" },
    { seconds: 90, label: "1 min 30 · Sub-14" },
  ],
  jka: [
    { seconds: 120, label: "2 min" },
    { seconds: 300, label: "5 min · final masculina" },
  ],
  sanbon: [
    { seconds: 120, label: "2 min" },
    { seconds: 300, label: "5 min · final masculina" },
  ],
  livre: [
    { seconds: 60, label: "1 min" },
    { seconds: 120, label: "2 min" },
    { seconds: 180, label: "3 min" },
    { seconds: 300, label: "5 min" },
  ],
};

export const WKF_GAP = 8;
/** Ato shibaraku: os 15 segundos finais. */
export const FINAL_SECONDS = 15;

/** Escala única de penalidades da WKF; o último degrau (hansoku) desclassifica da luta. */
export const PENALTY_STEPS = ["Chūi 1", "Chūi 2", "Chūi 3", "Hansoku-chūi", "Hansoku"] as const;

export type EndReason = "gap" | "ippon" | "time" | "senshu" | "ippons" | "waza-aris" | "hantei" | "hansoku" | "shikkaku" | "kiken";

export type MatchEvent =
  | { readonly type: "score"; readonly side: Side; readonly kind: ScoreKind; readonly remaining: number }
  | { readonly type: "penalty"; readonly side: Side; readonly remaining: number }
  | { readonly type: "remove-senshu"; readonly side: Side; readonly remaining: number }
  | { readonly type: "disqualify"; readonly side: Side; readonly reason: "hansoku" | "shikkaku" | "kiken"; readonly remaining: number }
  | { readonly type: "decision"; readonly side: Side; readonly remaining: number };

export interface Fighter {
  readonly points: number;
  readonly counts: Readonly<Record<ScoreKind, number>>;
  readonly penalties: number;
  readonly senshu: boolean;
}

export interface MatchResult {
  readonly aka: Fighter;
  readonly ao: Fighter;
  /** Quem tem o senshu, se alguém; "void" quando foi retirado nos 15 segundos finais e não volta mais. */
  readonly senshu: Side | null | "void";
  readonly winner: Side | null;
  readonly reason: EndReason | null;
  /** O tempo acabou empatado em tudo: falta a decisão dos juízes. */
  readonly needsDecision: boolean;
  readonly over: boolean;
}

const emptyFighter = (): { points: number; counts: Record<ScoreKind, number>; penalties: number } => ({
  points: 0,
  counts: { yuko: 0, "waza-ari": 0, ippon: 0 },
  penalties: 0,
});

export function scoreMatch(
  rules: RuleSet,
  events: readonly MatchEvent[],
  timeUp: boolean,
  options: MatchOptions = OFFICIAL_OPTIONS,
): MatchResult {
  const { gapEnds, senshu: useSenshu } = rules === "livre" ? options : OFFICIAL_OPTIONS;
  const f = { aka: emptyFighter(), ao: emptyFighter() };
  let senshu: Side | null | "void" = null;
  let winner: Side | null = null;
  let reason: EndReason | null = null;

  for (const e of events) {
    if (winner) break; // depois do fim, nada mais conta
    switch (e.type) {
      case "score": {
        const value = SCORE_VALUES[rules][e.kind];
        if (!value) break;
        f[e.side].points += value;
        f[e.side].counts[e.kind] += 1;
        if (isPointsRule(rules)) {
          if (senshu === null && useSenshu) senshu = e.side;
          if (gapEnds && f[e.side].points - f[opponent(e.side)].points >= WKF_GAP) [winner, reason] = [e.side, "gap"];
        } else if (f[e.side].points >= (SHOBU_TARGET[rules] ?? 2)) {
          [winner, reason] = [e.side, "ippon"];
        }
        break;
      }
      case "penalty":
        f[e.side].penalties = Math.min(f[e.side].penalties + 1, PENALTY_STEPS.length);
        if (isPointsRule(rules) && f[e.side].penalties === PENALTY_STEPS.length) [winner, reason] = [opponent(e.side), "hansoku"];
        break;
      case "remove-senshu":
        // Retirado nos 15 segundos finais, não volta a ninguém; antes disso, volta a ficar em disputa.
        if (senshu === e.side) senshu = e.remaining <= FINAL_SECONDS ? "void" : null;
        break;
      case "disqualify":
        [winner, reason] = [opponent(e.side), e.reason];
        break;
      case "decision":
        [winner, reason] = [e.side, "hantei"];
        break;
    }
  }

  let needsDecision = false;
  if (!winner && timeUp) {
    const [a, b] = [f.aka, f.ao];
    if (!isPointsRule(rules)) needsDecision = true;
    else if (a.points !== b.points) [winner, reason] = [a.points > b.points ? "aka" : "ao", "time"];
    else if (senshu === "aka" || senshu === "ao") [winner, reason] = [senshu, "senshu"];
    else if (a.counts.ippon !== b.counts.ippon) [winner, reason] = [a.counts.ippon > b.counts.ippon ? "aka" : "ao", "ippons"];
    else if (a.counts["waza-ari"] !== b.counts["waza-ari"])
      [winner, reason] = [a.counts["waza-ari"] > b.counts["waza-ari"] ? "aka" : "ao", "waza-aris"];
    else needsDecision = true;
  }

  const fighter = (side: Side): Fighter => ({ ...f[side], senshu: senshu === side });
  return { aka: fighter("aka"), ao: fighter("ao"), senshu, winner, reason, needsDecision, over: winner !== null };
}

export const endReasonLabel: Record<EndReason, string> = {
  gap: "8 pontos de diferença",
  ippon: "ippon",
  time: "mais pontos no fim do tempo",
  senshu: "empate desfeito pelo senshu",
  ippons: "empate desfeito por mais ippons",
  "waza-aris": "empate desfeito por mais waza-aris",
  hantei: "decisão dos juízes (hantei)",
  hansoku: "desclassificação do adversário (hansoku)",
  shikkaku: "desclassificação do adversário do torneio (shikkaku)",
  kiken: "desistência do adversário (kiken)",
};
