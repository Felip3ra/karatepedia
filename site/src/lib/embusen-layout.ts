import { directionAngle, type KataMovement } from "@/domain/katas/kata";

type Placeable = Pick<KataMovement, "number" | "x" | "y" | "facing">;

export interface PlacedMovement {
  readonly number: number;
  /** Posição real no embusen (onde o karateca está). */
  readonly anchor: { readonly x: number; readonly y: number };
  /** Posição do marcador: afastada da âncora quando vários movimentos caem no mesmo ponto. */
  readonly marker: { readonly x: number; readonly y: number };
  /** Direção do olhar, em radianos, a partir da frente do dojo. */
  readonly angle: number;
}

export interface EmbusenLayout {
  readonly width: number;
  readonly height: number;
  readonly start: { readonly x: number; readonly y: number };
  readonly movements: readonly PlacedMovement[];
}

const PADDING = 1;
/** Seno e cosseno diferem na última casa entre o servidor e o navegador; arredondado, o traçado sai igual nos dois. */
export const round = (value: number) => Math.round(value * 1e4) / 1e4;

const SPREAD = 0.26;

/**
 * Converte as coordenadas do embusen (y para a frente do dojo) em coordenadas de SVG (y para baixo)
 * e abre em leque os movimentos que caem no mesmo ponto, para nenhum marcador esconder outro.
 */
export function layoutEmbusen(movements: readonly Placeable[]): EmbusenLayout {
  const xs = movements.map((m) => m.x);
  const ys = movements.map((m) => m.y);
  const minX = Math.min(...xs, 0) - PADDING;
  const maxX = Math.max(...xs, 0) + PADDING;
  const minY = Math.min(...ys, 0) - PADDING;
  const maxY = Math.max(...ys, 0) + PADDING;
  const toSvg = (x: number, y: number) => ({ x: x - minX, y: maxY - y });

  const stacks = new Map<string, number[]>();
  for (const m of movements) {
    const key = `${m.x}|${m.y}`;
    stacks.set(key, [...(stacks.get(key) ?? []), m.number]);
  }

  return {
    width: maxX - minX,
    height: maxY - minY,
    start: toSvg(0, 0),
    movements: movements.map((m) => {
      const anchor = toSvg(m.x, m.y);
      const stack = stacks.get(`${m.x}|${m.y}`)!;
      const index = stack.indexOf(m.number);
      const fan = (index / stack.length) * 2 * Math.PI - Math.PI / 2;
      const marker =
        stack.length === 1 ? anchor : { x: round(anchor.x + Math.cos(fan) * SPREAD), y: round(anchor.y + Math.sin(fan) * SPREAD) };
      return { number: m.number, anchor, marker, angle: (directionAngle(m.facing) * Math.PI) / 180 };
    }),
  };
}
