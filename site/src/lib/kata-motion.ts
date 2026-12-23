import { directionAngle, type BodySide, type KataMovement } from "@/domain/katas/kata";

/**
 * O movimento do boneco: transforma a sequência da kata (técnica, base, lado e direção) em posições do corpo.
 * Medidas em metros. No mundo, x aponta para a direita do dojo, y para o shōmen e z para cima.
 * Os ângulos giram no sentido horário a partir do shōmen, como em directionAngle.
 */
export interface Vec3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

type Side = "left" | "right";
type Local = readonly [forward: number, lead: number, up: number];

const THIGH = 0.45;
const SHANK = 0.44;
const UPPER_ARM = 0.28;
const FOREARM = 0.26;
const ANKLE = 0.07;
const HIP_HALF = 0.09;
const SHOULDER_HALF = 0.19;
const SHOULDER_UP = 0.47;
const DEG = Math.PI / 180;

// ── Bases ────────────────────────────────────────────────────────────────

/** Posição de um pé em relação ao quadril; `toe` é quanto a ponta abre para fora, em graus. */
interface FootSpot {
  readonly forward: number;
  /** Distância da linha central, para o lado do próprio pé. */
  readonly out: number;
  readonly toe: number;
}

interface Stance {
  readonly hip: number;
  readonly lead: FootSpot;
  readonly rear: FootSpot;
}

const YOI: Stance = { hip: 0.93, lead: { forward: 0, out: 0.17, toe: 25 }, rear: { forward: 0, out: 0.17, toe: 25 } };

const STANCES: Readonly<Record<string, Stance>> = {
  "zenkutsu-dachi": { hip: 0.79, lead: { forward: 0.38, out: 0.13, toe: 0 }, rear: { forward: -0.47, out: 0.13, toe: 30 } },
  "kokutsu-dachi": { hip: 0.74, lead: { forward: 0.52, out: 0, toe: 0 }, rear: { forward: -0.25, out: 0, toe: 90 } },
};

// ── Braços ───────────────────────────────────────────────────────────────

/**
 * Onde fica um punho e para que lado o cotovelo dobra. As coordenadas são (à frente, para o lado da perna
 * que avança, acima do quadril), na direção em que o karateca olha.
 */
interface ArmSpot {
  readonly wrist: Local;
  readonly elbow: Local;
  /** Para onde a palma da mão aponta. */
  readonly palm: Local;
  readonly open?: boolean;
}

interface Technique {
  /** Quanto o tronco abre (hanmi), em graus. */
  readonly hanmi: number;
  /** Braço do lado que avança e o outro, na posição final. */
  readonly end: { readonly lead: ArmSpot; readonly other: ArmSpot };
  /** A preparação, no meio do passo; sem `other`, o braço continua onde estava até a técnica sair. */
  readonly prepare: { readonly lead: ArmSpot; readonly other?: ArmSpot };
}

/** Punho recolhido ao quadril do lado `side` (+1 é o lado que avança), acompanhando a abertura do tronco. */
function hikite(side: 1 | -1, hanmi: number): ArmSpot {
  const turn = (f: number, s: number, up: number): Local => {
    const a = hanmi * DEG;
    return [f * Math.cos(a) + s * Math.sin(a), s * Math.cos(a) - f * Math.sin(a), up];
  };
  return { wrist: turn(0.05, side * 0.2, 0.17), elbow: turn(-1, side * 0.1, 0), palm: [0, 0, 1] };
}

const TECHNIQUES: Readonly<Record<string, Technique>> = {
  "gedan-barai": {
    hanmi: 45,
    end: { lead: { wrist: [0.34, 0.16, -0.01], elbow: [-0.2, 1, 0], palm: [-1, -0.3, -0.3] }, other: hikite(-1, 45) },
    prepare: { lead: { wrist: [0.12, -0.16, 0.54], elbow: [1, 0.2, -0.4], palm: [-1, 0, 0] }, other: { wrist: [0.4, 0, 0.12], elbow: [0, -1, -0.3], palm: [0, 0, -1] } },
  },
  "oi-zuki": {
    hanmi: 0,
    end: { lead: { wrist: [0.49, 0, 0.4], elbow: [0, 0.6, -1], palm: [0, 0, -1] }, other: hikite(-1, 0) },
    prepare: { lead: hikite(1, 0) },
  },
  "age-uke": {
    hanmi: 45,
    end: { lead: { wrist: [0.27, -0.04, 0.85], elbow: [0.5, 1, 0.1], palm: [1, 0, 0.1] }, other: hikite(-1, 45) },
    prepare: { lead: { wrist: [0.24, -0.04, 0.3], elbow: [0, 1, -0.6], palm: [-1, 0, 0.3] }, other: { wrist: [0.32, -0.02, 0.66], elbow: [0.2, -1, -0.6], palm: [1, 0, -0.2], open: true } },
  },
  "tettsui-uchi": {
    hanmi: 20,
    end: { lead: { wrist: [0.57, 0.13, 0.45], elbow: [0, 0.8, -1], palm: [0, -1, 0] }, other: hikite(-1, 20) },
    prepare: { lead: { wrist: [0.14, -0.04, 0.8], elbow: [0.4, 1, 0.2], palm: [0, -1, 0] } },
  },
  "shuto-uke": {
    hanmi: 45,
    end: {
      lead: { wrist: [0.5, 0.13, 0.42], elbow: [-0.1, 0.25, -1], palm: [0.7, -0.4, -0.7], open: true },
      other: { wrist: [0.17, -0.02, 0.26], elbow: [-0.7, -1, -0.5], palm: [0, 0, 1], open: true },
    },
    prepare: {
      lead: { wrist: [0.1, -0.15, 0.56], elbow: [1, 0.3, -0.5], palm: [-1, 0, 0], open: true },
      other: { wrist: [0.46, 0, 0.32], elbow: [0, -1, -0.6], palm: [0, 0, -1], open: true },
    },
  },
};

const yoiArm = (side: 1 | -1): ArmSpot => ({ wrist: [0.2, side * 0.13, -0.03], elbow: [-0.3, side, 0], palm: [-1, 0, 0] });

// ── Sequência ────────────────────────────────────────────────────────────

interface FootState {
  readonly x: number;
  readonly y: number;
  readonly yaw: number;
}

interface Keyframe {
  readonly x: number;
  readonly y: number;
  /** Direção do olhar, em graus e sem voltar a zero, para guardar o sentido do giro. */
  readonly yaw: number;
  readonly hip: number;
  /** Abertura do tronco com sinal: positiva para a direita. */
  readonly twist: number;
  readonly feet: Readonly<Record<Side, FootState>>;
  /** Braços com o segundo eixo já para a direita do corpo. */
  readonly arms: Readonly<Record<Side, ArmSpot>>;
  readonly lead: Side | null;
  readonly prepare: Partial<Readonly<Record<Side, ArmSpot>>>;
}

export type KataMotion = readonly Keyframe[];

type Animatable = Pick<KataMovement, "side" | "facing"> & {
  readonly technique: { readonly slug: string } | null;
  readonly stance: { readonly slug: string } | null;
};

const signOf = (side: Side): 1 | -1 => (side === "right" ? 1 : -1);
const isSide = (side: BodySide): side is Side => side === "left" || side === "right";
const forwardOf = (deg: number) => ({ x: Math.sin(deg * DEG), y: Math.cos(deg * DEG) });
const rightOf = (deg: number) => ({ x: Math.cos(deg * DEG), y: -Math.sin(deg * DEG) });
const mirror = (arm: ArmSpot, sign: 1 | -1): ArmSpot => ({
  ...arm,
  wrist: [arm.wrist[0], arm.wrist[1] * sign, arm.wrist[2]],
  elbow: [arm.elbow[0], arm.elbow[1] * sign, arm.elbow[2]],
  palm: [arm.palm[0], arm.palm[1] * sign, arm.palm[2]],
});

/**
 * O giro até a nova direção. A partir de 90°, o corpo gira para o lado da perna que se desloca:
 * é o que faz a Heian Shodan ter giros de 270° para a esquerda em vez de 90° para a direita.
 */
function turnTo(current: number, facing: number, lead: Side): number {
  const clockwise = (((facing - current) % 360) + 360) % 360;
  const shortest = clockwise > 180 ? clockwise - 360 : clockwise;
  if (Math.abs(shortest) < 90) return shortest;
  return lead === "right" ? clockwise : clockwise - 360;
}

/** As posições de cada movimento, começando em yoi; nulo se alguma técnica ou base ainda não tem pose. */
export function planKata(movements: readonly Animatable[]): KataMotion | null {
  if (movements.length === 0) return null;
  const frames: Keyframe[] = [
    {
      x: 0,
      y: 0,
      yaw: 0,
      hip: YOI.hip,
      twist: 0,
      feet: { left: { x: -0.17, y: 0, yaw: -25 }, right: { x: 0.17, y: 0, yaw: 25 } },
      arms: { left: yoiArm(-1), right: yoiArm(1) },
      lead: null,
      prepare: {},
    },
  ];

  for (const m of movements) {
    const technique = TECHNIQUES[m.technique?.slug ?? ""];
    const stance = STANCES[m.stance?.slug ?? ""];
    if (!technique || !stance || !isSide(m.side)) return null;

    const previous = frames[frames.length - 1];
    const lead = m.side;
    const support: Side = lead === "left" ? "right" : "left";
    const sign = signOf(lead);
    const yaw = previous.yaw + turnTo(previous.yaw, directionAngle(m.facing), lead);
    const f = forwardOf(yaw);
    const r = rightOf(yaw);

    // O pé de apoio não sai do lugar: é ele que diz onde o quadril vai parar.
    const planted = previous.feet[support];
    const x = planted.x - f.x * stance.rear.forward + r.x * sign * stance.rear.out;
    const y = planted.y - f.y * stance.rear.forward + r.y * sign * stance.rear.out;

    frames.push({
      x,
      y,
      yaw,
      hip: stance.hip,
      twist: -sign * technique.hanmi,
      feet: {
        [support]: { x: planted.x, y: planted.y, yaw: yaw - sign * stance.rear.toe },
        [lead]: {
          x: x + f.x * stance.lead.forward + r.x * sign * stance.lead.out,
          y: y + f.y * stance.lead.forward + r.y * sign * stance.lead.out,
          yaw: yaw + sign * stance.lead.toe,
        },
      } as Record<Side, FootState>,
      arms: { [lead]: mirror(technique.end.lead, sign), [support]: mirror(technique.end.other, sign) } as Record<Side, ArmSpot>,
      lead,
      prepare: {
        [lead]: mirror(technique.prepare.lead, sign),
        ...(technique.prepare.other && { [support]: mirror(technique.prepare.other, sign) }),
      },
    });
  }
  return frames;
}

// ── Corpo em um instante ─────────────────────────────────────────────────

export interface Limb {
  readonly root: Vec3;
  readonly joint: Vec3;
  readonly end: Vec3;
  /** Ponta dos dedos do pé ou da mão. */
  readonly tip: Vec3;
}

export interface Arm extends Limb {
  readonly open: boolean;
  /** Direção da palma da mão. */
  readonly palm: Vec3;
}

export interface Body {
  readonly center: Vec3;
  readonly chest: Vec3;
  readonly head: Vec3;
  /** Direção do olhar, em graus. */
  readonly yaw: number;
  readonly legs: Readonly<Record<Side, Limb>>;
  readonly arms: Readonly<Record<Side, Arm>>;
  /** O lado que executa a técnica; nulo em yoi. */
  readonly lead: Side | null;
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * (3 - 2 * t);
const mix = (a: Local, b: Local, t: number): Local => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const add = (a: Vec3, b: Vec3, k = 1): Vec3 => ({ x: a.x + b.x * k, y: a.y + b.y * k, z: a.z + b.z * k });
const dot = (a: Vec3, b: Vec3) => a.x * b.x + a.y * b.y + a.z * b.z;
const unit = (v: Vec3): Vec3 => {
  const n = Math.hypot(v.x, v.y, v.z) || 1;
  return { x: v.x / n, y: v.y / n, z: v.z / n };
};

/** Cinemática inversa de dois ossos: acha a dobra (joelho ou cotovelo) entre a raiz e a ponta. */
function bend(root: Vec3, target: Vec3, upper: number, lower: number, pole: Vec3): { joint: Vec3; end: Vec3 } {
  const delta = add(target, root, -1);
  const axis = unit(delta);
  const distance = Math.min(Math.hypot(delta.x, delta.y, delta.z), upper + lower - 0.002);
  const along = (upper ** 2 - lower ** 2 + distance ** 2) / (2 * distance);
  const height = Math.sqrt(Math.max(0, upper ** 2 - along ** 2));
  const side = unit(add(pole, axis, -dot(pole, axis)));
  return { joint: add(add(root, axis, along), side, height), end: add(root, axis, distance) };
}

/** O corpo no caminho entre o movimento `index - 1` (t = 0) e o movimento `index` (t = 1). */
export function bodyAt(motion: KataMotion, index: number, t: number): Body {
  const to = motion[Math.max(0, Math.min(motion.length - 1, index))];
  const from = motion[Math.max(0, Math.min(motion.length - 1, index - 1))];
  const step = ease(t);
  const yaw = lerp(from.yaw, to.yaw, ease(Math.min(1, t * 1.15)));
  const twist = lerp(from.twist, to.twist, step);
  const center: Vec3 = { x: lerp(from.x, to.x, step), y: lerp(from.y, to.y, step), z: lerp(from.hip, to.hip, step) };

  const place = (deg: number, [f, r, up]: Local): Vec3 => {
    const fw = forwardOf(deg);
    const rt = rightOf(deg);
    return { x: fw.x * f + rt.x * r, y: fw.y * f + rt.y * r, z: up };
  };

  const leg = (side: Side): Limb => {
    const sign = signOf(side);
    const a = from.feet[side];
    const b = to.feet[side];
    let x = lerp(a.x, b.x, step);
    let y = lerp(a.y, b.y, step);
    let lift = 0;
    if (to.lead === side) {
      // O pé que se desloca passa junto ao pé de apoio antes de assentar.
      const support = to.feet[side === "left" ? "right" : "left"];
      const near = add({ x: support.x, y: support.y, z: 0 }, place(yaw, [0.03, sign * 0.13, 0]));
      const pull = 4 * step * (1 - step);
      x += pull * (near.x - (a.x + b.x) / 2);
      y += pull * (near.y - (a.y + b.y) / 2);
      lift = 0.03 * Math.sin(Math.PI * t);
    }
    const footYaw = lerp(a.yaw, b.yaw, step);
    const root = add(center, place(yaw + twist * 0.6, [0, sign * HIP_HALF, 0]));
    const { joint, end } = bend(root, { x, y, z: ANKLE + lift }, THIGH, SHANK, place(footYaw, [1, 0, 0.1]));
    return { root, joint, end, tip: add(end, place(footYaw, [0.17, 0, -0.045])) };
  };

  const arm = (side: Side): Arm => {
    const a = from.arms[side];
    const b = to.arms[side];
    const middle = to.prepare[side] ?? a;
    const [start, finish, k] = t < 0.55 ? [a, middle, ease(t / 0.55)] : [middle, b, ease((t - 0.55) / 0.45)];
    const root = add(center, place(yaw + twist, [0, signOf(side) * SHOULDER_HALF, SHOULDER_UP]));
    const target = add(center, place(yaw, mix(start.wrist, finish.wrist, k)));
    const { joint, end } = bend(root, target, UPPER_ARM, FOREARM, place(yaw, mix(start.elbow, finish.elbow, k)));
    const open = Boolean((k > 0.5 ? finish : start).open);
    return { root, joint, end, tip: add(end, unit(add(end, joint, -1)), open ? 0.17 : 0.08), open, palm: unit(place(yaw, mix(start.palm, finish.palm, k))) };
  };

  return {
    center,
    chest: add(center, { x: 0, y: 0, z: SHOULDER_UP }),
    head: add(center, place(yaw, [0.02, 0, 0.69])),
    yaw,
    legs: { left: leg("left"), right: leg("right") },
    arms: { left: arm("left"), right: arm("right") },
    lead: to.lead,
  };
}

// ── Câmera ───────────────────────────────────────────────────────────────

export interface ScreenPoint {
  readonly x: number;
  readonly y: number;
  /** Maior é mais longe. */
  readonly depth: number;
}

const ELEVATION = 16 * DEG;

/** Projeta um ponto na tela. A câmera olha na direção `azimuth` (0 é do fundo do dojo para o shōmen). */
export function project(p: Vec3, focus: { readonly x: number; readonly y: number }, azimuth: number): ScreenPoint {
  const dx = p.x - focus.x;
  const dy = p.y - focus.y;
  const f = forwardOf(azimuth);
  const r = rightOf(azimuth);
  const away = dx * f.x + dy * f.y;
  return {
    x: dx * r.x + dy * r.y,
    y: -(p.z * Math.cos(ELEVATION) + away * Math.sin(ELEVATION)),
    depth: away * Math.cos(ELEVATION) - p.z * Math.sin(ELEVATION),
  };
}
