"use client";

import { RotateCcwIcon } from "lucide-react";
import { useEffect, useState, type PointerEvent } from "react";
import { Button } from "@/components/ui/button";
import { bodyAt, project, type Body, type KataMotion, type Vec3 } from "@/lib/kata-motion";
import { cn } from "@/lib/utils";

const VIEWS = [
  { label: "Costas", angle: 0 },
  { label: "Diagonal", angle: -40 },
  { label: "Lado", angle: -90 },
  { label: "Frente", angle: 180 },
] as const;

/** Boneco que faz a kata, desenhado a partir da sequência cadastrada. Arraste para girar a câmera. */
export function KataFigure({ motion, index, stepMs, label }: { motion: KataMotion; index: number; stepMs: number; label: string }) {
  const [angle, setAngle] = useState<number>(-40);
  const [follow, setFollow] = useState(false);
  const [replays, setReplays] = useState(0);
  const [drag, setDrag] = useState<{ x: number; angle: number } | null>(null);

  const startDrag = (e: PointerEvent<SVGSVGElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDrag({ x: e.clientX, angle });
  };

  return (
    <div className="flex flex-col">
      <MovingFigure
        key={`${index}-${replays}`}
        motion={motion}
        index={index}
        duration={Math.min(1300, stepMs * 0.7)}
        angle={angle}
        follow={follow}
        label={label}
        className={cn("touch-pan-y select-none", drag ? "cursor-grabbing" : "cursor-grab")}
        onPointerDown={startDrag}
        onPointerMove={(e) => drag && setAngle(drag.angle + (e.clientX - drag.x) * 0.7)}
        onPointerUp={() => setDrag(null)}
        onPointerCancel={() => setDrag(null)}
      />
      <div className="flex flex-wrap items-center justify-center gap-2 px-3 pb-3 text-xs">
        <div role="group" aria-label="Câmera" className="inline-flex rounded-lg bg-muted p-0.5">
          {VIEWS.map((v) => (
            <button
              key={v.label}
              type="button"
              onClick={() => setAngle(v.angle)}
              aria-pressed={angle === v.angle}
              className={cn(
                "rounded-md px-2.5 py-1 font-medium transition-colors",
                angle === v.angle ? "bg-background text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {v.label}
            </button>
          ))}
        </div>
        <Button variant={follow ? "secondary" : "ghost"} size="sm" aria-pressed={follow} onClick={() => setFollow(!follow)}>
          Acompanhar giros
        </Button>
        <Button variant="ghost" size="sm" disabled={index === 0} onClick={() => setReplays((n) => n + 1)}>
          <RotateCcwIcon />
          Repetir
        </Button>
      </div>
    </div>
  );
}

type MovingFigureProps = {
  readonly motion: KataMotion;
  readonly index: number;
  readonly duration: number;
  readonly angle: number;
  readonly follow: boolean;
  readonly label: string;
} & Pick<React.SVGProps<SVGSVGElement>, "className" | "onPointerDown" | "onPointerMove" | "onPointerUp" | "onPointerCancel">;

function MovingFigure({ motion, index, duration, angle, follow, label, className, ...svg }: MovingFigureProps) {
  const [t, setT] = useState(index === 0 ? 1 : 0);

  useEffect(() => {
    if (index === 0) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let start: number | null = null;
    let frame = requestAnimationFrame(function tick(now) {
      start ??= now;
      const progress = still ? 1 : Math.min(1, (now - start) / duration);
      setT(progress);
      if (progress < 1) frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
    // A velocidade escolhida vale a partir do próximo movimento, sem recomeçar o atual.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  const body = bodyAt(motion, index, t);
  return (
    <svg viewBox="-1.15 -1.95 2.3 2.45" className={cn("mx-auto max-h-[26rem] w-full", className)} role="img" aria-label={label} {...svg}>
      <Floor body={body} azimuth={follow ? body.yaw + angle : angle} />
      <Karateka body={body} azimuth={follow ? body.yaw + angle : angle} />
    </svg>
  );
}

const CELL = 0.5;

/** O chão anda junto com a câmera, para dar para ver o deslocamento; o kanji marca o lado do shōmen. */
function Floor({ body, azimuth }: { body: Body; azimuth: number }) {
  const { x, y } = body.center;
  const at = (px: number, py: number) => project({ x: px, y: py, z: 0 }, body.center, azimuth);
  const columns = [-2, -1, 0, 1, 2].map((n) => (Math.round(x / CELL) + n) * CELL);
  const rows = [-2, -1, 0, 1, 2].map((n) => (Math.round(y / CELL) + n) * CELL);
  const line = (a: ReturnType<typeof at>, b: ReturnType<typeof at>, key: string) => <line key={key} x1={a.x} y1={a.y} x2={b.x} y2={b.y} />;
  const front = at(x, y + 1);
  const arrow = [at(x, y + 0.62), at(x, y + 0.84)] as const;
  const shadow = at(x, y);
  return (
    <g>
      <g className="stroke-sumi-300 dark:stroke-sumi-700" strokeWidth={0.006}>
        {columns.map((c) => line(at(c, y - 1), at(c, y + 1), `c${c}`))}
        {rows.map((r) => line(at(x - 1, r), at(x + 1, r), `r${r}`))}
      </g>
      <ellipse cx={shadow.x} cy={shadow.y} rx={0.42} ry={0.13} className="fill-black/10 dark:fill-black/40" />
      <line x1={arrow[0].x} y1={arrow[0].y} x2={arrow[1].x} y2={arrow[1].y} className="stroke-shu-500/60" strokeWidth={0.015} />
      <text x={front.x} y={front.y} dy="0.03" textAnchor="middle" fontSize={0.09} className="kanji fill-shu-500" lang="ja">
        正面
      </text>
    </g>
  );
}

const GI = "stroke-[#f7f3ea]";
const SKIN = "stroke-[#d9a47c]";
const EDGE = 0.022;

/** Desenha o corpo do ponto mais distante ao mais próximo. A mão que faz a técnica fica em vermelho. */
function Karateka({ body, azimuth }: { body: Body; azimuth: number }) {
  const at = (p: Vec3) => project(p, body.center, azimuth);
  const parts: { depth: number; node: React.ReactNode }[] = [];

  const bone = (key: string, a: Vec3, b: Vec3, width: number, color: string, nearer = 0) => {
    const [p, q] = [at(a), at(b)];
    const line = { x1: p.x, y1: p.y, x2: q.x, y2: q.y, strokeLinecap: "round" as const };
    parts.push({
      depth: (p.depth + q.depth) / 2 - nearer,
      node: (
        <g key={key}>
          <line {...line} strokeWidth={width + EDGE} className="stroke-sumi-700 dark:stroke-sumi-950" />
          <line {...line} strokeWidth={width} className={color} />
        </g>
      ),
    });
  };

  for (const side of ["left", "right"] as const) {
    const leg = body.legs[side];
    bone(`coxa-${side}`, leg.root, leg.joint, 0.17, GI);
    bone(`pe-${side}`, leg.end, leg.tip, 0.07, SKIN);
    bone(`canela-${side}`, leg.joint, leg.end, 0.13, GI);
    const arm = body.arms[side];
    bone(`braco-${side}`, arm.root, arm.joint, 0.115, GI);
    bone(`mao-${side}`, arm.end, arm.tip, arm.open ? 0.055 : 0.09, body.lead === side ? "stroke-shu-500" : SKIN);
    bone(`antebraco-${side}`, arm.joint, arm.end, 0.095, GI);
  }

  const torso = [body.arms.left.root, body.arms.right.root, body.legs.right.root, body.legs.left.root].map(at);
  const outline = `M${torso.map((p) => `${p.x} ${p.y}`).join("L")}Z`;
  const [beltLeft, beltRight] = [body.legs.left.root, body.legs.right.root].map((p) => at({ ...p, z: p.z + 0.08 }));
  parts.push({
    depth: torso.reduce((sum, p) => sum + p.depth, 0) / 4,
    node: (
      <g key="tronco" strokeLinejoin="round" strokeLinecap="round">
        <path d={outline} strokeWidth={0.17 + EDGE} className="fill-sumi-700 stroke-sumi-700 dark:fill-sumi-950 dark:stroke-sumi-950" />
        <path d={outline} strokeWidth={0.17} className={cn("fill-[#f7f3ea]", GI)} />
        <line x1={beltLeft.x - 0.07} y1={beltLeft.y} x2={beltRight.x + 0.07} y2={beltRight.y} strokeWidth={0.05} className="stroke-sumi-900" />
      </g>
    ),
  });

  const look = { x: Math.sin((body.yaw * Math.PI) / 180), y: Math.cos((body.yaw * Math.PI) / 180) };
  const right = { x: look.y, y: -look.x };
  const onHead = (forward: number, side: number, up: number) =>
    at({ x: body.head.x + look.x * forward + right.x * side, y: body.head.y + look.y * forward + right.y * side, z: body.head.z + up });
  const head = at(body.head);
  const hair = onHead(-0.03, 0, 0.025);
  const eyes = [onHead(0.105, -0.04, 0.01), onHead(0.105, 0.04, 0.01)].filter((e) => e.depth < head.depth - 0.03);
  const hairInFront = hair.depth < head.depth;
  const hairNode = <circle cx={hair.x} cy={hair.y} r={0.112} className="fill-sumi-800 dark:fill-[#5a4c40]" />;
  parts.push({
    depth: head.depth - 0.05,
    node: (
      <g key="cabeca">
        {!hairInFront && hairNode}
        <circle cx={head.x} cy={head.y} r={0.105} className="fill-[#d9a47c] stroke-sumi-700 dark:stroke-sumi-950" strokeWidth={EDGE / 2} />
        {hairInFront && hairNode}
        {eyes.map((e, i) => (
          <circle key={i} cx={e.x} cy={e.y} r={0.012} className="fill-sumi-900" />
        ))}
      </g>
    ),
  });

  return <g>{parts.sort((a, b) => b.depth - a.depth).map((p) => p.node)}</g>;
}
