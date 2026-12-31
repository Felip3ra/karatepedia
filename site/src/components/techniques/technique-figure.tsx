"use client";

import { PauseIcon, PlayIcon, TurtleIcon } from "lucide-react";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { KataFigure, movementMs } from "@/components/katas/kata-figure";
import { Button } from "@/components/ui/button";
import { paceOf } from "@/lib/kata-motion";
import { demosOf } from "@/lib/technique-demos";
import { cn } from "@/lib/utils";

const STEP_MS = 1600;
/** Quanto tempo a posição fica parada depois do golpe e, mais curto, na preparação e na volta ao yoi. */
const HOLD_MS = 900;
const PASS_MS = 250;
const SLOW = 3;

const REDUCED = "(prefers-reduced-motion: reduce)";
const subscribeReduced = (notify: () => void) => {
  const query = window.matchMedia(REDUCED);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
};

/** O boneco repetindo a técnica dos dois lados, com câmera lenta. Só toca enquanto está na tela. */
export function TechniqueFigure({ slug, name }: { slug: string; name: string }) {
  const demos = useMemo(() => demosOf(slug), [slug]);
  const [variant, setVariant] = useState(0);
  const [index, setIndex] = useState(0);
  // Quem pediu menos movimento começa com o boneco parado.
  const reduced = useSyncExternalStore(subscribeReduced, () => window.matchMedia(REDUCED).matches, () => false);
  const [choice, setChoice] = useState<boolean | null>(null);
  const paused = choice ?? reduced;
  const [slow, setSlow] = useState(false);
  const [visible, setVisible] = useState(false);
  const [seen, setSeen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!box.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting);
        // O modelo só é baixado quando o boneco chega perto da tela, e fica.
        if (entry.isIntersecting) setSeen(true);
      },
      { rootMargin: "80px" },
    );
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);

  const demo = demos[variant];
  const slowdown = slow ? SLOW : 1;
  const playing = visible && !paused;

  useEffect(() => {
    if (!playing || !demo) return;
    const hold = demo.limbs[index] ? HOLD_MS : PASS_MS;
    const moving = index === 0 ? 400 : movementMs(STEP_MS, paceOf(demo.motion, index)) * slowdown;
    // A última posição já é o yoi do começo: a repetição segue direto para o primeiro movimento.
    const timer = setTimeout(() => setIndex((i) => (i + 1 < demo.motion.length ? i + 1 : 1)), moving + hold);
    return () => clearTimeout(timer);
  }, [playing, demo, index, slowdown]);

  if (!demo) return null;
  const limb = demo.limbs[index];

  return (
    <figure ref={box} className="glass overflow-hidden rounded-2xl pt-3" aria-label={`Boneco mostrando ${name}`}>
      {demos.length > 1 && (
        <div role="group" aria-label="Forma da técnica" className="flex flex-wrap justify-center gap-1.5 px-4 pb-2 text-xs">
          {demos.map((d, i) => (
            <button
              key={d.label}
              type="button"
              aria-pressed={i === variant}
              onClick={() => {
                setVariant(i);
                setIndex(0);
              }}
              className={cn(
                "rounded-full border px-3 py-1 font-medium transition-colors",
                i === variant ? "border-shu-500 bg-shu-500 text-white" : "border-border text-muted-foreground hover:text-foreground",
              )}
            >
              {d.label}
            </button>
          ))}
        </div>
      )}
      <div className="relative min-h-[25rem] sm:min-h-[30rem]">
        {seen && (
          <KataFigure
            motion={demo.motion}
            index={index}
            stepMs={STEP_MS}
            slowdown={slowdown}
            initialAngle={140}
            looping
            label={`Boneco fazendo ${name}${limb ? `, ${limb}` : ""}`}
          />
        )}
        {limb && <span className="pointer-events-none absolute left-4 top-2 rounded-full bg-background/80 px-2.5 py-1 text-xs font-medium">{limb[0].toUpperCase() + limb.slice(1)}</span>}
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2 border-t border-border/60 px-4 py-3">
        <Button size="sm" onClick={() => setChoice(!paused)}>
          {paused ? <PlayIcon /> : <PauseIcon />}
          {paused ? "Tocar" : "Pausar"}
        </Button>
        <Button size="sm" variant={slow ? "secondary" : "ghost"} aria-pressed={slow} onClick={() => setSlow(!slow)}>
          <TurtleIcon />
          Câmera lenta
        </Button>
      </div>
      <figcaption className="px-4 pb-4 text-center text-[0.7rem] text-muted-foreground">
        Arraste para girar. Modelo simplificado e ainda sem revisão: para os detalhes, siga o seu sensei.
      </figcaption>
    </figure>
  );
}
