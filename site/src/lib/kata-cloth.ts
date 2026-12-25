import * as THREE from "three";

/**
 * Tecido do kimono. Cada ponto da malha quer ficar onde o corpo o leva, mas tem folga: ele tem peso, inércia, não
 * estica e não entra no corpo. É isso que forma as pregas e faz a manga estalar no fim do golpe.
 */
export interface Capsule {
  readonly from: THREE.Vector3;
  readonly to: THREE.Vector3;
  /** Raio no começo e no fim. */
  readonly radius: readonly [number, number];
}

/** A malha em repouso, já em números comuns. */
export interface ClothRest {
  readonly position: Float32Array;
  readonly below: Float32Array;
  readonly normal: Float32Array;
  readonly joints: Float32Array;
  readonly weights: Float32Array;
}

const GRAVITY = -9;
const STEP = 1 / 120;
const SOLVES = 4;
const MARGIN = 0.005;
/** O tecido descansa sobre o piso. */
const FLOOR = 0.008;
/** Quanto da distância em repouso o que pende solto conserva, no mínimo. */
const OPEN = 0.86;
/** A ponta da faixa fica ao menos a esta distância do casaco. */
const OVER = 0.012;

export class Cloth {
  readonly count: number;
  /** Onde cada ponto está. */
  readonly position: Float32Array;
  private readonly previous: Float32Array;
  /** Onde o corpo levaria cada ponto, e a superfície do corpo por baixo dele. */
  private readonly target: Float32Array;
  private readonly start: Float32Array;
  private readonly below: Float32Array;
  private readonly outward: Float32Array;
  private readonly slack: Float32Array;
  private readonly free: Uint8Array;
  /** Os pontos da saia do casaco e das pontas da faixa, que caem por cima das pernas. */
  private readonly loose: Uint16Array;
  private readonly links: Uint16Array;
  /** Comprimento de cada ligação em repouso, ao quadrado. */
  private readonly lengths: Float32Array;
  /** As ligações vêm em ordem: a trama, as diagonais as que resistem à dobra e as que mantêm aberto o que pende solto. Aqui, onde cada grupo termina. */
  private readonly groups: readonly [number, number, number, number];
  private settled = false;
  /** Velocidade média dos pontos, em metros por segundo. */
  speed = 0;

  constructor(private readonly geometry: THREE.BufferGeometry) {
    const at = geometry.getAttribute("position");
    this.count = at.count;
    const loose = geometry.getAttribute("_loose");
    const array = () => new Float32Array(this.count * 3);
    [this.position, this.previous, this.target, this.start, this.below, this.outward] = [array(), array(), array(), array(), array(), array()];
    this.slack = Float32Array.from({ length: this.count }, (_, i) => loose.getX(i));
    this.free = Uint8Array.from({ length: this.count }, (_, i) => loose.getY(i));
    this.loose = Uint16Array.from([...this.free.keys()].filter((i) => this.free[i]));

    const kinds: [number, number][][] = [[], [], [], []];
    const known = new Set<number>();
    const link = (a: number, b: number, kind: number) => {
      const key = Math.min(a, b) * 65536 + Math.max(a, b);
      if (a === b || known.has(key)) return;
      known.add(key);
      kinds[kind].push([a, b]);
    };
    const index = geometry.getIndex()!;
    const neighbours = Array.from({ length: this.count }, () => new Set<number>());
    for (let i = 0; i < index.count; i += 6) {
      // Dois triângulos seguidos formam uma face: a, b, c, d.
      const face = [index.getX(i), index.getX(i + 1), index.getX(i + 2), index.getX(i + 5)];
      face.forEach((a, k) => {
        const b = face[(k + 1) % 4];
        link(a, b, 0);
        neighbours[a].add(b);
        neighbours[b].add(a);
      });
      link(face[0], face[2], 1);
      link(face[1], face[3], 1);
    }
    // Um pouco de resistência à dobra: liga cada ponto ao que está dois adiante, em linha.
    const [p, q, r] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
    neighbours.forEach((near, i) => {
      p.fromBufferAttribute(at, i);
      const list = [...near];
      for (const a of list) {
        for (const b of list) {
          if (a >= b) continue;
          q.fromBufferAttribute(at, a).sub(p).normalize();
          r.fromBufferAttribute(at, b).sub(p).normalize();
          if (q.dot(r) < -0.8) link(a, b, 2);
        }
      }
    });
    // A aba do casaco e as pontas da faixa não podem se dobrar sobre si mesmas: cada ponto guarda distância dos que estão acima.
    for (const i of this.loose) {
      const above = [i];
      for (;;) {
        const last = above[above.length - 1];
        const next = [...neighbours[last]].reduce((best, j) => (at.getY(j) > at.getY(best) ? j : best), last);
        if (next === last || at.getY(next) - at.getY(last) < 0.004) break;
        above.push(next);
        if (!this.free[next]) break;
      }
      for (const j of new Set([above[4], above[8], above[above.length - 1]])) if (j !== undefined && j !== i) link(i, j, 3);
    }
    const all = kinds.flat();
    const ends = kinds.map((_, k) => kinds.slice(0, k + 1).flat().length);
    this.groups = [ends[0], ends[1], ends[2], ends[3]];
    this.links = Uint16Array.from(all.flat());
    this.lengths = Float32Array.from(all, ([a, b], c) => p.fromBufferAttribute(at, a).distanceToSquared(q.fromBufferAttribute(at, b)) * (c < ends[2] ? 1 : OPEN ** 2));
  }

  // Os laços abaixo rodam centenas de milhares de vezes por quadro: por isso usam só números soltos, sem criar objetos.

  /** Leva a malha de repouso para a pose atual. */
  private skin(matrices: readonly THREE.Matrix4[]) {
    const { position: at, below: under, normal, joints, weights } = this.geometry.userData as ClothRest;
    const { target, below, outward } = this;
    for (let i = 0; i < this.count; i++) {
      const o = i * 3;
      const x = at[o], y = at[o + 1], z = at[o + 2];
      const bx = under[o], by = under[o + 1], bz = under[o + 2];
      const nx = normal[o], ny = normal[o + 1], nz = normal[o + 2];
      let tx = 0, ty = 0, tz = 0, cx = 0, cy = 0, cz = 0, ox = 0, oy = 0, oz = 0;
      for (let k = i * 4; k < i * 4 + 4; k++) {
        const w = weights[k];
        if (w === 0) continue;
        const e = matrices[joints[k]].elements;
        tx += w * (e[0] * x + e[4] * y + e[8] * z + e[12]);
        ty += w * (e[1] * x + e[5] * y + e[9] * z + e[13]);
        tz += w * (e[2] * x + e[6] * y + e[10] * z + e[14]);
        cx += w * (e[0] * bx + e[4] * by + e[8] * bz + e[12]);
        cy += w * (e[1] * bx + e[5] * by + e[9] * bz + e[13]);
        cz += w * (e[2] * bx + e[6] * by + e[10] * bz + e[14]);
        ox += w * (e[0] * nx + e[4] * ny + e[8] * nz);
        oy += w * (e[1] * nx + e[5] * ny + e[9] * nz);
        oz += w * (e[2] * nx + e[6] * ny + e[10] * nz);
      }
      const n = Math.sqrt(ox * ox + oy * oy + oz * oz) || 1;
      target[o] = tx;
      target[o + 1] = ty;
      target[o + 2] = tz;
      below[o] = cx;
      below[o + 1] = cy;
      below[o + 2] = cz;
      outward[o] = ox / n;
      outward[o + 1] = oy / n;
      outward[o + 2] = oz / n;
    }
  }

  private solve(dt: number, k: number, obstacles: readonly Capsule[]) {
    const { position: p, previous: q } = this;
    const drag = Math.exp(-3.2 * dt);
    const fall = GRAVITY * dt * dt;
    for (let i = 0; i < p.length; i += 3) {
      const x = p[i], y = p[i + 1], z = p[i + 2];
      p[i] = x + (x - q[i]) * drag;
      p[i + 1] = y + (y - q[i + 1]) * drag + fall;
      p[i + 2] = z + (z - q[i + 2]) * drag;
      q[i] = x;
      q[i + 1] = y;
      q[i + 2] = z;
    }
    for (let n = 0; n < SOLVES; n++) {
      this.hold(0, this.groups[0], 1, 0.4);
      if (n === 1) this.hold(this.groups[0], this.groups[1], 0.6, 0.2);
      if (n === 2) this.hold(this.groups[1], this.groups[2], 0.25, 0.25);
      this.hold(this.groups[2], this.groups[3], 0, 0.8);
      if (n === SOLVES - 1) for (const i of this.loose) this.avoid(i * 3, obstacles);
      this.follow(k);
    }
  }

  /** Puxa os pontos ligados de volta à distância certa: `pull` quando esticaram e `press` quando amassaram. */
  private hold(from: number, to: number, pull: number, press: number) {
    const { position: p, links, lengths } = this;
    for (let c = from; c < to; c++) {
      const a = links[c * 2] * 3, b = links[c * 2 + 1] * 3;
      const dx = p[b] - p[a], dy = p[b + 1] - p[a + 1], dz = p[b + 2] - p[a + 2];
      const d = dx * dx + dy * dy + dz * dz, rest = lengths[c];
      // Aproximação sem raiz quadrada, boa enquanto a distância não foge muito do repouso.
      const move = (0.5 - rest / (d + rest)) * (d > rest ? pull : press);
      p[a] += dx * move;
      p[a + 1] += dy * move;
      p[a + 2] += dz * move;
      p[b] -= dx * move;
      p[b + 1] -= dy * move;
      p[b + 2] -= dz * move;
    }
  }

  /** Não deixa o tecido se afastar do corpo mais que a folga nem entrar nele. `k` é o avanço dentro do quadro. */
  private follow(k: number) {
    const { position: p, target, start, below, outward, slack, free } = this;
    for (let i = 0; i < this.count; i++) {
      const o = i * 3;
      // O destino anda junto com o corpo dentro do quadro, sem saltos.
      const late = 1 - k;
      const lx = (start[o] - target[o]) * late, ly = (start[o + 1] - target[o + 1]) * late, lz = (start[o + 2] - target[o + 2]) * late;
      const tx = target[o] + lx, ty = target[o + 1] + ly, tz = target[o + 2] + lz;
      const dx = p[o] - tx, dy = p[o + 1] - ty, dz = p[o + 2] - tz;
      const d2 = dx * dx + dy * dy + dz * dz;
      const most = slack[i];
      if (d2 > most * most) {
        const s = most / Math.sqrt(d2);
        p[o] = tx + dx * s;
        p[o + 1] = ty + dy * s;
        p[o + 2] = tz + dz * s;
      }
      if (p[o + 1] < FLOOR) p[o + 1] = FLOOR;
      if (free[i]) continue;
      const away = (p[o] - below[o] - lx) * outward[o] + (p[o + 1] - below[o + 1] - ly) * outward[o + 1] + (p[o + 2] - below[o + 2] - lz) * outward[o + 2];
      if (away < MARGIN) {
        const push = MARGIN - away;
        p[o] += outward[o] * push;
        p[o + 1] += outward[o + 1] * push;
        p[o + 2] += outward[o + 2] * push;
      }
    }
  }

  /** Tira um ponto de dentro das coxas, sempre para o lado de fora do tecido: assim a aba cai por cima da perna que sobe. */
  private avoid(o: number, obstacles: readonly Capsule[]) {
    const { position: p, outward: n } = this;
    for (const { from, to, radius } of obstacles) {
      const ax = to.x - from.x, ay = to.y - from.y, az = to.z - from.z;
      const dx = p[o] - from.x, dy = p[o + 1] - from.y, dz = p[o + 2] - from.z;
      const t = Math.max(0, Math.min(1, (dx * ax + dy * ay + dz * az) / (ax * ax + ay * ay + az * az)));
      const ex = dx - ax * t, ey = dy - ay * t, ez = dz - az * t;
      const d2 = ex * ex + ey * ey + ez * ez;
      const r = radius[0] + (radius[1] - radius[0]) * t;
      if (d2 >= r * r) continue;
      // A parte da normal que é perpendicular à perna.
      const s = (n[o] * ax + n[o + 1] * ay + n[o + 2] * az) / (ax * ax + ay * ay + az * az);
      const nx = n[o] - ax * s, ny = n[o + 1] - ay * s, nz = n[o + 2] - az * s;
      const nn = nx * nx + ny * ny + nz * nz;
      if (nn > 0.1) {
        const along = ex * nx + ey * ny + ez * nz;
        const push = (-along + Math.sqrt(along * along + nn * (r * r - d2))) / nn;
        p[o] += nx * push;
        p[o + 1] += ny * push;
        p[o + 2] += nz * push;
      } else {
        const push = r / (Math.sqrt(d2) + 1e-9) - 1;
        p[o] += ex * push;
        p[o + 1] += ey * push;
        p[o + 2] += ez * push;
      }
    }
  }

  /** Com `seconds` 0, o tecido aparece já assentado na pose. Com `light`, faz metade das contas, para aparelhos lentos. */
  update(matrices: readonly THREE.Matrix4[], obstacles: readonly Capsule[], seconds: number, light = false) {
    this.start.set(this.target);
    this.skin(matrices);
    if (seconds === 0 || !this.settled) {
      this.start.set(this.target);
      this.position.set(this.target);
      this.previous.set(this.target);
      for (let i = 0; i < 40; i++) {
        this.solve(STEP, 1, obstacles);
        // Assenta sem balançar.
        for (let j = 0; j < this.previous.length; j++) this.previous[j] += (this.position[j] - this.previous[j]) * 0.4;
      }
      this.settled = true;
      this.speed = 0;
    } else {
      const steps = light ? 1 : Math.max(1, Math.min(4, Math.round(seconds / STEP)));
      for (let i = 1; i <= steps; i++) this.solve(seconds / steps, i / steps, obstacles);
      let sum = 0;
      for (let j = 0; j < this.previous.length; j++) sum += Math.abs(this.position[j] - this.previous[j]);
      this.speed = sum / this.count / (seconds / steps);
    }
    this.geometry.getAttribute("position").needsUpdate = true;
    shade(this.geometry);
  }

  /** Põe este tecido por cima de outro: as pontas da faixa caem sobre a aba do casaco. */
  lie(on: Cloth) {
    const [p, q, n] = [this.position, on.position, on.geometry.getAttribute("normal").array];
    for (const i of this.loose) {
      const o = i * 3;
      let near = -1;
      let least = 0.1 ** 2;
      for (const j of on.loose) {
        const c = j * 3;
        const d = (p[o] - q[c]) ** 2 + (p[o + 1] - q[c + 1]) ** 2 + (p[o + 2] - q[c + 2]) ** 2;
        if (d < least) [least, near] = [d, c];
      }
      if (near < 0) continue;
      const away = (p[o] - q[near]) * n[near] + (p[o + 1] - q[near + 1]) * n[near + 1] + (p[o + 2] - q[near + 2]) * n[near + 2];
      if (away >= OVER) continue;
      for (let k = 0; k < 3; k++) p[o + k] += n[near + k] * (OVER - away);
    }
    shade(this.geometry);
  }

  /** Quanto um ponto está longe de onde o corpo o levaria. */
  drift(i: number, out: THREE.Vector3) {
    const o = i * 3;
    return out.set(this.position[o] - this.target[o], this.position[o + 1] - this.target[o + 1], this.position[o + 2] - this.target[o + 2]);
  }
}

/** Recalcula as normais; o mesmo que `computeVertexNormals`, sem criar objetos. */
export function shade(geometry: THREE.BufferGeometry) {
  const p = geometry.getAttribute("position").array;
  const normal = geometry.getAttribute("normal") as THREE.BufferAttribute;
  const n = normal.array;
  const index = geometry.getIndex()!.array;
  n.fill(0);
  for (let i = 0; i < index.length; i += 3) {
    const a = index[i] * 3, b = index[i + 1] * 3, c = index[i + 2] * 3;
    const ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2];
    const wx = p[c] - p[a], wy = p[c + 1] - p[a + 1], wz = p[c + 2] - p[a + 2];
    const x = uy * wz - uz * wy, y = uz * wx - ux * wz, z = ux * wy - uy * wx;
    n[a] += x;
    n[a + 1] += y;
    n[a + 2] += z;
    n[b] += x;
    n[b + 1] += y;
    n[b + 2] += z;
    n[c] += x;
    n[c + 1] += y;
    n[c + 2] += z;
  }
  for (let i = 0; i < n.length; i += 3) {
    const d = Math.sqrt(n[i] * n[i] + n[i + 1] * n[i + 1] + n[i + 2] * n[i + 2]) || 1;
    n[i] /= d;
    n[i + 1] /= d;
    n[i + 2] /= d;
  }
  normal.needsUpdate = true;
}
