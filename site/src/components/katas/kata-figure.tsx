"use client";

import { RotateCcwIcon } from "lucide-react";
import { useEffect, useRef, useState, type ComponentProps, type PointerEvent } from "react";
import { Button } from "@/components/ui/button";
import { Life, REST_SECONDS } from "@/lib/kata-life";
import { bodyAt, paceOf, type KataMotion } from "@/lib/kata-motion";
import type { KataScene } from "@/lib/kata-scene";
import { cn } from "@/lib/utils";
import { FlatFigure } from "./kata-figure-flat";

const VIEWS = [
  { label: "Costas", angle: 0 },
  { label: "Diagonal", angle: -40 },
  { label: "Lado", angle: -90 },
  { label: "Frente", angle: 180 },
] as const;

/** O karateca, o boneco de formas simples e o desenho plano: cada um cobre a falha do anterior. */
type Model = "karateca" | "simples" | "plano";

/** Quanto dura a animação de um movimento, dentro do tempo entre um e outro. O ritmo vem de `paceOf`. */
export const movementMs = (stepMs: number, pace = 1) => Math.min(1300, stepMs * 0.7) * pace;

interface KataFigureProps {
  readonly motion: KataMotion;
  readonly index: number;
  readonly stepMs: number;
  readonly label: string;
  /** Câmera lenta: quantas vezes mais demorado que o normal. */
  readonly slowdown?: number;
  readonly initialAngle?: number;
  /** Quem chama já repete o movimento: o botão de repetir some. */
  readonly looping?: boolean;
}

/** Boneco que faz a kata, montado a partir da sequência cadastrada. Arraste para girar a câmera. */
export function KataFigure({ motion, index, stepMs, label, slowdown = 1, initialAngle = -40, looping = false }: KataFigureProps) {
  const [model, setModel] = useState<Model>("karateca");
  const [angle, setAngle] = useState<number>(initialAngle);
  const [follow, setFollow] = useState(false);
  const [replays, setReplays] = useState(0);
  const [drag, setDrag] = useState<{ x: number; angle: number } | null>(null);

  const figure = {
    motion,
    index,
    angle,
    follow,
    label,
    duration: movementMs(stepMs, paceOf(motion, index)) * slowdown,
    className: cn("touch-pan-y select-none", drag ? "cursor-grabbing" : "cursor-grab"),
  };
  const pointer = {
    onPointerDown: (e: PointerEvent) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      setDrag({ x: e.clientX, angle });
    },
    onPointerMove: (e: PointerEvent) => drag && setAngle(drag.angle + (e.clientX - drag.x) * 0.7),
    onPointerUp: () => setDrag(null),
    onPointerCancel: () => setDrag(null),
  };

  return (
    <div className="flex flex-col">
      {model === "plano" ? (
        <FlatFigure key={`${index}-${replays}`} {...figure} {...pointer} />
      ) : (
        <Figure3d
          key={model}
          {...figure}
          {...pointer}
          realistic={model === "karateca"}
          replays={replays}
          dragging={drag !== null}
          onUnavailable={() => setModel(model === "karateca" ? "simples" : "plano")}
        />
      )}
      <div className="flex flex-wrap items-center justify-center gap-2 px-3 py-3 text-xs">
        <div role="group" aria-label="Câmera" className="inline-flex rounded-lg bg-muted p-0.5">
          {VIEWS.map((view) => (
            <button
              key={view.label}
              type="button"
              onClick={() => setAngle(view.angle)}
              aria-pressed={angle === view.angle}
              className={cn(
                "rounded-md px-2.5 py-1 font-medium transition-colors",
                angle === view.angle ? "bg-background text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {view.label}
            </button>
          ))}
        </div>
        <Button variant={follow ? "secondary" : "ghost"} size="sm" aria-pressed={follow} onClick={() => setFollow(!follow)}>
          Acompanhar giros
        </Button>
        {!looping && (
          <Button variant="ghost" size="sm" disabled={index === 0} onClick={() => setReplays((n) => n + 1)}>
            <RotateCcwIcon />
            Repetir
          </Button>
        )}
      </div>
    </div>
  );
}

type Figure3dProps = {
  /** O karateca de corpo inteiro, no lugar do boneco de formas simples. */
  readonly realistic: boolean;
  readonly motion: KataMotion;
  readonly index: number;
  readonly replays: number;
  readonly duration: number;
  readonly angle: number;
  readonly follow: boolean;
  readonly dragging: boolean;
  readonly label: string;
  /** O modelo não carregou ou o aparelho não tem WebGL: quem chama mostra uma versão mais simples. */
  readonly onUnavailable: () => void;
} & Pick<ComponentProps<"div">, "className" | "onPointerDown" | "onPointerMove" | "onPointerUp" | "onPointerCancel">;

function Figure3d({ realistic, motion, index, replays, duration, angle, follow, dragging, label, onUnavailable, className, ...pointer }: Figure3dProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const clock = useRef<{ step: string; start: number | null; camera: number | null }>({ step: "", start: null, camera: null });
  const life = useRef<Life | null>(null);
  const unavailable = useRef(onUnavailable);
  const [scene, setScene] = useState<KataScene | null>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  // A biblioteca 3D só é baixada nas katas que têm boneco.
  useEffect(() => {
    let created: KataScene | null = null;
    let cancelled = false;
    Promise.all([import("@/lib/kata-scene"), realistic ? import("@/lib/kata-karateca").then((m) => m.loadKarateca()) : undefined])
      .then(([{ createKataScene }, karateca]) => {
        if (cancelled || !canvas.current) return;
        created = createKataScene(canvas.current, karateca);
        if (realistic) life.current = new Life();
        setScene(created);
      })
      .catch(() => !cancelled && unavailable.current());
    return () => {
      cancelled = true;
      created?.dispose();
    };
  }, [realistic]);

  useEffect(() => {
    if (!canvas.current) return;
    const observer = new ResizeObserver(([entry]) => setSize({ width: entry.contentRect.width, height: entry.contentRect.height }));
    observer.observe(canvas.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!scene || size.width === 0) return;
    scene.resize(size.width, size.height);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const state = clock.current;
    const step = `${index}-${replays}`;
    if (state.step !== step) Object.assign(state, { step, start: null });

    let frame = requestAnimationFrame(function tick(now) {
      state.start ??= now;
      const t = index === 0 || still ? 1 : Math.min(1, (now - state.start) / duration);
      const seconds = (now - state.start) / 1000;
      const body = life.current && !still ? life.current.at(motion, index, t, duration, seconds, now) : bodyAt(motion, index, t);
      const breathing = life.current !== null && !still && seconds < REST_SECONDS;
      const target = follow ? body.yaw + angle : angle;
      // A câmera desliza até o ângulo escolhido, pelo caminho mais curto.
      const away = state.camera === null ? 0 : ((((target - state.camera) % 360) + 540) % 360) - 180;
      const settled = state.camera === null || dragging || still || Math.abs(away) < 0.2;
      state.camera = settled ? target : state.camera! + away * 0.14;
      const moving = scene.draw(body, state.camera, still ? undefined : now);
      if (t < 1 || !settled || moving || breathing) frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [scene, size, motion, index, replays, duration, angle, follow, dragging]);

  return (
    <div className={cn("relative h-[22rem] sm:h-[27rem]", className)} role="img" aria-label={label} {...pointer}>
      <canvas ref={canvas} className="absolute inset-0 size-full" />
      {!scene && <p className="absolute inset-0 grid place-items-center text-sm text-muted-foreground">Carregando o boneco…</p>}
    </div>
  );
}
