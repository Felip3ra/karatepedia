/**
 * Geometria da roda da roleta. A fatia i ocupa [i·a, (i+1)·a) graus, no sentido horário a partir do topo,
 * onde fica o ponteiro. Girar a roda R graus leva o centro da fatia para (centro + R).
 */
export const sliceAngle = (count: number) => 360 / count;

/** Ponto na borda, em coordenadas SVG centradas em (0,0), para um ângulo medido do topo no sentido horário. */
export function polar(radius: number, degrees: number): [number, number] {
  const rad = ((degrees - 90) * Math.PI) / 180;
  return [radius * Math.cos(rad), radius * Math.sin(rad)];
}

/** Caminho SVG de uma fatia. Com uma só fatia, um círculo inteiro. */
export function slicePath(index: number, count: number, radius: number): string {
  if (count === 1) return `M 0 ${-radius} A ${radius} ${radius} 0 1 1 0 ${radius} A ${radius} ${radius} 0 1 1 0 ${-radius} Z`;
  const a = sliceAngle(count);
  const [x1, y1] = polar(radius, index * a);
  const [x2, y2] = polar(radius, (index + 1) * a);
  return `M 0 0 L ${x1} ${y1} A ${radius} ${radius} 0 ${a > 180 ? 1 : 0} 1 ${x2} ${y2} Z`;
}

/**
 * A rotação final para a fatia `index` parar sob o ponteiro, sempre girando para a frente:
 * pelo menos `turns` voltas completas a partir de `current`, com um desvio dentro da fatia
 * (`offset` entre −0,5 e 0,5) para não parar sempre no meio.
 */
export function targetRotation(current: number, index: number, count: number, turns: number, offset = 0): number {
  const a = sliceAngle(count);
  const center = (index + 0.5 + offset * 0.8) * a;
  const wanted = (((-center % 360) + 360) % 360);
  const base = current + turns * 360;
  const now = ((base % 360) + 360) % 360;
  return base + ((wanted - now + 360) % 360);
}

/** Qual fatia está sob o ponteiro com a roda girada `rotation` graus. */
export function sliceAtPointer(rotation: number, count: number): number {
  const angle = (((-rotation % 360) + 360) % 360);
  return Math.floor(angle / sliceAngle(count)) % count;
}
