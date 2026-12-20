"use client";

import { DicesIcon, PlayCircleIcon, RotateCcwIcon } from "lucide-react";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import type { RouletteKata } from "@/application/use-cases/study";
import { KATA_GROUPS, type KataGroup } from "@/domain/katas/kata";
import { mathRandom } from "@/domain/study/random";
import { draw, drawWeights, DRAW_MODES, type DrawMode } from "@/domain/study/roulette";
import { practiceCounts, type TrainingEntry } from "@/domain/study/training-diary";
import { Button } from "@/components/ui/button";
import { drawModeLabel, kataGroupLabel } from "@/lib/labels";
import { useLocalStorage } from "@/lib/use-local-storage";
import { cn } from "@/lib/utils";

const SPIN_MS = 1400;

/** Roleta de katas: o sorteio é do domínio; a animação só encena o resultado. */
export function KataRoulette({ katas }: { katas: readonly RouletteKata[] }) {
  const groups = useMemo(() => KATA_GROUPS.filter((g) => katas.some((k) => k.group === g)), [katas]);
  const [selected, setSelected] = useState<readonly KataGroup[]>(["heian"]);
  const [mode, setMode] = useState<DrawMode>("noRepeat");
  const [count, setCount] = useState(3);
  const [drawnSlugs, setDrawnSlugs] = useState<readonly string[]>([]);
  const [result, setResult] = useState<readonly RouletteKata[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [reel, setReel] = useState<string | null>(null);
  const timer = useRef<number | null>(null);
  const [diary] = useLocalStorage<TrainingEntry[]>("kp.diary", []);

  const pool = useMemo(() => katas.filter((k) => selected.includes(k.group)), [katas, selected]);
  const counts = useMemo(() => practiceCounts(diary), [diary]);
  const weights = useMemo(() => drawWeights(pool, counts), [pool, counts]);
  const spinning = reel !== null;

  function toggle(group: KataGroup) {
    setSelected((s) => (s.includes(group) ? s.filter((g) => g !== group) : [...s, group]));
    setDrawnSlugs([]);
  }

  function spin() {
    const outcome = draw(mode, { pool, alreadyDrawn: new Set(drawnSlugs), count, practiceCounts: counts, random: mathRandom });
    if (!outcome.ok) {
      setMessage(outcome.error);
      return;
    }
    setMessage(outcome.poolWasReset ? "Todas já tinham saído: a roleta recomeçou." : null);
    const finish = () => {
      setReel(null);
      setResult(outcome.drawn);
      setDrawnSlugs((d) => (outcome.poolWasReset ? outcome.drawn.map((k) => k.slug) : [...d, ...outcome.drawn.map((k) => k.slug)]));
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return finish();

    const started = performance.now();
    const tick = () => {
      const elapsed = performance.now() - started;
      if (elapsed >= SPIN_MS) return finish();
      setReel(pool[mathRandom(pool.length)].name.romaji);
      // Desacelera: o intervalo entre nomes cresce até parar.
      timer.current = window.setTimeout(tick, 40 + (elapsed / SPIN_MS) * 180);
    };
    tick();
  }

  function reset() {
    if (timer.current) window.clearTimeout(timer.current);
    setReel(null);
    setDrawnSlugs([]);
    setResult([]);
    setMessage(null);
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[22rem_minmax(0,1fr)]">
      <div className="glass space-y-6 rounded-3xl p-6 lg:self-start">
        <fieldset>
          <legend className="eyebrow mb-3">Grupos</legend>
          <div className="flex flex-wrap gap-2">
            {groups.map((g) => {
              const on = selected.includes(g);
              return (
                <button
                  key={g}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggle(g)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-sm",
                    on ? "border-shu-500 bg-shu-500 text-white" : "border-border hover:border-shu-500/60",
                  )}
                >
                  <span className="kanji" lang="ja">
                    {kataGroupLabel[g].kanji}
                  </span>
                  {kataGroupLabel[g].name}
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset>
          <legend className="eyebrow mb-3">Modo</legend>
          <div className="space-y-2">
            {DRAW_MODES.map((m) => (
              <label
                key={m}
                className={cn(
                  "flex cursor-pointer gap-3 rounded-xl border p-3 text-sm transition-colors",
                  m === mode ? "border-shu-500 bg-shu-500/5" : "border-border hover:border-shu-500/50",
                )}
              >
                <input type="radio" name="modo" value={m} checked={m === mode} onChange={() => setMode(m)} className="mt-0.5 accent-[var(--color-shu-500)]" />
                <span>
                  <span className="font-medium">{drawModeLabel[m].name}</span>
                  <span className="block text-xs text-muted-foreground">{drawModeLabel[m].description}</span>
                </span>
              </label>
            ))}
          </div>
          {mode === "sequence" && (
            <label className="mt-3 flex items-center gap-3 text-sm">
              Quantas
              <input
                type="number"
                min={2}
                max={10}
                value={count}
                onChange={(e) => setCount(Math.min(10, Math.max(2, Number(e.target.value) || 2)))}
                className="w-16 rounded-lg border border-border bg-background px-2 py-1 tabular-nums"
              />
            </label>
          )}
          {mode === "weighted" && diary.length === 0 && (
            <p className="mt-3 text-xs text-muted-foreground">
              Seu diário ainda está vazio, então todas têm a mesma chance.{" "}
              <Link href="/diario" className="text-shu-600 hover:underline dark:text-shu-400">
                Anotar um treino
              </Link>
            </p>
          )}
        </fieldset>

        <p className="text-xs text-muted-foreground">
          {pool.length} {pool.length === 1 ? "kata" : "katas"} na roleta
          {(mode === "noRepeat" || mode === "competition") && drawnSlugs.length > 0 && ` · ${drawnSlugs.length} já saíram`}
        </p>
      </div>

      <div className="space-y-6">
        <div className="relative overflow-hidden rounded-3xl bg-sumi-900 p-8 text-center text-washi-50 sm:p-12 dark:ring-1 dark:ring-sumi-800">
          <div aria-hidden className="pointer-events-none absolute inset-0 flex items-center justify-center font-serif text-[16rem] leading-none text-white/[0.03]">
            輪
          </div>
          <div className="relative flex min-h-40 flex-col items-center justify-center" aria-live="polite">
            {spinning ? (
              <p className="font-serif text-4xl font-semibold text-washi-200 blur-[0.5px] sm:text-5xl">{reel}</p>
            ) : result.length > 0 ? (
              <ul className={cn("grid w-full gap-4", result.length > 1 && "sm:grid-cols-2")}>
                {result.map((k, i) => (
                  <li key={k.slug} className="animate-fade-up" style={{ animationDelay: `${i * 80}ms` }}>
                    {result.length > 1 && <p className="font-mono text-xs text-shu-400">{i + 1}ª</p>}
                    <p className="kanji text-4xl text-shu-400" lang="ja">
                      {k.name.kanji}
                    </p>
                    <h2 className="mt-2 font-serif text-3xl font-semibold text-white">{k.name.romaji}</h2>
                    <p className="text-sm text-sumi-300">
                      {kataGroupLabel[k.group].name} · {k.movementCount} movimentos
                    </p>
                    <Link href={`/katas/${k.slug}`} className="mt-3 inline-flex items-center gap-1.5 text-sm text-shu-300 hover:underline">
                      <PlayCircleIcon className="size-4" />
                      {k.hasStepByStep ? "Ver o passo a passo" : "Ver a kata"}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sumi-300">Escolha os grupos e o modo, e gire.</p>
            )}
          </div>
          <div className="relative mt-8 flex justify-center gap-3">
            <Button size="lg" onClick={spin} disabled={spinning || pool.length === 0} className="min-w-40">
              <DicesIcon /> {result.length > 0 ? "Girar de novo" : "Girar"}
            </Button>
            {(drawnSlugs.length > 0 || result.length > 0) && (
              <Button size="lg" variant="outline" onClick={reset} disabled={spinning} className="border-white/20 bg-transparent text-white hover:bg-white/10">
                <RotateCcwIcon /> Recomeçar
              </Button>
            )}
          </div>
          {message && <p className="relative mt-4 text-sm text-kin-300">{message}</p>}
        </div>

        {mode === "weighted" && pool.length > 0 && (
          <div className="glass rounded-3xl p-6">
            <h3 className="font-semibold">Chance de cada kata</h3>
            <p className="text-xs text-muted-foreground">Pelo seu diário: as menos treinadas pesam mais.</p>
            <ul className="mt-4 space-y-1.5">
              {pool.map((k, i) => {
                const total = weights.reduce((a, b) => a + b, 0);
                const pct = total ? (weights[i] / total) * 100 : 0;
                return (
                  <li key={k.slug} className="grid grid-cols-[8rem_1fr_3rem] items-center gap-3 text-sm">
                    <span className="truncate">{k.name.romaji}</span>
                    <span className="h-2 overflow-hidden rounded-full bg-muted">
                      <span className="block h-full rounded-full bg-shu-500" style={{ width: `${pct}%` }} />
                    </span>
                    <span className="text-right text-xs tabular-nums text-muted-foreground">{pct.toFixed(0)}%</span>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {drawnSlugs.length > 0 && (mode === "noRepeat" || mode === "competition") && (
          <div className="glass rounded-3xl p-6">
            <h3 className="font-semibold">{mode === "competition" ? "Já apresentadas" : "Já sorteadas"}</h3>
            <ol className="mt-3 flex flex-wrap gap-2 text-sm">
              {drawnSlugs.map((slug, i) => (
                <li key={`${slug}-${i}`} className="rounded-lg bg-muted px-2.5 py-1">
                  <span className="mr-1 font-mono text-xs text-muted-foreground">{i + 1}.</span>
                  {katas.find((k) => k.slug === slug)?.name.romaji}
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </div>
  );
}
