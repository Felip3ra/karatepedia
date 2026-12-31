import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import type { Arm, Body, Limb, Vec3 } from "./kata-motion";

/** Um corpo que segue as posições calculadas em kata-motion. */
export interface KataFigure3d {
  readonly object: THREE.Object3D;
  /** Passa para a pose dada, `seconds` depois da anterior (0 = já parado nela). Diz se ainda há algo se mexendo. */
  update(body: Body, seconds: number): boolean;
}

/** O lugar onde o boneco faz a kata: piso, luz e câmera. */
export interface KataScene {
  resize(width: number, height: number): void;
  /**
   * Desenha o corpo com a câmera olhando na direção `azimuth`, em graus. Com `now`, em milissegundos, a câmera e o
   * tecido acompanham o corpo com um pequeno atraso; sem ele, aparecem já parados. Diz se ainda há algo se mexendo.
   */
  draw(body: Body, azimuth: number, now?: number): boolean;
  dispose(): void;
}

type V = THREE.Vector3;
const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
/** Do mundo da kata (z para cima) para o da Three.js (y para cima). */
const world = (p: Vec3) => v(p.x, p.z, -p.y);
const UP = v(0, 1, 0);
const TAU = Math.PI * 2;

const COLORS = { gi: 0xf3efe6, giShade: 0xe2ddd0, skin: 0xd6a07a, hair: 0x211a17, belt: 0x17151a, accent: 0xd8402c };

/** Superfície feita de anéis ligados entre si; os vértices mudam a cada quadro. */
class Loft {
  readonly mesh: THREE.Mesh;
  private readonly positions: Float32Array;

  constructor(
    private readonly rings: number,
    private readonly segments: number,
    material: THREE.Material,
    closed = true,
  ) {
    this.positions = new Float32Array(rings * segments * 3);
    const index: number[] = [];
    for (let r = 0; r < rings - 1; r++) {
      for (let s = 0; s < (closed ? segments : segments - 1); s++) {
        const next = (s + 1) % segments;
        const [a, b, c, d] = [r * segments + s, r * segments + next, (r + 1) * segments + s, (r + 1) * segments + next];
        index.push(a, c, b, b, c, d);
      }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(this.positions, 3));
    geometry.setIndex(index);
    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = true;
    this.mesh.frustumCulled = false;
  }

  /** Recalcula todos os pontos; `at` devolve o ponto do anel r (0 a 1) no segmento s (0 a 1). */
  update(at: (ring: number, segment: number) => V, closed = true) {
    let i = 0;
    for (let r = 0; r < this.rings; r++) {
      for (let s = 0; s < this.segments; s++) {
        const p = at(r / (this.rings - 1), s / (closed ? this.segments : this.segments - 1));
        this.positions[i++] = p.x;
        this.positions[i++] = p.y;
        this.positions[i++] = p.z;
      }
    }
    this.mesh.geometry.attributes.position.needsUpdate = true;
    this.mesh.geometry.computeVertexNormals();
  }
}

/** Interpola uma tabela [posição, valores...] com transição suave. */
function sample(table: readonly (readonly number[])[], at: number): number[] {
  let i = 0;
  while (i < table.length - 2 && at > table[i + 1][0]) i++;
  const [a, b] = [table[i], table[i + 1]];
  const k = THREE.MathUtils.smoothstep(at, a[0], b[0]);
  return a.slice(1).map((value, n) => value + (b[n + 1] - value) * k);
}

/** Tubo que acompanha um membro dobrado, com a dobra arredondada e pregas de tecido. */
function updateTube(loft: Loft, limb: Limb, reference: V, profile: readonly (readonly number[])[], from: number, to: number, folds: number, anchor?: V) {
  const [a, j, b] = [world(limb.root), world(limb.joint), world(limb.end)];
  const upper = a.distanceTo(j);
  const total = upper + j.distanceTo(b);
  const straight = (d: number) => (d <= upper ? a.clone().lerp(j, d / upper) : j.clone().lerp(b, (d - upper) / (total - upper)));
  const round = 0.075;
  const attach = 0.09;
  const point = (d: number) => {
    // A manga sai de dentro do casaco e contorna o ombro, sem formar uma bola na junta.
    if (anchor && d < attach) {
      const k = (d + attach) / (2 * attach);
      return anchor.clone().multiplyScalar((1 - k) ** 2).addScaledVector(a, 2 * k * (1 - k)).addScaledVector(straight(attach), k * k);
    }
    if (Math.abs(d - upper) >= round) return straight(d);
    const k = (d - upper + round) / (2 * round);
    const [p, q] = [straight(upper - round), straight(upper + round)];
    return p.multiplyScalar((1 - k) ** 2).addScaledVector(j, 2 * k * (1 - k)).addScaledVector(q, k * k);
  };
  const cache = new Map<number, { center: V; side: V; normal: V; radius: number; d: number }>();
  const ringAt = (r: number) => {
    let ring = cache.get(r);
    if (!ring) {
      const d = THREE.MathUtils.lerp(from, to, r) * total;
      const tangent = point(d + 0.01).sub(point(d - 0.01)).normalize();
      const side = reference.clone().addScaledVector(tangent, -reference.dot(tangent)).normalize();
      ring = { center: point(d), side, normal: tangent.clone().cross(side), radius: sample(profile, r)[0], d: d - upper };
      cache.set(r, ring);
    }
    return ring;
  };
  loft.update((r, s) => {
    const { center, side, normal, radius, d } = ringAt(r);
    const angle = -s * TAU;
    const near = Math.exp(-((d / 0.13) ** 2));
    const fold = 1 + folds * ((0.35 + near) * Math.sin(d * 95 + Math.sin(angle) * 1.6) * 0.5 + 0.35 * Math.sin(angle * 3 + d * 14));
    return center.clone().addScaledVector(side, Math.cos(angle) * radius * fold).addScaledVector(normal, Math.sin(angle) * radius * fold);
  });
}

/** Balanço do tecido preso à cintura: um pêndulo amortecido, empurrado pelo movimento do corpo. */
class Sway {
  /** Quanto a ponta do tecido está longe do lugar de repouso, em metros, na horizontal. */
  readonly offset = v(0, 0, 0);
  private readonly speed = v(0, 0, 0);
  private readonly velocity = v(0, 0, 0);
  private last: V | null = null;

  rest() {
    this.offset.set(0, 0, 0);
    this.speed.set(0, 0, 0);
    this.velocity.set(0, 0, 0);
    this.last = null;
  }

  update(anchor: V, seconds: number) {
    const moved = this.last ? anchor.clone().sub(this.last).divideScalar(seconds).setY(0).clampLength(0, 4) : v(0, 0, 0);
    this.last = anchor.clone();
    // O tecido fica para trás quando o corpo arranca e segue adiante quando ele para.
    this.speed.sub(moved.clone().sub(this.velocity).multiplyScalar(0.5));
    this.velocity.copy(moved);
    const steps = Math.ceil(seconds / 0.008);
    const dt = seconds / steps;
    for (let i = 0; i < steps; i++) {
      this.speed.addScaledVector(this.offset, -95 * dt).multiplyScalar(Math.exp(-8 * dt));
      this.offset.addScaledVector(this.speed, dt).clampLength(0, 0.13);
    }
  }

  get moving() {
    return this.offset.length() > 0.002 || this.speed.length() > 0.02;
  }
}

/** Contorno do tronco: [altura sobre o quadril, meia largura, meia profundidade, quanto segue os ombros]. */
const TORSO = [
  [-0.2, 0.2, 0.16, 0],
  [-0.1, 0.183, 0.142, 0],
  [0, 0.168, 0.125, 0.1],
  [0.075, 0.153, 0.112, 0.25],
  [0.16, 0.162, 0.118, 0.5],
  [0.28, 0.182, 0.126, 0.85],
  [0.38, 0.196, 0.124, 1],
  [0.45, 0.192, 0.106, 1],
  [0.5, 0.15, 0.084, 1],
  [0.525, 0.088, 0.068, 1],
  [0.55, 0.066, 0.062, 1],
] as const;
const [HEM, COLLAR, WAIST] = [-0.2, 0.55, 0.075];

function mesh(geometry: THREE.BufferGeometry, material: THREE.Material, position = v(0, 0, 0), scale = v(1, 1, 1)) {
  const m = new THREE.Mesh(geometry, material);
  m.position.copy(position);
  m.scale.copy(scale);
  m.castShadow = true;
  return m;
}

/** Mão com os dedos em +Y e a palma em +Z. `thumb` é o lado do polegar em X. */
function buildHand(material: THREE.Material, thumb: 1 | -1) {
  const finger = (radius: number, length: number, x: number, y: number, z: number, tiltX = 0, tiltZ = 0) => {
    const m = mesh(new THREE.CapsuleGeometry(radius, length, 4, 10), material, v(x, y, z));
    m.rotation.set(tiltX, 0, tiltZ);
    return m;
  };
  const xs = [-0.029, -0.0097, 0.0097, 0.029];

  const fist = new THREE.Group();
  fist.add(mesh(new RoundedBoxGeometry(0.078, 0.07, 0.042, 4, 0.016), material, v(0, 0.034, -0.004)));
  for (const x of xs) {
    fist.add(finger(0.0125, 0.026, x, 0.07, 0.008, Math.PI / 2));
    fist.add(finger(0.0118, 0.022, x, 0.052, 0.027));
  }
  fist.add(finger(0.0125, 0.045, thumb * 0.012, 0.04, 0.042, 0, thumb * 1.15));

  const open = new THREE.Group();
  open.add(mesh(new RoundedBoxGeometry(0.076, 0.088, 0.027, 4, 0.012), material, v(0, 0.044, 0)));
  xs.forEach((x, i) => open.add(finger(0.0098, [0.052, 0.066, 0.07, 0.06][thumb === 1 ? i : 3 - i], x * 0.96, 0.118, 0.002, 0.06)));
  open.add(finger(0.0115, 0.036, thumb * 0.036, 0.052, 0.016, 0.25, thumb * 0.35));

  const group = new THREE.Group();
  group.add(fist, open);
  return { group, fist, open };
}

function buildHead(skin: THREE.Material, hair: THREE.Material, dark: THREE.Material) {
  const head = new THREE.Group();
  const ball = (radius = 1) => new THREE.SphereGeometry(radius, 32, 24);
  const size = v(0.083, 0.102, 0.097);
  /** Da esfera ao crânio: abaixo dos olhos, a mandíbula é mais cheia e o queixo avança um pouco. */
  const skull = (y: number) => {
    const low = Math.max(0, -y);
    return { wide: Math.max(0.05, 1 - y * y) ** (-0.2 * Math.min(1, low * 2)) * (1 - 0.16 * low), forward: 0.12 * low * low, long: 1 + 0.12 * low };
  };
  const shape = (geometry: THREE.BufferGeometry, grow: (x: number, y: number, z: number) => number) => {
    const p = geometry.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
      const { wide, forward, long } = skull(y);
      const k = grow(x, y, z);
      p.setXYZ(i, x * wide * k, y * long * k, (z * wide + forward) * k);
    }
    geometry.computeVertexNormals();
    return geometry;
  };
  head.add(mesh(shape(new THREE.SphereGeometry(1, 48, 32), () => 1), skin, v(0, 0.015, 0), size));
  for (const side of [-1, 1]) {
    head.add(mesh(ball(), skin, v(side * 0.084, -0.002, -0.006), v(0.012, 0.027, 0.018)));
    head.add(mesh(ball(), dark, v(side * 0.031, 0.006, 0.089), v(0.0085, 0.0065, 0.005)));
    const brow = mesh(new THREE.CapsuleGeometry(0.0035, 0.024, 3, 8), hair, v(side * 0.032, 0.029, 0.09));
    brow.rotation.set(0, side * 0.3, Math.PI / 2 - side * 0.12);
    head.add(brow);
  }
  head.add(mesh(ball(), skin, v(0, -0.015, 0.096), v(0.011, 0.021, 0.014)));
  const mouth = mesh(new THREE.CapsuleGeometry(0.0025, 0.024, 3, 8), dark, v(0, -0.052, 0.087));
  mouth.rotation.z = Math.PI / 2;
  head.add(mouth);
  const cap = shape(new THREE.SphereGeometry(1, 48, 32), (x, y, z) => {
    // Acima da linha do cabelo há volume; abaixo, a superfície some dentro da cabeça.
    const line = THREE.MathUtils.lerp(-0.5, 0.52 + 0.1 * Math.abs(x), THREE.MathUtils.smoothstep(z, -0.55, 0.35));
    return THREE.MathUtils.lerp(0.9, 1.085, THREE.MathUtils.smoothstep(y, line - 0.07, line + 0.07));
  });
  head.add(mesh(cap, hair, v(0, 0.015, 0), size));
  return head;
}

function canvasTexture(size: number, paint: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  paint(canvas.getContext("2d")!);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

const FLOOR = 6;

/** Piso de madeira que some nas bordas. As tábuas ficam paradas no mundo e mostram o deslocamento. */
function buildFloor() {
  const planks = canvasTexture(1024, (c) => {
    const count = 8;
    const width = 1024 / count;
    for (let i = 0; i < count; i++) {
      c.fillStyle = `hsl(29 ${36 + ((i * 7) % 9)}% ${50 + ((i * 5) % 8)}%)`;
      c.fillRect(i * width, 0, width, 1024);
      c.strokeStyle = "rgb(70 40 15 / 0.10)";
      for (let g = 0; g < 6; g++) {
        const x = i * width + ((g * 37 + i * 23) % width);
        c.beginPath();
        c.moveTo(x, 0);
        c.bezierCurveTo(x + 7, 340, x - 7, 680, x, 1024);
        c.stroke();
      }
      c.fillStyle = "rgb(45 25 10 / 0.55)";
      c.fillRect(i * width, 0, 3, 1024);
      c.fillRect(i * width, (i * 379) % 1024, width, 3);
    }
  });
  planks.wrapS = planks.wrapT = THREE.RepeatWrapping;
  planks.repeat.set(FLOOR / 1.6, FLOOR / 1.6);
  const fade = canvasTexture(256, (c) => {
    const g = c.createRadialGradient(128, 128, 30, 128, 128, 128);
    g.addColorStop(0, "#fff");
    g.addColorStop(0.45, "#bbb");
    g.addColorStop(1, "#000");
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
  });
  fade.colorSpace = THREE.NoColorSpace;
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(FLOOR, FLOOR),
    new THREE.MeshStandardMaterial({ map: planks, alphaMap: fade, transparent: true, roughness: 0.75 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  return { floor, planks };
}

/** Seta e "正面" pintados no chão, do lado do shōmen. */
function buildFrontMark() {
  const texture = canvasTexture(256, (c) => {
    c.fillStyle = "#d8402c";
    c.textAlign = "center";
    c.font = "700 92px 'Noto Serif JP', 'Yu Mincho', serif";
    c.fillText("正面", 128, 130);
    c.beginPath();
    c.moveTo(128, 165);
    c.lineTo(160, 215);
    c.lineTo(96, 215);
    c.fill();
  });
  const mark = new THREE.Mesh(
    new THREE.PlaneGeometry(0.42, 0.42),
    new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false }),
  );
  mark.rotation.x = -Math.PI / 2;
  mark.position.set(0, 0.004, -1.12);
  return mark;
}

/**
 * O boneco desenhado: kimono, faixa, mãos e rosto modelados por código, sem arquivos de modelo.
 */
export function drawnFigure(): KataFigure3d {
  const scene = new THREE.Group();
  const cloth = (color: number) => new THREE.MeshStandardMaterial({ color, roughness: 0.92, side: THREE.DoubleSide });
  const [gi, trim, belt] = [cloth(COLORS.gi), cloth(COLORS.giShade), cloth(COLORS.belt)];
  const skin = new THREE.MeshStandardMaterial({ color: COLORS.skin, roughness: 0.65, side: THREE.DoubleSide });
  const hair = new THREE.MeshStandardMaterial({ color: COLORS.hair, roughness: 0.8, side: THREE.DoubleSide });
  const dark = new THREE.MeshStandardMaterial({ color: 0x1c1412, roughness: 0.4 });

  const torso = new Loft(40, 48, gi);
  const beltBand = new Loft(4, 48, belt);
  const chest = new Loft(16, 10, skin, false);
  const lapels = [new Loft(30, 5, trim, false), new Loft(20, 5, trim, false)] as const;
  const neck = mesh(new THREE.CylinderGeometry(0.047, 0.056, 0.16, 24), skin);
  const seat = mesh(new THREE.SphereGeometry(1, 24, 18), gi, undefined, v(0.155, 0.12, 0.12));
  const head = buildHead(skin, hair, dark);
  const knot = new THREE.Group();
  knot.add(mesh(new RoundedBoxGeometry(0.062, 0.044, 0.034, 3, 0.012), belt));
  /** As pontas da faixa giram em torno do nó. */
  const tails = new THREE.Group();
  knot.add(tails);
  for (const side of [-1, 1]) {
    const tail = mesh(new RoundedBoxGeometry(0.036, 0.25, 0.008, 2, 0.003), belt, v(side * 0.034, -0.125, 0.004));
    tail.rotation.set(-0.12, 0, side * 0.2);
    tails.add(tail);
  }
  scene.add(torso.mesh, beltBand.mesh, chest.mesh, lapels[0].mesh, lapels[1].mesh, neck, seat, head, knot);

  const sides = (["left", "right"] as const).map((side) => {
    const handSkin = skin.clone();
    const footSkin = skin.clone();
    const parts = {
      side,
      handSkin,
      footSkin,
      sleeve: new Loft(34, 20, gi),
      forearm: new Loft(16, 14, skin),
      trouser: new Loft(38, 24, gi),
      shin: new Loft(12, 14, skin),
      foot: new Loft(16, 16, footSkin),
      hand: buildHand(handSkin, side === "right" ? 1 : -1),
    };
    scene.add(parts.sleeve.mesh, parts.forearm.mesh, parts.trouser.mesh, parts.shin.mesh, parts.foot.mesh, parts.hand.group);
    return parts;
  });

  const highlight = (material: THREE.MeshStandardMaterial, active: boolean) => {
    material.color.set(active ? COLORS.accent : COLORS.skin);
    material.emissive.set(active ? 0x5a0d04 : 0x000000);
  };

  const sway = new Sway();
  const drawTorso = (body: Body, seconds: number) => {
    const across = (l: Vec3, r: Vec3) => world(r).sub(world(l)).normalize();
    const hipSide = across(body.legs.left.root, body.legs.right.root);
    const shoulderSide = across(body.arms.left.root, body.arms.right.root);
    const center = world(body.center);
    const spine = world(body.spine);
    const thighs = [body.legs.left, body.legs.right].map((leg) => [world(leg.root), world(leg.joint)] as const);
    /** A barra do casaco descansa sobre as coxas: onde a perna sobe, o tecido sobe junto. */
    const drape = (point: V, offset: number) => {
      for (const [root, knee] of thighs) {
        const axis = knee.clone().sub(root);
        const along = THREE.MathUtils.clamp(point.clone().sub(root).dot(axis) / axis.lengthSq(), 0, 1);
        const nearest = root.clone().addScaledVector(axis, along);
        const away = point.clone().sub(nearest);
        const room = 0.112 + offset;
        if (away.length() < room) point = nearest.add(away.setLength(room));
      }
      return point;
    };
    /** Ponto na superfície do kimono: ângulo 0 é a frente e cresce para a direita do corpo. */
    const surface = (height: number, angle: number, offset = 0) => {
      const [w, d, k] = sample(TORSO, height);
      const side = hipSide.clone().lerp(shoulderSide, k).normalize();
      const front = (height > WAIST ? spine : UP).clone().cross(side);
      const soft = (n: number) => Math.sign(n) * Math.abs(n) ** 0.86;
      const crease = height < WAIST ? 1 + 0.035 * Math.sin(angle * 7) * ((WAIST - height) / (WAIST - HEM)) : 1 + 0.012 * Math.sin(angle * 5 + height * 40);
      const point = center
        .clone()
        .addScaledVector(height > 0 ? spine : UP, height)
        .addScaledVector(side, soft(Math.sin(angle)) * (w * crease + offset))
        .addScaledVector(front, soft(Math.cos(angle)) * (d * crease + offset));
      if (height >= WAIST) return point;
      const loose = ((WAIST - height) / (WAIST - HEM)) ** 1.5;
      return drape(point.addScaledVector(sway.offset, 0.3 * loose), offset);
    };

    const front = UP.clone().cross(hipSide.clone().lerp(shoulderSide, 0.25).normalize());
    // A frente da cintura arrasta a faixa também quando o corpo só gira.
    if (seconds > 0) sway.update(center.clone().addScaledVector(front, 0.13), seconds);
    else sway.rest();

    torso.update((r, s) => surface(THREE.MathUtils.lerp(HEM, COLLAR, r), s * TAU));
    beltBand.update((r, s) => surface(WAIST - 0.022 + r * 0.044, s * TAU, r === 0 || r === 1 ? 0.004 : 0.014));

    // A gola esquerda passa por cima da direita, como se veste o kimono.
    const open = (u: number) => 0.85 - 1.75 * u ** 0.62;
    const crossing = (0.85 / 1.75) ** (1 / 0.62);
    const collarHeight = (u: number) => THREE.MathUtils.lerp(COLLAR - 0.012, WAIST + 0.015, u);
    const band = (loft: Loft, sign: 1 | -1, end: number, offset: number) =>
      loft.update((u, w) => surface(collarHeight(u * end), sign * open(u * end) - (w - 0.5) * 0.3, offset - Math.abs(w - 0.5) * 0.012), false);
    band(lapels[0], -1, 1, 0.017);
    band(lapels[1], 1, crossing + 0.08, 0.011);
    chest.update((u, w) => {
      const half = Math.max(0, open(u * crossing));
      return surface(collarHeight(u * crossing), (1 - w * 2) * half, 0.005);
    }, false);

    knot.position.copy(surface(WAIST, 0, 0.022));
    knot.rotation.y = Math.atan2(front.x, front.z);
    // Para trás o corpo segura a faixa; para a frente e para os lados, ela balança solta.
    const [out, aside] = [Math.max(-0.01, sway.offset.dot(front)), sway.offset.dot(UP.clone().cross(front))];
    tails.rotation.set(-Math.atan2(out, 0.2), 0, Math.atan2(aside, 0.2));
    seat.position.copy(center).addScaledVector(UP, -0.03);
    seat.rotation.y = Math.atan2(-hipSide.z, hipSide.x);
    neck.position.copy(center).addScaledVector(spine, 0.565);
    neck.quaternion.setFromUnitVectors(UP, spine);
    head.position.copy(world(body.head));
    head.rotation.y = Math.PI - THREE.MathUtils.degToRad(body.gaze);
    return { hipSide, shoulderSide };
  };

  const drawHand = (hand: ReturnType<typeof buildHand>, arm: Arm) => {
    const fingers = world(arm.tip).sub(world(arm.end)).normalize();
    const palm = world(arm.palm);
    palm.addScaledVector(fingers, -palm.dot(fingers)).normalize();
    hand.group.position.copy(world(arm.end));
    hand.group.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(fingers.clone().cross(palm), fingers, palm));
    hand.fist.visible = !arm.open;
    hand.open.visible = arm.open;
  };

  const drawFoot = (foot: Loft, leg: Limb) => {
    const ankle = world(leg.end);
    const ahead = world(leg.tip).sub(ankle).normalize();
    // No chão, a sola fica na horizontal; no ar, o pé acompanha a canela.
    const shin = world(leg.joint).sub(ankle).normalize();
    const upright = UP.clone().lerp(shin, THREE.MathUtils.smoothstep(ankle.y, 0.16, 0.35));
    const top = upright.addScaledVector(ahead, -upright.dot(ahead)).normalize();
    const side = ahead.clone().cross(top);
    foot.update((r, s) => {
      const [halfWidth, height] = sample([[0, 0.004, 0.02], [0.1, 0.03, 0.062], [0.32, 0.034, 0.08], [0.6, 0.041, 0.05], [0.85, 0.045, 0.03], [1, 0.012, 0.012]], r);
      const angle = s * TAU;
      return ankle
        .clone()
        .addScaledVector(top, -0.068 + (Math.sin(angle) * 0.5 + 0.5) * height)
        .addScaledVector(ahead, -0.062 + r * 0.245)
        .addScaledVector(side, Math.cos(angle) * halfWidth);
    });
  };

  return {
    object: scene,
    update(body, seconds) {
      const { hipSide, shoulderSide } = drawTorso(body, seconds);
      const shoulderFront = UP.clone().cross(shoulderSide);
      const armReference = shoulderSide.clone().multiplyScalar(0.55).addScaledVector(shoulderFront, -0.35).addScaledVector(UP, 0.75).normalize();

      for (const p of sides) {
        const [arm, leg] = [body.arms[p.side], body.legs[p.side]];
        const collarbone = world(arm.root)
          .addScaledVector(shoulderSide, p.side === "right" ? -0.1 : 0.1)
          .addScaledVector(world(body.spine), -0.015);
        updateTube(p.sleeve, arm, armReference, [[0, 0.05], [0.12, 0.062], [0.3, 0.063], [0.55, 0.058], [0.8, 0.063], [1, 0.073]], -0.16, 0.8, 0.05, collarbone);
        updateTube(p.forearm, arm, armReference, [[0, 0.043], [0.5, 0.036], [1, 0.027]], 0.55, 1.02, 0);
        updateTube(p.trouser, leg, hipSide, [[0, 0.09], [0.12, 0.102], [0.5, 0.082], [0.75, 0.078], [1, 0.09]], 0, 0.88, 0.04);
        updateTube(p.shin, leg, hipSide, [[0, 0.05], [0.7, 0.034], [1, 0.036]], 0.7, 1.02, 0);
        drawFoot(p.foot, leg);
        drawHand(p.hand, arm);
        highlight(p.handSkin, body.hand === p.side && body.kick === null);
        highlight(p.footSkin, body.kick === p.side);
      }
      return sway.moving;
    },
  };
}

export function createKataScene(canvas: HTMLCanvasElement, figure: KataFigure3d = drawnFigure()): KataScene {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
  renderer.shadowMap.enabled = true;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 30);
  /** Luz, piso e câmera andam com o boneco. */
  const rig = new THREE.Group();
  scene.add(rig);

  const key = new THREE.DirectionalLight(0xfff2e0, 2.9);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.radius = 5;
  key.shadow.normalBias = 0.035;
  key.shadow.intensity = 0.75;
  Object.assign(key.shadow.camera, { left: -1.6, right: 1.6, top: 2, bottom: -1.2, near: 0.5, far: 9 });
  const rim = new THREE.DirectionalLight(0xa9c4ff, 0.9);
  rig.add(new THREE.HemisphereLight(0xffffff, 0x8a6c52, 0.95), key, key.target, rim, rim.target);

  const { floor, planks } = buildFloor();
  rig.add(floor, buildFrontMark());

  scene.add(figure.object);

  const focus = v(0, 0, 0);
  const last = v(0, 0, 0);
  let previous: number | null = null;

  return {
    resize(width, height) {
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    },

    draw(body, azimuth, now) {
      // Depois de uma pausa na animação, o tempo parado não conta.
      const seconds = now === undefined ? 0 : previous === null || now - previous > 100 ? 1 / 60 : Math.max(0.001, (now - previous) / 1000);
      previous = now ?? null;
      const target = world(body.center).setY(0);
      // De um ponto a outro do tatame sem passar pelo meio, o kimono vai junto, já assentado.
      const leapt = last.distanceTo(target) > 0.4;
      last.copy(target);
      const swinging = figure.update(body, leapt ? 0 : seconds);

      // A câmera desliza atrás do boneco, para o deslocamento aparecer; num salto de um ponto a outro da kata, vai direto.
      const away = focus.distanceTo(target);
      if (seconds === 0 || leapt || away > 1.2 || away < 0.002) focus.copy(target);
      else focus.lerp(target, 1 - Math.exp(-seconds / 0.16));
      const at = focus.clone();
      rig.position.copy(at);
      planks.offset.set((at.x / FLOOR) * planks.repeat.x, (-at.z / FLOOR) * planks.repeat.y);

      // A luz principal acompanha a câmera, para o lado visto nunca ficar no escuro.
      const angle = THREE.MathUtils.degToRad(azimuth);
      const look = v(Math.sin(angle), 0, -Math.cos(angle));
      const right = v(-look.z, 0, look.x);
      key.position.copy(look).multiplyScalar(-2.4).addScaledVector(right, -1.9).setY(4);
      rim.position.copy(look).multiplyScalar(3).addScaledVector(right, 2).setY(2.4);
      camera.position.copy(at).addScaledVector(look, -5.2).setY(2.05);
      // Nos saltos e com as mãos acima da cabeça, a câmera sobe um pouco, para nada sair do quadro.
      const above = Math.max(0, body.arms.left.tip.z - 1.7, body.arms.right.tip.z - 1.7);
      const rise = Math.max(0, (body.center.z - 0.95) * 0.7, above ** 2 / (above + 0.1));
      camera.position.y += rise;
      camera.lookAt(at.x, 0.83 + rise, at.z);
      renderer.render(scene, camera);
      return seconds > 0 && (swinging || focus.distanceTo(target) > 0);
    },

    dispose() {
      scene.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        o.geometry.dispose();
        if (o instanceof THREE.SkinnedMesh) o.skeleton.dispose();
        for (const m of [o.material].flat() as THREE.MeshStandardMaterial[]) {
          m.map?.dispose();
          m.alphaMap?.dispose();
          m.dispose();
        }
      });
      renderer.dispose();
    },
  };
}
