"use client";

import { polar, sliceAngle, slicePath } from "@/lib/wheel";
import { cn } from "@/lib/utils";

export interface WheelSlice {
  readonly key: string;
  readonly label: string;
  /** Já saiu nesta rodada (modos sem repetição): aparece apagada. */
  readonly dimmed?: boolean;
}

interface RouletteWheelProps {
  readonly slices: readonly WheelSlice[];
  readonly rotation: number;
  readonly durationMs: number;
  /** Fatia vencedora, destacada quando a roda para. */
  readonly winner: string | null;
  readonly onSpinEnd: () => void;
}

const R = 190;
const LABEL_MAX = 18;

/**
 * Cores das fatias: vermelho shu e sumi alternados (com dois tons cada), como o resto do site.
 * Com número ímpar de fatias, a última é dourada para não encostar na primeira com a mesma cor.
 */
function sliceFill(index: number, count: number) {
  if (count % 2 === 1 && count > 1 && index === count - 1) return "var(--color-kin-500)";
  const tone = Math.floor(index / 2) % 2;
  return index % 2 === 0 ? (tone ? "var(--color-shu-700)" : "var(--color-shu-500)") : tone ? "var(--color-sumi-700)" : "var(--color-sumi-800)";
}

function fontSize(count: number) {
  if (count <= 8) return 15;
  if (count <= 16) return 12.5;
  if (count <= 28) return 10;
  if (count <= 45) return 8;
  return 6.5;
}

const short = (label: string) => (label.length > LABEL_MAX ? `${label.slice(0, LABEL_MAX - 1)}…` : label);

/** A roda: as fatias giram juntas; o ponteiro fica parado no topo. O sorteio já foi feito antes de girar. */
export function RouletteWheel({ slices, rotation, durationMs, winner, onSpinEnd }: RouletteWheelProps) {
  const count = slices.length;
  const a = count ? sliceAngle(count) : 360;
  const size = fontSize(count);

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[26rem]">
      <svg viewBox="-210 -210 420 420" className="size-full drop-shadow-[0_18px_40px_rgba(0,0,0,0.45)]" role="img" aria-label={`Roleta com ${count} katas`}>
        <circle r={205} fill="var(--color-kin-400)" opacity={0.9} />
        <circle r={198} fill="var(--color-sumi-900)" />
        <g
          style={{
            transform: `rotate(${rotation}deg)`,
            transition: durationMs ? `transform ${durationMs}ms cubic-bezier(0.15, 0.7, 0.12, 1)` : "none",
          }}
          onTransitionEnd={(e) => e.target === e.currentTarget && onSpinEnd()}
        >
          {count === 0 ? (
            <circle r={R} fill="var(--color-sumi-800)" />
          ) : (
            slices.map((s, i) => {
              const mid = (i + 0.5) * a;
              const [x, y] = polar(R * 0.58, mid);
              const isWinner = winner === s.key;
              return (
                <g key={s.key}>
                  <path
                    d={slicePath(i, count, R)}
                    fill={sliceFill(i, count)}
                    stroke="var(--color-sumi-900)"
                    strokeWidth={count > 40 ? 0.5 : 1.2}
                    className={cn("transition-opacity duration-500", s.dimmed && !isWinner && "opacity-35")}
                  />
                  {isWinner && <path d={slicePath(i, count, R)} fill="var(--color-kin-300)" opacity={0.35} />}
                  <text
                    x={x}
                    y={y}
                    transform={`rotate(${mid - 90} ${x} ${y})`}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={size}
                    fontWeight={600}
                    fill="#fffaf0"
                    className={cn("select-none", s.dimmed && !isWinner && "opacity-50")}
                  >
                    {short(s.label)}
                  </text>
                </g>
              );
            })
          )}
          {/* Pinos na borda, como numa roleta de verdade. */}
          {count > 0 &&
            count <= 60 &&
            slices.map((s, i) => {
              const [x, y] = polar(R + 3, i * a);
              return <circle key={`pin-${s.key}`} cx={x} cy={y} r={2.6} fill="var(--color-kin-300)" />;
            })}
        </g>
        {/* Miolo com o kanji 輪 (roda). */}
        <circle r={34} fill="var(--color-sumi-900)" stroke="var(--color-kin-400)" strokeWidth={3} />
        <text y={2} textAnchor="middle" dominantBaseline="central" fontSize={30} fill="var(--color-shu-400)" lang="ja" className="kanji select-none">
          輪
        </text>
      </svg>
      {/* Ponteiro fixo no topo. */}
      <svg viewBox="0 0 40 48" aria-hidden className="absolute left-1/2 top-[-0.4rem] w-9 -translate-x-1/2 drop-shadow-md">
        <path d="M20 46 L4 8 A16 16 0 0 1 36 8 Z" fill="var(--color-washi-50)" stroke="var(--color-sumi-900)" strokeWidth={2.5} />
        <circle cx={20} cy={14} r={5} fill="var(--color-shu-500)" />
      </svg>
    </div>
  );
}
