"use client";

import { ListTreeIcon, MaximizeIcon, PauseIcon, PlayIcon, RotateCcwIcon, SaveIcon, TrashIcon, Undo2Icon, UsersIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  DURATIONS,
  endReasonLabel,
  FINAL_SECONDS,
  isPointsRule,
  OFFICIAL_OPTIONS,
  PENALTY_STEPS,
  SCORE_VALUES,
  scoreMatch,
  SIDES,
  type MatchEvent,
  type MatchOptions,
  type RuleSet,
  type ScoreKind,
  type Side,
} from "@/domain/competition/scoreboard";
import { findMatch, recordResult, resolveBracket, roundName, THIRD_PLACE_ID } from "@/domain/competition/bracket";
import { useLocalStorage } from "@/lib/use-local-storage";
import { cn } from "@/lib/utils";
import { useBracket } from "./bracket-storage";

interface Setup {
  readonly rules: RuleSet;
  readonly seconds: number;
  readonly options?: MatchOptions;
  readonly names: Readonly<Record<Side, string>>;
  readonly roster: string;
}

interface SavedResult {
  readonly at: string;
  readonly rules: RuleSet;
  readonly aka: string;
  readonly ao: string;
  readonly score: string;
  readonly winner: string;
  readonly reason: string;
}

const DEFAULT_SETUP: Setup = { rules: "wkf", seconds: 180, options: OFFICIAL_OPTIONS, names: { aka: "", ao: "" }, roster: "" };

const MODES: readonly { readonly rules: RuleSet; readonly title: string; readonly tag: string; readonly text: string }[] = [
  {
    rules: "wkf",
    title: "Competição atual",
    tag: "WKF",
    text: "Pontos somados: yūkō 1, waza-ari 2 e ippon 3. Senshu, penalidades e fim com 8 pontos de diferença.",
  },
  {
    rules: "jka",
    title: "Shōbu ippon",
    tag: "JKA",
    text: "O tradicional: um ippon, ou dois waza-ari, encerra a luta. Sem ippon no tempo, os juízes decidem.",
  },
  {
    rules: "sanbon",
    title: "Shōbu sanbon",
    tag: "JKA",
    text: "A luta mais longa: vence quem soma primeiro dois ippons (dois waza-ari valem um). Sem isso no tempo, os juízes decidem.",
  },
  {
    rules: "livre",
    title: "Treino livre",
    tag: "Dojo",
    text: "A pontuação da WKF, com o tempo que você quiser e sem os 8 pontos ou o senshu, se preferir.",
  },
];

export const modeLabel = (rules: RuleSet) => MODES.find((m) => m.rules === rules)?.title ?? rules;

const SCORE_LABELS: Record<ScoreKind, string> = { yuko: "yūkō", "waza-ari": "waza-ari", ippon: "ippon" };

/** No shobu ippon e no sanbon, o placar mostra ippons: um waza-ari é meio (pontos contados em meios). */
const shobuDisplay = (halves: number) => {
  const whole = Math.floor(halves / 2);
  const half = halves % 2 === 1 ? "½" : "";
  return whole === 0 && half ? half : `${whole}${half}`;
};

const sideStyle: Record<Side, { label: string; panel: string; button: string; text: string }> = {
  aka: { label: "Aka", panel: "from-red-600/25 to-red-600/5 ring-red-600/40", button: "bg-red-600 hover:bg-red-700 text-white", text: "text-red-600 dark:text-red-400" },
  ao: { label: "Ao", panel: "from-blue-600/25 to-blue-600/5 ring-blue-600/40", button: "bg-blue-600 hover:bg-blue-700 text-white", text: "text-blue-600 dark:text-blue-400" },
};

const formatTime = (ms: number) => {
  const total = Math.max(0, Math.ceil(ms / 100) / 10);
  const minutes = Math.floor(total / 60);
  const seconds = total - minutes * 60;
  return total < 10 ? `${seconds.toFixed(1)}` : `${minutes}:${String(Math.floor(seconds)).padStart(2, "0")}`;
};

/** Bipe curto gerado pelo navegador (sem arquivo de som). */
function beep(times = 1) {
  try {
    const ctx = new AudioContext();
    for (let i = 0; i < times; i++) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = 880;
      gain.gain.value = 0.15;
      osc.connect(gain).connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.35);
      osc.stop(ctx.currentTime + i * 0.35 + 0.22);
    }
    setTimeout(() => void ctx.close(), times * 400 + 200);
  } catch {}
}

/** Cronômetro que conta só enquanto a luta corre, como pede a regra. */
function useMatchClock(seconds: number) {
  const [remaining, setRemaining] = useState(seconds * 1000);
  const [running, setRunning] = useState(false);
  const base = useRef({ at: 0, remaining: seconds * 1000 });

  useEffect(() => {
    if (!running) return;
    base.current = { at: performance.now(), remaining: base.current.remaining };
    const timer = setInterval(() => {
      const left = Math.max(0, base.current.remaining - (performance.now() - base.current.at));
      setRemaining(left);
      if (left === 0) setRunning(false);
    }, 50);
    return () => {
      clearInterval(timer);
      base.current = { at: 0, remaining: Math.max(0, base.current.remaining - (performance.now() - base.current.at)) };
    };
  }, [running]);

  const reset = useCallback((s: number) => {
    setRunning(false);
    base.current = { at: 0, remaining: s * 1000 };
    setRemaining(s * 1000);
  }, []);

  return { remaining, running, setRunning, reset };
}

export function KumiteScoreboard() {
  const [setup, setSetup] = useLocalStorage<Setup>("karatepedia:placar", DEFAULT_SETUP);
  const [history, setHistory] = useLocalStorage<SavedResult[]>("karatepedia:placar-historico", []);
  const [events, setEvents] = useState<MatchEvent[]>([]);
  const clock = useMatchClock(setup.seconds);
  const boardRef = useRef<HTMLDivElement>(null);
  const timeUp = clock.remaining === 0;
  const options = setup.options ?? OFFICIAL_OPTIONS;
  const result = scoreMatch(setup.rules, events, timeUp, options);
  const points = isPointsRule(setup.rules);
  const remainingSeconds = Math.ceil(clock.remaining / 1000);
  const finalSeconds = remainingSeconds <= FINAL_SECONDS && remainingSeconds > 0;
  const names = { aka: setup.names.aka.trim() || "Aka", ao: setup.names.ao.trim() || "Ao" };
  const roster = setup.roster.split("\n").map((n) => n.trim()).filter(Boolean);
  const kinds = (Object.keys(SCORE_VALUES[setup.rules]) as ScoreKind[]).sort((a, b) => SCORE_VALUES[setup.rules][a]! - SCORE_VALUES[setup.rules][b]!);

  const update = (patch: Partial<Setup>) => setSetup((s) => ({ ...DEFAULT_SETUP, ...s, ...patch }));
  /** Lê o nome salvo na hora, para duas escolhas seguidas não se sobreporem. */
  const setName = (side: Side, name: string) =>
    setSetup((s) => ({ ...DEFAULT_SETUP, ...s, names: { ...DEFAULT_SETUP.names, ...s.names, [side]: name } }));
  // Luta vinda da chave do torneio (/kumite/placar?luta=r1-0): traz os atletas e, ao salvar, devolve o vencedor.
  const router = useRouter();
  const [bracket, setBracket, bracketReady] = useBracket();
  const [bracketFight, setBracketFight] = useState<{ id: string; label: string } | null>(null);
  const loadedFight = useRef(false);
  useEffect(() => {
    if (!bracketReady || loadedFight.current) return;
    loadedFight.current = true;
    const id = new URLSearchParams(window.location.search).get("luta");
    const match = bracket && id ? findMatch(bracket, id) : null;
    if (!bracket || !match?.ready || typeof match.aka !== "number" || typeof match.ao !== "number") return;
    const total = resolveBracket(bracket).rounds.length;
    setSetup((s) => ({ ...DEFAULT_SETUP, ...s, names: { aka: bracket.names[match.aka as number], ao: bracket.names[match.ao as number] } }));
    clock.reset(setup.seconds);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- carrega a luta uma vez, a partir do endereço
    setBracketFight({ id: match.id, label: match.id === THIRD_PLACE_ID ? "Disputa do 3º lugar" : roundName(match.round, total) });
  }, [bracket, bracketReady, clock, setSetup, setup.seconds]);
  const add = (event: MatchEvent) => setEvents((list) => [...list, event]);
  const undo = () => setEvents((list) => list.slice(0, -1));
  const newMatch = (seconds = setup.seconds) => {
    setEvents([]);
    clock.reset(seconds);
  };

  // Para o relógio quando a luta termina; bipe no ato shibaraku e no fim do tempo.
  const { setRunning } = clock;
  useEffect(() => {
    if (result.over) setRunning(false);
  }, [result.over, setRunning]);
  const lastBeep = useRef<number | null>(null);
  useEffect(() => {
    if (!clock.running && remainingSeconds !== 0) return;
    if ((remainingSeconds === FINAL_SECONDS || remainingSeconds === 0) && lastBeep.current !== remainingSeconds) {
      lastBeep.current = remainingSeconds;
      beep(remainingSeconds === 0 ? 3 : 1);
    }
  }, [remainingSeconds, clock.running]);

  // Atalhos: espaço = hajime/yame; Ctrl+Z = desfazer.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === "Space" && !result.over && !timeUp) {
        e.preventDefault();
        clock.setRunning((r) => !r);
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        setEvents((list) => list.slice(0, -1));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [clock, result.over, timeUp]);

  const save = () => {
    const winner = result.winner;
    if (!winner) return;
    setHistory((h) => [
      {
        at: new Date().toISOString(),
        rules: setup.rules,
        aka: names.aka,
        ao: names.ao,
        score: points
          ? `${result.aka.points} × ${result.ao.points}`
          : `${shobuDisplay(result.aka.points)} × ${shobuDisplay(result.ao.points)}`,
        winner: names[winner],
        reason: result.reason ? endReasonLabel[result.reason] : "",
      },
      ...h,
    ].slice(0, 200));
    if (bracketFight) {
      const score = points
        ? `${result.aka.points} × ${result.ao.points}`
        : `${shobuDisplay(result.aka.points)} × ${shobuDisplay(result.ao.points)}`;
      const reason = result.reason ? endReasonLabel[result.reason] : null;
      setBracket((b) => (b ? (recordResult(b, bracketFight.id, winner, { score, reason }) ?? b) : b));
      router.push("/kumite/chave");
      return;
    }
    newMatch();
  };

  return (
    <div className="space-y-8">
      {/* Configuração */}
      <section aria-labelledby="modo">
        <h2 id="modo" className="eyebrow mb-3">
          Modo de competição
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {MODES.map((m) => (
            <button
              key={m.rules}
              type="button"
              aria-pressed={setup.rules === m.rules}
              onClick={() => {
                const seconds = m.rules === "livre" ? setup.seconds : DURATIONS[m.rules][0].seconds;
                update({ rules: m.rules, seconds });
                newMatch(seconds);
              }}
              className={cn(
                "glass rounded-2xl p-4 text-left transition-all",
                setup.rules === m.rules ? "ring-2 ring-shu-500" : "opacity-80 hover:opacity-100",
              )}
            >
              <span className="flex items-center justify-between gap-2">
                <span className="font-serif text-lg font-semibold">{m.title}</span>
                <span className={cn("rounded-full px-2 py-0.5 text-[0.65rem] font-bold", setup.rules === m.rules ? "bg-shu-500 text-white" : "bg-muted text-muted-foreground")}>
                  {m.tag}
                </span>
              </span>
              <span className="mt-1.5 block text-xs leading-relaxed text-muted-foreground">{m.text}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="glass grid gap-5 rounded-2xl p-5 lg:grid-cols-[1fr_1fr_1.2fr]" aria-label="Configuração da luta">
        <div className="space-y-3">
          <p className="eyebrow">Tempo</p>
          <div className="flex flex-wrap gap-1.5">
            {DURATIONS[setup.rules].map((d) => (
              <button
                key={d.seconds}
                type="button"
                aria-pressed={setup.seconds === d.seconds}
                onClick={() => {
                  update({ seconds: d.seconds });
                  newMatch(d.seconds);
                }}
                className={cn(
                  "rounded-lg px-2.5 py-1 text-xs font-medium",
                  setup.seconds === d.seconds ? "bg-shu-500 text-white" : "bg-muted text-muted-foreground hover:text-foreground",
                )}
              >
                {d.label}
              </button>
            ))}
          </div>
          {setup.rules === "livre" && (
            <div className="space-y-2 pt-1 text-sm">
              <label className="flex items-center gap-2">
                Outro tempo:
                <Input
                  type="number"
                  min={0.5}
                  max={20}
                  step={0.5}
                  value={setup.seconds / 60}
                  onChange={(e) => {
                    const minutes = Number(e.target.value);
                    if (!Number.isFinite(minutes) || minutes < 0.5 || minutes > 20) return;
                    update({ seconds: Math.round(minutes * 60) });
                    newMatch(Math.round(minutes * 60));
                  }}
                  className="h-8 w-20"
                  aria-label="Tempo da luta em minutos"
                />
                min
              </label>
              {(
                [
                  ["gapEnds", "Encerrar com 8 pontos de diferença"],
                  ["senshu", "Usar o senshu"],
                ] as const
              ).map(([key, label]) => (
                <label key={key} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={options[key]}
                    onChange={(e) => update({ options: { ...options, [key]: e.target.checked } })}
                    className="size-4 accent-shu-500"
                  />
                  {label}
                </label>
              ))}
            </div>
          )}
        </div>
        <div className="space-y-3">
          {SIDES.map((side) => (
            <div key={side}>
              <label htmlFor={`nome-${side}`} className={cn("mb-1 block text-sm font-semibold", sideStyle[side].text)}>
                {sideStyle[side].label} · {side === "aka" ? "vermelho" : "azul"}
              </label>
              <Input
                id={`nome-${side}`}
                value={setup.names[side]}
                placeholder="Nome do atleta"
                maxLength={60}
                onChange={(e) => setName(side, e.target.value)}
              />
            </div>
          ))}
        </div>
        <div className="space-y-2">
          <label htmlFor="participantes" className="flex items-center gap-1.5 text-sm font-semibold">
            <UsersIcon className="size-4" aria-hidden /> Participantes (um por linha)
          </label>
          <Textarea
            id="participantes"
            rows={4}
            value={setup.roster}
            onChange={(e) => update({ roster: e.target.value })}
            placeholder={"Ana\nBruno\nCarla"}
          />
          {roster.length > 0 && (
            <ul className="flex max-h-28 flex-wrap gap-1.5 overflow-y-auto">
              {roster.map((name, i) => (
                <li key={`${name}-${i}`} className="flex items-center overflow-hidden rounded-lg bg-muted text-xs">
                  <span className="px-2 py-1">{name}</span>
                  {SIDES.map((side) => (
                    <button
                      key={side}
                      type="button"
                      onClick={() => setName(side, name)}
                      className={cn("px-1.5 py-1 text-[0.65rem] font-bold", sideStyle[side].button)}
                      aria-label={`${name} como ${sideStyle[side].label}`}
                    >
                      {sideStyle[side].label}
                    </button>
                  ))}
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {bracketFight && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-shu-500/40 bg-shu-500/10 px-4 py-3 text-sm">
          <span className="flex items-center gap-2 font-semibold">
            <ListTreeIcon className="size-4" />
            Luta da chave · {bracketFight.label}: {names.aka} × {names.ao}
          </span>
          <Link href="/kumite/chave" className="text-muted-foreground hover:text-foreground hover:underline">
            Voltar à chave
          </Link>
        </div>
      )}

      {/* Placar */}
      <div ref={boardRef} className="space-y-4 rounded-3xl bg-background p-1 [&:fullscreen]:overflow-y-auto [&:fullscreen]:p-6">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:items-stretch">
          {SIDES.map((side, index) => {
            const f = result[side];
            const style = sideStyle[side];
            const panel = (
              <section
                key={side}
                aria-label={`Placar ${style.label}`}
                className={cn(
                  "flex flex-col rounded-3xl bg-gradient-to-b p-5 ring-1",
                  style.panel,
                  result.winner === side && "ring-4",
                  result.winner && result.winner !== side && "opacity-60",
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className={cn("text-xs font-bold uppercase tracking-[0.25em]", style.text)}>{style.label}</p>
                    <p className="truncate font-serif text-2xl font-semibold">{names[side]}</p>
                  </div>
                  {f.senshu && <span className="rounded-full bg-kin-500 px-2.5 py-1 text-xs font-bold text-sumi-900">Senshu</span>}
                </div>
                <p className="my-4 text-center font-mono text-8xl font-bold tabular-nums sm:text-9xl" aria-live="polite">
                  {points ? f.points : shobuDisplay(f.points)}
                </p>
                <p className="text-center text-xs text-muted-foreground">
                  {kinds.map((k) => `${SCORE_LABELS[k]} ${f.counts[k]}`).join(" · ")}
                  {points && f.penalties > 0 && (
                    <span className="ml-2 rounded bg-amber-500/20 px-1.5 py-0.5 font-semibold text-amber-700 dark:text-amber-300">
                      {PENALTY_STEPS[f.penalties - 1]}
                    </span>
                  )}
                </p>
                <div className="mt-4 grid grid-cols-3 gap-2">
                  {kinds.map((k) => (
                    <button
                      key={k}
                      type="button"
                      disabled={result.over}
                      onClick={() => add({ type: "score", side, kind: k, remaining: remainingSeconds })}
                      className={cn("rounded-xl px-2 py-3 text-sm font-semibold disabled:opacity-40", style.button, kinds.length === 2 && k === "ippon" && "col-span-2")}
                    >
                      <span className="capitalize">{SCORE_LABELS[k]}</span>
                      <span className="block text-xs font-normal opacity-80">
                        {points
                          ? `+${SCORE_VALUES[setup.rules][k]}`
                          : k === "ippon"
                            ? setup.rules === "sanbon"
                              ? "um ippon"
                              : "encerra a luta"
                            : "meio ippon"}
                      </span>
                    </button>
                  ))}
                </div>
                <div className="mt-3 flex flex-wrap gap-2 text-xs">
                  {points && (
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={result.over}
                      onClick={() => add({ type: "penalty", side, remaining: remainingSeconds })}
                    >
                      Penalidade{f.penalties < PENALTY_STEPS.length ? `: ${PENALTY_STEPS[f.penalties]}` : ""}
                    </Button>
                  )}
                  {f.senshu && !result.over && (
                    <Button variant="outline" size="sm" onClick={() => add({ type: "remove-senshu", side, remaining: remainingSeconds })}>
                      Retirar senshu
                    </Button>
                  )}
                  <select
                    aria-label={`Encerrar a luta de ${names[side]}`}
                    disabled={result.over}
                    value=""
                    onChange={(e) => {
                      const reason = e.target.value as "hansoku" | "shikkaku" | "kiken";
                      if (reason) add({ type: "disqualify", side, reason, remaining: remainingSeconds });
                    }}
                    className="h-8 rounded-lg border border-border bg-background px-2 text-xs disabled:opacity-40"
                  >
                    <option value="">Encerrar…</option>
                    <option value="hansoku">Hansoku (desclassificado da luta)</option>
                    <option value="shikkaku">Shikkaku (desclassificado do torneio)</option>
                    <option value="kiken">Kiken (desistência)</option>
                  </select>
                </div>
              </section>
            );
            if (index === 0) return panel;
            return [
              <div key="relogio" className="flex flex-col items-center justify-center gap-3 rounded-3xl p-4 lg:min-w-56">
                <p
                  className={cn(
                    "font-mono text-6xl font-bold tabular-nums",
                    timeUp ? "text-shu-500" : finalSeconds ? "animate-pulse text-amber-500" : "",
                  )}
                  aria-label="Tempo restante"
                >
                  {formatTime(clock.remaining)}
                </p>
                {finalSeconds && !result.over && <p className="text-xs font-bold uppercase tracking-widest text-amber-500">Ato shibaraku</p>}
                <div className="flex gap-2">
                  <Button
                    size="lg"
                    onClick={() => clock.setRunning((r) => !r)}
                    disabled={result.over || timeUp}
                    className="min-w-32"
                  >
                    {clock.running ? <PauseIcon /> : <PlayIcon />}
                    {clock.running ? "Yame" : "Hajime"}
                  </Button>
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" onClick={undo} disabled={events.length === 0} aria-label="Desfazer a última marcação">
                    <Undo2Icon />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => newMatch()} aria-label="Zerar a luta">
                    <RotateCcwIcon />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Tela cheia"
                    onClick={() => (document.fullscreenElement ? document.exitFullscreen() : boardRef.current?.requestFullscreen())}
                  >
                    <MaximizeIcon />
                  </Button>
                </div>
                <p className="text-center text-[0.7rem] text-muted-foreground">Espaço: hajime/yame · Ctrl+Z: desfazer</p>
              </div>,
              panel,
            ];
          })}
        </div>

        {(result.over || result.needsDecision) && (
          <div className="glass flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5" role="status">
            {result.winner ? (
              <p className="text-lg">
                Vitória de <strong className={sideStyle[result.winner].text}>{names[result.winner]}</strong>
                {result.reason && <span className="text-muted-foreground"> · {endReasonLabel[result.reason]}</span>}
              </p>
            ) : (
              <p className="text-lg">
                Fim do tempo sem vencedor pelos pontos: <strong>hantei</strong>, a decisão dos juízes.
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              {result.winner ? (
                <Button onClick={save}>
                  <SaveIcon />
                  {bracketFight ? "Salvar e voltar à chave" : "Salvar e próxima luta"}
                </Button>
              ) : (
                <>
                  {SIDES.map((side) => (
                    <button
                      key={side}
                      type="button"
                      onClick={() => add({ type: "decision", side, remaining: 0 })}
                      className={cn("rounded-lg px-3 py-2 text-sm font-semibold", sideStyle[side].button)}
                    >
                      Vence {names[side]}
                    </button>
                  ))}
                  {!points && (
                    <Button variant="outline" onClick={() => newMatch()}>
                      Empate: nova luta (sai-shiai)
                    </Button>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Histórico */}
      {history.length > 0 && (
        <section aria-labelledby="historico">
          <div className="flex items-center justify-between gap-3">
            <h2 id="historico" className="section-title">
              Lutas salvas
            </h2>
            <Button variant="ghost" size="sm" onClick={() => setHistory(() => [])}>
              <TrashIcon />
              Limpar
            </Button>
          </div>
          <ol className="mt-4 space-y-2">
            {history.map((h) => (
              <li key={h.at} className="glass flex flex-wrap items-baseline justify-between gap-2 rounded-xl px-4 py-3 text-sm">
                <span>
                  <span className="font-semibold text-red-600 dark:text-red-400">{h.aka}</span>
                  <span className="mx-2 font-mono tabular-nums">{h.score}</span>
                  <span className="font-semibold text-blue-600 dark:text-blue-400">{h.ao}</span>
                </span>
                <span className="text-muted-foreground">
                  Venceu <strong className="text-foreground">{h.winner}</strong> · {h.reason} · {modeLabel(h.rules)} ·{" "}
                  {new Date(h.at).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}
                </span>
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}

