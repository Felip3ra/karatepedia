"use client";

import { DicesIcon, PlayCircleIcon, RotateCcwIcon } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SHOTOKAN, type RouletteKata } from "@/application/use-cases/study";
import { KATA_GROUPS, type KataGroup } from "@/domain/katas/kata";
import { mathRandom } from "@/domain/study/random";
import { draw, drawWeights, DRAW_MODES, type DrawMode } from "@/domain/study/roulette";
import {
  coverage,
  customSlug,
  poolFrom,
  sanitizeSelection,
  setSelected,
  type CustomKata,
  type RouletteSelection,
} from "@/domain/study/roulette-selection";
import { practiceCounts, type TrainingEntry } from "@/domain/study/training-diary";
import { Button } from "@/components/ui/button";
import { drawModeLabel, kataGroupLabel } from "@/lib/labels";
import { useLocalStorage } from "@/lib/use-local-storage";
import { cn } from "@/lib/utils";
import { targetRotation } from "@/lib/wheel";
import { KataPicker } from "./kata-picker";
import { RouletteWheel } from "./roulette-wheel";

const SPIN_MS = 4800;
const STORAGE_KEY = "kp.roulette";

/** Uma kata na roda: do site (com link e detalhes) ou digitada pela pessoa (só o nome). */
interface PoolKata {
  readonly slug: string;
  readonly name: string;
  readonly kanji: string | null;
  readonly detail: string;
  readonly href: string | null;
  readonly hasStepByStep: boolean;
}

const fromSite = (k: RouletteKata): PoolKata => ({
  slug: k.slug,
  name: k.name.romaji,
  kanji: k.name.kanji ?? null,
  detail:
    k.styleSlug === SHOTOKAN
      ? `${kataGroupLabel[k.group].name} · ${k.movementCount} movimentos`
      : `${k.styleName}${k.movementCount ? ` · ${k.movementCount} movimentos` : ""}`,
  href: `/katas/${k.slug}`,
  hasStepByStep: k.hasStepByStep,
});

const fromCustom = (c: CustomKata): PoolKata => ({
  slug: customSlug(c.id),
  name: c.name,
  kanji: null,
  detail: "Kata da sua lista",
  href: null,
  hasStepByStep: false,
});

/** Roleta de katas: o sorteio é do domínio; a roda só encena o resultado, parando na kata sorteada. */
export function KataRoulette({ katas }: { katas: readonly RouletteKata[] }) {
  const shotokan = useMemo(() => katas.filter((k) => k.styleSlug === SHOTOKAN), [katas]);
  const groups = useMemo(() => KATA_GROUPS.filter((g) => shotokan.some((k) => k.group === g)), [shotokan]);
  const siteSlugs = useMemo(() => new Set(katas.map((k) => k.slug)), [katas]);
  const fallback = useMemo<RouletteSelection>(
    () => ({ selected: shotokan.filter((k) => k.group === "heian").map((k) => k.slug), custom: [] }),
    [shotokan],
  );

  const [saved, save] = useLocalStorage<unknown>(STORAGE_KEY, null);
  const selection = useMemo(() => sanitizeSelection(saved, siteSlugs, fallback), [saved, siteSlugs, fallback]);

  const [mode, setMode] = useState<DrawMode>("noRepeat");
  const [count, setCount] = useState(3);
  const [drawnSlugs, setDrawnSlugs] = useState<readonly string[]>([]);
  const [result, setResult] = useState<readonly PoolKata[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [duration, setDuration] = useState(0);
  const pending = useRef<(() => void) | null>(null);
  const safety = useRef<number | null>(null);
  const [diary] = useLocalStorage<TrainingEntry[]>("kp.diary", []);

  const pool = useMemo(() => poolFrom(katas.map(fromSite), selection, fromCustom), [katas, selection]);
  const counts = useMemo(() => practiceCounts(diary), [diary]);
  const weights = useMemo(() => drawWeights(pool, counts), [pool, counts]);
  const tracksDrawn = mode === "noRepeat" || mode === "competition";
  const drawnInPool = drawnSlugs.filter((s) => pool.some((k) => k.slug === s));
  const otherStyles = katas.filter((k) => k.styleSlug !== SHOTOKAN && selection.selected.includes(k.slug)).length;

  function changeSelection(next: RouletteSelection) {
    save(() => next);
    setDrawnSlugs([]);
    setResult([]);
    setMessage(null);
  }

  const finish = useCallback(() => {
    if (safety.current) window.clearTimeout(safety.current);
    safety.current = null;
    pending.current?.();
    pending.current = null;
    setSpinning(false);
  }, []);

  useEffect(() => () => {
    if (safety.current) window.clearTimeout(safety.current);
  }, []);

  function spin() {
    const outcome = draw(mode, { pool, alreadyDrawn: new Set(drawnSlugs), count, practiceCounts: counts, random: mathRandom });
    if (!outcome.ok) {
      setMessage(outcome.error);
      return;
    }
    const drawn = outcome.drawn;
    pending.current = () => {
      setResult(drawn);
      setMessage(outcome.poolWasReset ? "Todas já tinham saído: a roleta recomeçou." : null);
      setDrawnSlugs((d) => (outcome.poolWasReset ? drawn.map((k) => k.slug) : [...d, ...drawn.map((k) => k.slug)]));
    };
    setResult([]);
    setMessage(null);
    const index = pool.findIndex((k) => k.slug === drawn[0].slug);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ms = reduced ? 0 : SPIN_MS;
    setDuration(ms);
    setRotation((r) => targetRotation(r, index, pool.length, reduced ? 0 : 5 + mathRandom(3), Math.random() - 0.5));
    if (reduced) return finish();
    setSpinning(true);
    // Se a aba ficar em segundo plano, o fim da transição pode não chegar: encerra mesmo assim.
    safety.current = window.setTimeout(finish, ms + 400);
  }

  function reset() {
    setDrawnSlugs([]);
    setResult([]);
    setMessage(null);
  }

  const slices = pool.map((k) => ({ key: k.slug, label: k.name, dimmed: tracksDrawn && drawnSlugs.includes(k.slug) }));

  return (
    <div className="grid gap-8 lg:grid-cols-[22rem_minmax(0,1fr)]">
      <div className="glass order-2 space-y-6 rounded-3xl p-6 lg:order-1 lg:self-start">
        <fieldset>
          <legend className="eyebrow mb-3">Katas do Shotokan</legend>
          <div className="flex flex-wrap gap-2">
            {groups.map((g) => {
              const slugs = shotokan.filter((k) => k.group === g).map((k) => k.slug);
              const state = coverage(selection, slugs);
              return (
                <button
                  key={g}
                  type="button"
                  aria-pressed={state === "all" ? true : state === "some" ? "mixed" : false}
                  onClick={() => changeSelection(setSelected(selection, slugs, state !== "all"))}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-sm transition-colors",
                    state === "all" && "border-shu-500 bg-shu-500 text-white",
                    state === "some" && "border-shu-500 bg-shu-500/10 text-shu-700 dark:text-shu-300",
                    state === "none" && "border-border hover:border-shu-500/60",
                  )}
                >
                  <span className="kanji" lang="ja">
                    {kataGroupLabel[g as KataGroup].kanji}
                  </span>
                  {kataGroupLabel[g as KataGroup].name}
                </button>
              );
            })}
          </div>
          <div className="mt-4 space-y-2">
            <KataPicker katas={katas} selection={selection} onChange={changeSelection} />
            {(otherStyles > 0 || selection.custom.length > 0) && (
              <p className="text-xs text-muted-foreground">
                {[
                  otherStyles > 0 && `${otherStyles} de outros estilos`,
                  selection.custom.length > 0 &&
                    `${selection.custom.length} ${selection.custom.length === 1 ? "kata sua" : "katas suas"}`,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            )}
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
                <input
                  type="radio"
                  name="modo"
                  value={m}
                  checked={m === mode}
                  disabled={spinning}
                  onChange={() => setMode(m)}
                  className="mt-0.5 accent-[var(--color-shu-500)]"
                />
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
          {tracksDrawn && drawnInPool.length > 0 && ` · ${drawnInPool.length} já saíram`}
        </p>
      </div>

      <div className="order-1 space-y-6 lg:order-2">
        <div className="relative overflow-hidden rounded-3xl bg-sumi-950 px-4 pb-8 pt-10 text-center text-washi-50 sm:px-10 dark:ring-1 dark:ring-sumi-800">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(208,63,45,0.18),transparent_60%)]"
          />
          <div className="relative">
            <RouletteWheel
              slices={slices}
              rotation={rotation}
              durationMs={duration}
              winner={!spinning && result[0] ? result[0].slug : null}
              onSpinEnd={finish}
            />
          </div>

          <div className="relative mt-8 flex justify-center gap-3">
            <Button size="lg" onClick={spin} disabled={spinning || pool.length === 0} className="min-w-40">
              <DicesIcon className={cn(spinning && "animate-spin")} /> {spinning ? "Girando…" : result.length > 0 ? "Girar de novo" : "Girar"}
            </Button>
            {(drawnSlugs.length > 0 || result.length > 0) && (
              <Button size="lg" variant="outline" onClick={reset} disabled={spinning} className="border-white/20 bg-transparent text-white hover:bg-white/10">
                <RotateCcwIcon /> Recomeçar
              </Button>
            )}
          </div>
          {pool.length === 0 && <p className="relative mt-4 text-sm text-sumi-300">Marque pelo menos uma kata para girar.</p>}
          {message && <p className="relative mt-4 text-sm text-kin-300">{message}</p>}

          <div className="relative mt-6 min-h-6" aria-live="polite">
            {result.length > 0 && (
              <ul className={cn("grid gap-4 text-left sm:text-center", result.length > 1 && "sm:grid-cols-2")}>
                {result.map((k, i) => (
                  <li key={k.slug} className="animate-fade-up rounded-2xl bg-white/[0.04] p-5 ring-1 ring-white/10" style={{ animationDelay: `${i * 80}ms` }}>
                    {result.length > 1 && <p className="font-mono text-xs text-shu-400">{i + 1}ª</p>}
                    {k.kanji && (
                      <p className="kanji text-3xl text-shu-400" lang="ja">
                        {k.kanji}
                      </p>
                    )}
                    <h2 className="mt-1 font-serif text-3xl font-semibold text-white">{k.name}</h2>
                    <p className="text-sm text-sumi-300">{k.detail}</p>
                    {k.href && (
                      <Link href={k.href} className="mt-3 inline-flex items-center gap-1.5 text-sm text-shu-300 hover:underline">
                        <PlayCircleIcon className="size-4" />
                        {k.hasStepByStep ? "Ver o passo a passo" : "Ver a kata"}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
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
                    <span className="truncate">{k.name}</span>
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

        {tracksDrawn && drawnSlugs.length > 0 && (
          <div className="glass rounded-3xl p-6">
            <h3 className="font-semibold">{mode === "competition" ? "Já apresentadas" : "Já sorteadas"}</h3>
            <ol className="mt-3 flex flex-wrap gap-2 text-sm">
              {drawnSlugs.map((slug, i) => (
                <li key={`${slug}-${i}`} className="rounded-lg bg-muted px-2.5 py-1">
                  <span className="mr-1 font-mono text-xs text-muted-foreground">{i + 1}.</span>
                  {pool.find((k) => k.slug === slug)?.name}
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </div>
  );
}
