import { directionAngle, type KataMovement } from "@/domain/katas/kata";

const PADDING = 1;

/**
 * Embusen: o traçado da kata visto de cima. Cada ponto é um movimento, a seta mostra para onde o
 * karateca olha e os pontos vermelhos marcam o kiai. A frente do dojo (norte) fica no alto.
 */
export function EmbusenDiagram({ movements }: { movements: readonly Pick<KataMovement, "number" | "x" | "y" | "facing" | "isKiai">[] }) {
  if (movements.length === 0) return null;

  const xs = movements.map((m) => m.x);
  const ys = movements.map((m) => m.y);
  const minX = Math.min(...xs, 0) - PADDING;
  const maxX = Math.max(...xs, 0) + PADDING;
  const minY = Math.min(...ys, 0) - PADDING;
  const maxY = Math.max(...ys, 0) + PADDING;
  const width = maxX - minX;
  const height = maxY - minY;
  // y cresce para a frente do dojo; no SVG cresce para baixo.
  const point = (m: { x: number; y: number }) => ({ cx: m.x - minX, cy: maxY - m.y });
  const path = [{ x: 0, y: 0 }, ...movements].map((m, i) => `${i === 0 ? "M" : "L"}${point(m).cx} ${point(m).cy}`).join(" ");

  return (
    <figure className="glass rounded-2xl p-4">
      <svg viewBox={`0 0 ${width} ${height}`} className="mx-auto max-h-[26rem] w-full" role="img" aria-label="Embusen: traçado da kata visto de cima">
        <defs>
          <marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
            <path d="M0 0L10 5L0 10z" className="fill-sumi-400" />
          </marker>
        </defs>
        <path d={path} fill="none" className="stroke-sumi-300 dark:stroke-sumi-600" strokeWidth={0.05} strokeDasharray="0.12 0.1" />
        <circle {...point({ x: 0, y: 0 })} r={0.14} className="fill-none stroke-shu-500" strokeWidth={0.05} />
        {movements.map((m) => {
          const { cx, cy } = point(m);
          const angle = (directionAngle(m.facing) * Math.PI) / 180;
          return (
            <g key={m.number}>
              <line
                x1={cx}
                y1={cy}
                x2={cx + Math.sin(angle) * 0.32}
                y2={cy - Math.cos(angle) * 0.32}
                className="stroke-sumi-400"
                strokeWidth={0.04}
                markerEnd="url(#arrow)"
              />
              <circle cx={cx} cy={cy} r={0.17} className={m.isKiai ? "fill-shu-500" : "fill-sumi-800 dark:fill-washi-100"} />
              <text
                x={cx}
                y={cy}
                dy="0.06"
                textAnchor="middle"
                fontSize={0.16}
                fontWeight={700}
                className={m.isKiai ? "fill-white" : "fill-washi-50 dark:fill-sumi-900"}
              >
                {m.number}
              </text>
            </g>
          );
        })}
      </svg>
      <figcaption className="mt-3 flex flex-wrap items-center justify-center gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full border-2 border-shu-500" /> Início</span>
        <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-shu-500" /> Kiai</span>
        <span>Frente do dojo no alto</span>
      </figcaption>
    </figure>
  );
}
