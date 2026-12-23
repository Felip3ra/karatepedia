import { directionAngle } from "@/domain/katas/kata";
import { choreographyOf, type Cue, type Side } from "./kata-choreography";
import { ARMS, HOLD_SHOWS, STANCES, type ArmSpot, type FootSpot, type Local, type Stance, type Technique } from "./kata-poses";

/**
 * O movimento do boneco: junta a coreografia e as poses e calcula a posição do corpo em cada instante.
 * Medidas em metros. No mundo, x aponta para a direita do dojo, y para o shōmen e z para cima.
 * Os ângulos giram no sentido horário a partir do shōmen, como em directionAngle.
 */
export interface Vec3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

const THIGH = 0.45;
const SHANK = 0.44;
const UPPER_ARM = 0.28;
const FOREARM = 0.26;
const ANKLE = 0.07;
const HIP_HALF = 0.09;
const SHOULDER_HALF = 0.19;
const SHOULDER_UP = 0.47;
const HEAD_UP = 0.69;
const DEG = Math.PI / 180;

interface FootState {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly yaw: number;
  readonly pitch: number;
  /** Direção do joelho: ângulo no mundo e quanto aponta para cima. */
  readonly knee: number;
  readonly kneeUp: number;
}

interface Keyframe {
  readonly x: number;
  readonly y: number;
  /** Direção do corpo, em graus e sem voltar a zero, para guardar o sentido do giro. */
  readonly yaw: number;
  readonly gaze: number;
  readonly hip: number;
  readonly lean: number;
  /** Abertura do tronco com sinal: positiva para a direita. */
  readonly twist: number;
  readonly feet: Readonly<Record<Side, FootState>>;
  /** Braços com o segundo eixo já para a direita do corpo. */
  readonly arms: Readonly<Record<Side, ArmSpot>>;
  readonly prepare: Partial<Readonly<Record<Side, ArmSpot>>>;
  /** A mão que faz a técnica e o pé que chuta. */
  readonly hand: Side | null;
  readonly kick: Side | null;
  /** Por onde o pé passa no meio do caminho; nulo é um pé de apoio, que não sai do chão. */
  readonly via: Readonly<Record<Side, Vec3 | null>>;
  /** Altura do salto. */
  readonly jump: number;
}

export type KataMotion = readonly Keyframe[];

const signOf = (side: Side): 1 | -1 => (side === "right" ? 1 : -1);
const opposite = (side: Side): Side => (side === "left" ? "right" : "left");
const forwardOf = (deg: number) => ({ x: Math.sin(deg * DEG), y: Math.cos(deg * DEG) });
const rightOf = (deg: number) => ({ x: Math.cos(deg * DEG), y: -Math.sin(deg * DEG) });
const wrap = (deg: number) => ((((deg + 180) % 360) + 360) % 360) - 180;
const mirror = (arm: ArmSpot, sign: 1 | -1): ArmSpot => ({
  ...arm,
  wrist: [arm.wrist[0], arm.wrist[1] * sign, arm.wrist[2]],
  elbow: [arm.elbow[0], arm.elbow[1] * sign, arm.elbow[2]],
  palm: [arm.palm[0], arm.palm[1] * sign, arm.palm[2]],
});
const bySide = <T>(side: Side, own: T, other: T) => ({ [side]: own, [opposite(side)]: other }) as Record<Side, T>;

function turnOf(cue: Cue, from: number): number {
  const shortest = wrap(directionAngle(cue.body) - from);
  if (cue.turn === "right" && shortest <= 0) return shortest + 360;
  if (cue.turn === "left" && shortest >= 0) return shortest - 360;
  return shortest;
}

/** Um pé da base, no mundo, com o quadril em (x, y). */
function footAt(spot: FootSpot, side: Side, x: number, y: number, yaw: number): FootState {
  const sign = signOf(side);
  const f = forwardOf(yaw);
  const r = rightOf(yaw);
  const [kneeOut, kneeUp] = spot.knee ?? [spot.toe, 0.1];
  return {
    x: x + f.x * spot.forward + r.x * sign * spot.out,
    y: y + f.y * spot.forward + r.y * sign * spot.out,
    z: spot.height ?? ANKLE,
    yaw: yaw + sign * spot.toe,
    pitch: spot.pitch ?? 0,
    knee: yaw + sign * kneeOut,
    kneeUp,
  };
}

const HACHIJI: Stance = STANCES.hachi;
const YOI: Keyframe = {
  x: 0,
  y: 0,
  yaw: 0,
  gaze: 0,
  hip: HACHIJI.hip,
  lean: 0,
  twist: 0,
  feet: { left: footAt(HACHIJI.rear, "left", 0, 0, 0), right: footAt(HACHIJI.lead, "right", 0, 0, 0) },
  arms: { left: mirror(ARMS.yoi.end.lead, -1), right: ARMS.yoi.end.lead },
  prepare: {},
  hand: null,
  kick: null,
  via: { left: null, right: null },
  jump: 0,
};

function nextFrame(previous: Keyframe, before: Stance, cue: Cue): Keyframe {
  const stance: Stance = STANCES[cue.stance];
  const yaw = previous.yaw + turnOf(cue, previous.yaw);
  const spots = bySide(cue.foot, stance.lead, stance.rear);
  const feetFrom = (x: number, y: number) => ({ left: footAt(spots.left, "left", x, y, yaw), right: footAt(spots.right, "right", x, y, yaw) });
  const atOrigin = feetFrom(0, 0);

  // O pé de apoio não sai do lugar: é ele que diz onde o quadril vai parar.
  let x: number;
  let y: number;
  const { moves } = cue;
  if (typeof moves === "object") {
    const way = forwardOf(directionAngle(moves.toward));
    x = previous.x + way.x * moves.distance;
    y = previous.y + way.y * moves.distance;
  } else if (moves === "none") {
    x = (previous.feet.left.x + previous.feet.right.x - atOrigin.left.x - atOrigin.right.x) / 2;
    y = (previous.feet.left.y + previous.feet.right.y - atOrigin.left.y - atOrigin.right.y) / 2;
  } else {
    const planted = opposite(moves);
    x = previous.feet[planted].x - atOrigin[planted].x;
    y = previous.feet[planted].y - atOrigin[planted].y;
  }
  const feet = feetFrom(x, y);

  const via = (side: Side): Vec3 | null => {
    const [a, b] = [previous.feet[side], feet[side]];
    if (typeof moves === "object") {
      if (moves.kind === "jump" && cue.raise && side === cue.foot) return { ...footAt(STANCES.mae.lead, side, (previous.x + x) / 2, (previous.y + y) / 2, yaw), z: 1 };
      return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, z: ANKLE + (moves.kind === "jump" ? 0.3 : 0.01) };
    }
    if (moves !== side) return null;
    const chamber = stance.chamber ?? before.chamber;
    if (chamber && (a.z > 0.3 || b.z > 0.3)) return footAt(chamber, side, stance.chamber ? x : previous.x, stance.chamber ? y : previous.y, stance.chamber ? yaw : previous.yaw);
    const middle = (previous.yaw + yaw) / 2;
    const [f, r] = [forwardOf(middle), rightOf(middle)];
    const post = feet[opposite(side)];
    const ahead = cue.raise ? 0.16 : cue.stance === "cross" || before === STANCES.cross ? 0.24 : 0.03;
    const aside = signOf(side) * 0.13;
    return { x: post.x + f.x * ahead + r.x * aside, y: post.y + f.y * ahead + r.y * aside, z: cue.raise ? 0.42 : ANKLE + 0.03 };
  };

  const pose: Technique | null = cue.arms && ARMS[cue.arms.name];
  const hand = cue.arms?.side ?? null;
  const placed = (arm: ArmSpot) => mirror(arm, signOf(hand!));
  return {
    x,
    y,
    yaw,
    gaze: yaw + wrap(directionAngle(cue.gaze) - yaw),
    hip: stance.hip,
    lean: stance.lean ?? 0,
    twist: pose ? -signOf(hand!) * pose.hanmi : previous.twist,
    feet,
    arms: pose ? bySide(hand!, placed(pose.end.lead), placed(pose.end.other)) : previous.arms,
    prepare: pose
      ? {
          ...(pose.prepare.lead && { [hand!]: placed(pose.prepare.lead) }),
          ...(pose.prepare.other && { [opposite(hand!)]: placed(pose.prepare.other) }),
        }
      : {},
    // Na joelhada, nem a mão nem o pé são a arma.
    hand: cue.stance === "hiza" ? null : hand,
    kick: stance.chamber && cue.stance !== "crane" && cue.stance !== "hiza" ? cue.foot : null,
    via: { left: via("left"), right: via("right") },
    jump: typeof moves === "object" && moves.kind === "jump" ? 0.22 : 0,
  };
}

type Animatable = { readonly technique: { readonly slug: string } | null };

/**
 * As posições de cada movimento da kata, começando em yoi. Nulo se a kata ainda não tem boneco ou se a sequência
 * foi editada e não combina mais com a coreografia: melhor sem boneco do que com um movimento errado.
 */
export function planKata(kataSlug: string, movements: readonly Animatable[]): KataMotion | null {
  const cues = choreographyOf(kataSlug);
  if (!cues || cues.length !== movements.length) return null;
  const matches = cues.every((cue, i) => {
    const shows: readonly string[] = cue.arms ? ARMS[cue.arms.name].shows : HOLD_SHOWS;
    return shows.includes(movements[i].technique?.slug ?? "");
  });
  if (!matches) return null;

  const frames: Keyframe[] = [YOI];
  let before: Stance = HACHIJI;
  for (const cue of cues) {
    frames.push(nextFrame(frames[frames.length - 1], before, cue));
    before = STANCES[cue.stance];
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
  readonly head: Vec3;
  /** Direção da coluna, da cintura para cima. */
  readonly spine: Vec3;
  /** Direção do corpo e do olhar, em graus. */
  readonly yaw: number;
  readonly gaze: number;
  readonly legs: Readonly<Record<Side, Limb>>;
  readonly arms: Readonly<Record<Side, Arm>>;
  /** A mão que faz a técnica e o pé que chuta, se houver. */
  readonly hand: Side | null;
  readonly kick: Side | null;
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
const place = (deg: number, [f, r, up]: Local): Vec3 => {
  const fw = forwardOf(deg);
  const rt = rightOf(deg);
  return { x: fw.x * f + rt.x * r, y: fw.y * f + rt.y * r, z: up };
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
  const arc = 4 * step * (1 - step);
  const yaw = lerp(from.yaw, to.yaw, ease(Math.min(1, t * 1.15)));
  // Ao chegar, o olhar anterior passa a contar a partir da mesma volta do novo.
  const gaze = yaw + lerp(wrap(from.gaze - from.yaw), wrap(to.gaze - to.yaw), ease(Math.min(1, t * 1.4)));
  const twist = lerp(from.twist, to.twist, step);
  const lean = lerp(from.lean, to.lean, step);
  const spine = place(yaw, [Math.sin(lean * DEG), 0, Math.cos(lean * DEG)]);

  const footOf = (side: Side) => {
    const [a, b, via] = [from.feet[side], to.feet[side], to.via[side]];
    const through = (key: "x" | "y" | "z") => lerp(a[key], b[key], step) + (via ? arc * (via[key] - (a[key] + b[key]) / 2) : 0);
    return {
      ankle: { x: through("x"), y: through("y"), z: Math.max(ANKLE, through("z")) },
      yaw: lerp(a.yaw, b.yaw, step),
      pitch: lerp(a.pitch, b.pitch, step),
      pole: place(lerp(a.knee, b.knee, step), [1, 0, lerp(a.kneeUp, b.kneeUp, step)]),
      planted: !via,
    };
  };
  const feet = { left: footOf("left"), right: footOf("right") };
  const hipOffset = (side: Side) => place(yaw + twist * 0.6, [0, signOf(side) * HIP_HALF, 0]);

  // Se o passo é longo, o quadril baixa o necessário para o pé de apoio continuar no chão.
  const flat = { x: lerp(from.x, to.x, step), y: lerp(from.y, to.y, step), z: 0 };
  let hip = lerp(from.hip, to.hip, step) + to.jump * Math.sin(Math.PI * t);
  for (const side of ["left", "right"] as const) {
    const { ankle, planted } = feet[side];
    if (!planted) continue;
    const root = add(flat, hipOffset(side));
    const across = Math.min(0.8, Math.hypot(ankle.x - root.x, ankle.y - root.y));
    hip = Math.min(hip, ankle.z + Math.sqrt((THIGH + SHANK - 0.004) ** 2 - across ** 2));
  }
  const center: Vec3 = { ...flat, z: hip };

  const leg = (side: Side): Limb => {
    const foot = feet[side];
    const root = add(center, hipOffset(side));
    const { joint, end } = bend(root, foot.ankle, THIGH, SHANK, foot.pole);
    const pitch = foot.pitch * DEG;
    return { root, joint, end, tip: add(end, place(foot.yaw, [0.17 * Math.cos(pitch), 0, 0.17 * Math.sin(pitch)])) };
  };

  const arm = (side: Side): Arm => {
    const a = from.arms[side];
    const b = to.arms[side];
    const middle = to.prepare[side] ?? a;
    const [start, finish, k] = t < 0.55 ? [a, middle, ease(t / 0.55)] : [middle, b, ease((t - 0.55) / 0.45)];
    const root = add(add(center, spine, SHOULDER_UP), place(yaw + twist, [0, signOf(side) * SHOULDER_HALF, 0]));
    const target = add(center, place(yaw, mix(start.wrist, finish.wrist, k)));
    const { joint, end } = bend(root, target, UPPER_ARM, FOREARM, place(yaw, mix(start.elbow, finish.elbow, k)));
    const open = Boolean((k > 0.5 ? finish : start).open);
    return { root, joint, end, tip: add(end, unit(add(end, joint, -1)), open ? 0.17 : 0.08), open, palm: unit(place(yaw, mix(start.palm, finish.palm, k))) };
  };

  return {
    center,
    head: add(add(center, spine, HEAD_UP), place(gaze, [0.02, 0, 0])),
    spine,
    yaw,
    gaze,
    legs: { left: leg("left"), right: leg("right") },
    arms: { left: arm("left"), right: arm("right") },
    hand: to.hand,
    kick: to.kick,
  };
}

// ── Câmera do desenho plano ──────────────────────────────────────────────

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
