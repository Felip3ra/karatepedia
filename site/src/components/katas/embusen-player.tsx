"use client";

import { BrainIcon, ChevronLeftIcon, ChevronRightIcon, EyeIcon, PauseIcon, PlayIcon, RotateCcwIcon, Volume2Icon, VolumeXIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import type { MovementView } from "@/application/use-cases/katas";
import { KataFigure, movementMs } from "@/components/katas/kata-figure";
import { Button } from "@/components/ui/button";
import { japaneseCount } from "@/domain/katas/count";
import { layoutEmbusen, round } from "@/lib/embusen-layout";
import { hasJapaneseVoice, speakJapanese, subscribeVoices } from "@/lib/japanese-voice";
import { flowsOn, paceOf, planKata, tempoOf } from "@/lib/kata-motion";
import { levelLabel, sideLabel } from "@/lib/labels";
import { useLocalStorage } from "@/lib/use-local-storage";
import { cn } from "@/lib/utils";

/** Tempo entre movimentos na reprodução automática. */
const SPEEDS = [
  { id: "devagar", label: "Devagar", ms: 2600 },
  { id: "normal", label: "Normal", ms: 1600 },
  { id: "rapido", label: "Rápido", ms: 1000 },
] as const;
type SpeedId = (typeof SPEEDS)[number]["id"];

export interface PlayerPrefs {
  readonly speed: SpeedId;
  readonly voice: boolean;
  readonly memorize: boolean;
}

export const PLAYER_PREFS_KEY = "karatepedia:embusen";
export const DEFAULT_PREFS: PlayerPrefs = { speed: "normal", voice: false, memorize: false };

/**
 * Embusen interativo: o traçado da kata visto de cima, movimento a movimento.
 * Avance, volte, toque a sequência ou clique num ponto. A frente do dojo fica no alto.
 */
export function EmbusenPlayer({ kata, movements }: { kata: string; movements: readonly MovementView[] }) {
  const layout = useMemo(() => layoutEmbusen(movements), [movements]);
  const motion = useMemo(() => planKata(kata, movements), [kata, movements]);
  const [current, setCurrent] = useState(0); // 0 = visão geral
  const [autoplay, setAutoplay] = useState(false);
  const [revealed, setRevealed] = useState(0); // último movimento já revelado no modo memorizar
  const [prefs, setPrefs] = useLocalStorage<PlayerPrefs>(PLAYER_PREFS_KEY, DEFAULT_PREFS);
  const speechAvailable = useSyncExternalStore(subscribeVoices, hasJapaneseVoice, () => false);
  const stepMs = (SPEEDS.find((s) => s.id === prefs.speed) ?? SPEEDS[1]).ms;
  const last = movements.length;
  // Ao chegar ao último movimento, a reprodução para sozinha.
  const playing = autoplay && current < last;

  useEffect(() => {
    if (!playing) return;
    const pace = motion ? paceOf(motion, current) : 1;
    // Chutes e técnicas rápidas emendam no movimento seguinte; os demais fazem uma pausa.
    const pause = current === 0 ? 300 : motion && flowsOn(motion, current) ? movementMs(stepMs, pace) : stepMs + movementMs(stepMs, Math.max(0, pace - 1));
    const timer = setTimeout(() => setCurrent((c) => c + 1), pause);
    return () => clearTimeout(timer);
  }, [playing, current, stepMs, motion]);

  useEffect(() => {
    if (!prefs.voice || !speechAvailable || current === 0) return;
    const count = japaneseCount(current);
    if (count) speakJapanese(count.kana);
  }, [current, prefs.voice, speechAvailable]);

  const setPref = <K extends keyof PlayerPrefs>(key: K, value: PlayerPrefs[K]) => setPrefs((p) => ({ ...DEFAULT_PREFS, ...p, [key]: value }));

  const go = (n: number) => {
    setAutoplay(false);
    setCurrent(Math.max(0, Math.min(last, n)));
  };

  const togglePlay = () => {
    if (playing) {
      setAutoplay(false);
      return;
    }
    if (current >= last) setCurrent(0);
    setAutoplay(true);
  };

  const movement = current > 0 ? movements[current - 1] : null;
  const count = japaneseCount(current);
  const tempo = motion ? tempoOf(motion, current) : "normal";
  // No modo memorizar, o movimento fica escondido até a pessoa pedir; na reprodução automática, tudo aparece.
  const hidden = prefs.memorize && !playing && current > revealed;
  const path = [layout.start, ...layout.movements.map((m) => m.anchor)];
  const pathUntil = (n: number) => path.slice(0, n + 1).map((p, i) => `${i ? "L" : "M"}${p.x} ${p.y}`).join(" ");

  return (
    <figure
      className="glass flex flex-col overflow-hidden rounded-2xl"
      tabIndex={0}
      aria-label="Embusen interativo. Use as setas do teclado para avançar e voltar."
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(current + 1);
        if (e.key === "ArrowLeft") go(current - 1);
      }}
    >
      {motion && (
        <div className="pt-3">
          <p className="px-4 text-center text-xs text-muted-foreground">Arraste para girar. Em vermelho, a mão ou o pé da técnica.</p>
          <KataFigure
            motion={motion}
            index={hidden ? current - 1 : current}
            stepMs={stepMs}
            label={movement && !hidden ? `Boneco no movimento ${movement.number}: ${movement.technique?.name ?? ""}` : "Boneco da kata"}
          />
          <p className="px-4 pb-3 text-center text-[0.7rem] text-muted-foreground">
            Modelo simplificado, feito a partir da sequência abaixo e ainda sem revisão. Para os detalhes, siga o vídeo e o seu sensei.
          </p>
        </div>
      )}
      {/* Com o boneco, os controles ficam logo abaixo dele e o embusen vem depois. */}
      <div
        className={cn(
          "relative bg-[radial-gradient(circle,var(--color-border)_1px,transparent_1px)] [background-size:22px_22px] p-4",
          motion && "order-last border-t border-border/60",
        )}
      >
        <span className="absolute left-1/2 top-2 -translate-x-1/2 rounded-full bg-background/80 px-2 text-[0.65rem] font-semibold uppercase tracking-[0.25em] text-muted-foreground">
          Shōmen · frente
        </span>
        <svg viewBox={`0 0 ${layout.width} ${layout.height}`} className="mx-auto max-h-[28rem] w-full" role="img" aria-label="Traçado da kata visto de cima">
          <defs>
            <marker id="seta" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3.5" markerHeight="3.5" orient="auto-start-reverse">
              <path d="M0 0L10 5L0 10z" className="fill-shu-500" />
            </marker>
          </defs>

          <path d={pathUntil(last)} fill="none" className="stroke-sumi-300 dark:stroke-sumi-700" strokeWidth={0.04} strokeDasharray="0.1 0.08" />
          {current > 0 && (
            <path d={pathUntil(current)} fill="none" className="stroke-shu-500 transition-all" strokeWidth={0.07} strokeLinecap="round" strokeLinejoin="round" />
          )}
          <circle cx={layout.start.x} cy={layout.start.y} r={0.12} className="fill-none stroke-shu-500" strokeWidth={0.05} />

          {layout.movements.map((m, i) => {
            const active = m.number === current;
            const done = m.number < current;
            const kiai = movements[i].isKiai;
            return (
              <g key={m.number} onClick={() => go(m.number)} className="cursor-pointer">
                {m.marker !== m.anchor && (
                  <line x1={m.anchor.x} y1={m.anchor.y} x2={m.marker.x} y2={m.marker.y} className="stroke-sumi-300 dark:stroke-sumi-600" strokeWidth={0.02} />
                )}
                {active && (
                  <>
                    <circle cx={m.marker.x} cy={m.marker.y} r={0.3} className="animate-ping fill-shu-500/30 [transform-box:fill-box] [transform-origin:center]" />
                    <line
                      x1={m.anchor.x}
                      y1={m.anchor.y}
                      x2={round(m.anchor.x + Math.sin(m.angle) * 0.55)}
                      y2={round(m.anchor.y - Math.cos(m.angle) * 0.55)}
                      className="stroke-shu-500"
                      strokeWidth={0.06}
                      markerEnd="url(#seta)"
                    />
                  </>
                )}
                <circle
                  cx={m.marker.x}
                  cy={m.marker.y}
                  r={active ? 0.2 : 0.15}
                  className={cn(
                    "transition-all",
                    active || kiai ? "fill-shu-500" : done ? "fill-sumi-700 dark:fill-washi-200" : "fill-sumi-400/70 dark:fill-sumi-600",
                  )}
                />
                <text x={m.marker.x} y={m.marker.y} dy="0.055" textAnchor="middle" fontSize={active ? 0.17 : 0.14} fontWeight={700} className="pointer-events-none fill-white select-none">
                  {m.number}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="border-t border-border/60 p-4">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={() => go(current - 1)} disabled={current === 0} aria-label="Movimento anterior">
            <ChevronLeftIcon />
          </Button>
          <Button size="icon" onClick={togglePlay} aria-label={playing ? "Pausar" : "Tocar a kata"}>
            {playing ? <PauseIcon /> : <PlayIcon />}
          </Button>
          <Button variant="outline" size="icon" onClick={() => go(current + 1)} disabled={current === last} aria-label="Próximo movimento">
            <ChevronRightIcon />
          </Button>
          <Button variant="ghost" size="icon" onClick={() => go(0)} disabled={current === 0} aria-label="Voltar à visão geral">
            <RotateCcwIcon />
          </Button>
          <div className="ml-2 h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-shu-500 transition-all duration-500" style={{ width: `${(current / last) * 100}%` }} />
          </div>
          <span className="w-14 text-right font-mono text-xs tabular-nums text-muted-foreground">
            {current}/{last}
          </span>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          <div role="group" aria-label="Velocidade" className="inline-flex rounded-lg bg-muted p-0.5">
            {SPEEDS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setPref("speed", s.id)}
                aria-pressed={prefs.speed === s.id}
                className={cn(
                  "rounded-md px-2.5 py-1 font-medium transition-colors",
                  prefs.speed === s.id ? "bg-background text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {s.label}
              </button>
            ))}
          </div>
          {speechAvailable && (
            <Button
              variant={prefs.voice ? "secondary" : "ghost"}
              size="sm"
              onClick={() => setPref("voice", !prefs.voice)}
              aria-pressed={prefs.voice}
            >
              {prefs.voice ? <Volume2Icon /> : <VolumeXIcon />}
              Contar em voz alta
            </Button>
          )}
          <Button
            variant={prefs.memorize ? "secondary" : "ghost"}
            size="sm"
            onClick={() => {
              setRevealed(current);
              setPref("memorize", !prefs.memorize);
            }}
            aria-pressed={prefs.memorize}
          >
            <BrainIcon />
            Modo memorizar
          </Button>
        </div>

        <div aria-live="polite" className="mt-4 min-h-16">
          {movement && hidden ? (
            <div className="flex items-center gap-3">
              <CountBadge number={movement.number} count={count} />
              <div className="flex flex-1 flex-wrap items-center justify-between gap-2">
                <p className="text-sm text-muted-foreground">Qual é o movimento {movement.number}? Faça e depois confira.</p>
                <Button size="sm" variant="outline" onClick={() => setRevealed(current)}>
                  <EyeIcon />
                  Mostrar
                </Button>
              </div>
            </div>
          ) : movement ? (
            <div className="flex gap-3">
              <CountBadge number={movement.number} count={count} />
              <div>
                <p className="flex flex-wrap items-center gap-x-2 font-semibold">
                  {movement.technique && (
                    <Link href={`/tecnicas/${movement.technique.slug}`} className="hover:underline">
                      {movement.technique.name}
                    </Link>
                  )}
                  {movement.stance && movement.stance.slug !== movement.technique?.slug && (
                    <span className="font-normal text-muted-foreground">
                      em{" "}
                      <Link href={`/tecnicas/${movement.stance.slug}`} className="text-foreground hover:underline">
                        {movement.stance.name}
                      </Link>
                    </span>
                  )}
                  {movement.isKiai && <span className="rounded-full bg-shu-500/10 px-2 text-xs font-bold text-shu-600 dark:text-shu-400">Kiai!</span>}
                  {tempo !== "normal" && (
                    <span className="rounded-full bg-muted px-2 text-xs font-medium text-muted-foreground">
                      {tempo === "slow" ? "Lento" : "Emenda no seguinte"}
                    </span>
                  )}
                  <span className="text-xs font-normal text-muted-foreground">
                    {[sideLabel[movement.side], levelLabel[movement.level], `olhando ${movement.facing}`].filter(Boolean).join(" · ")}
                  </span>
                </p>
                {movement.notes && <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{movement.notes}</p>}
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              Toque <PlayIcon className="inline size-3.5" /> para ver a kata movimento a movimento, ou clique num ponto. O
              círculo vazio é o início; os pontos vermelhos são os kiai.
            </p>
          )}
        </div>
      </div>
    </figure>
  );
}

/** Número do movimento com a contagem japonesa que o sensei usaria para comandá-lo. */
function CountBadge({ number, count }: { number: number; count: ReturnType<typeof japaneseCount> }) {
  return (
    <span className="flex shrink-0 items-center gap-2">
      <span className="flex size-9 items-center justify-center rounded-full bg-shu-500 text-sm font-bold text-white">{number}</span>
      {count && (
        <span className="flex flex-col leading-tight">
          <span className="kanji text-base text-shu-600 dark:text-shu-400" lang="ja">
            {count.kanji}
          </span>
          <span className="text-[0.7rem] italic text-muted-foreground">{count.romaji}</span>
        </span>
      )}
    </span>
  );
}
