import { directionAngle } from "@/domain/katas/kata";
import { choreographyOf, type Cue, type Side, type Tempo } from "./kata-choreography";
import { ARMS, HOLD_SHOWS, KNEE_UP, STANCES, type ArmSpot, type FootSpot, type Local, type Stance, type Technique } from "./kata-poses";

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

export const THIGH = 0.45;
export const SHANK = 0.44;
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

/** Um valor que muda durante o movimento: instantes (0 a 1) e valores. */
type Track = readonly (readonly [at: number, value: number])[];
type FootKey = readonly [at: number, foot: FootState];

interface Keyframe {
  readonly x: number;
  readonly y: number;
  /** Direção do corpo, em graus e sem voltar a zero, para guardar o sentido do giro. */
  readonly yaw: number;
  readonly gaze: number;
  readonly hip: number;
  readonly lean: number;
  /** Inclinação lateral: positiva para a direita. */
  readonly roll: number;
  /** Abertura do tronco com sinal: positiva para a direita. */
  readonly twist: number;
  /** Giro do quadril além do tronco, nos chutes. */
  readonly pelvis: number;
  readonly feet: Readonly<Record<Side, FootState>>;
  /** Braços com o segundo eixo já para a direita do corpo. */
  readonly arms: Readonly<Record<Side, ArmSpot>>;
  readonly prepare: Partial<Readonly<Record<Side, ArmSpot>>>;
  /** Quando a preparação termina e quando a técnica chega. */
  readonly strike: readonly [from: number, to: number];
  /** A mão que faz a técnica e o pé que chuta. */
  readonly hand: Side | null;
  readonly kick: Side | null;
  /** Como o corpo chega até aqui. Em `hips`, o quadril gira um pouco antes dos ombros (`twist`) e os puxa. */
  readonly tracks: Readonly<Record<"x" | "y" | "yaw" | "hip" | "lean" | "roll" | "twist" | "hips" | "pelvis", Track>>;
  /** O caminho de cada pé; um pé de apoio não tem pontos no meio. */
  readonly steps: Readonly<Record<Side, readonly FootKey[]>>;
  readonly tempo: Tempo;
  /** Num movimento de mais de um tempo, as posições no fim de cada um dos anteriores. */
  readonly stages?: readonly Keyframe[];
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
  ...(arm.fingers && { fingers: [arm.fingers[0], arm.fingers[1] * sign, arm.fingers[2]] as const }),
});
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Curva suave que passa por todos os pontos sem ultrapassá-los (cúbica monótona), parada nas pontas. */
function follow(track: Track, t: number): number {
  const last = track.length - 1;
  if (t <= track[0][0]) return track[0][1];
  if (t >= track[last][0]) return track[last][1];
  const slope = (i: number) => (track[i + 1][1] - track[i][1]) / (track[i + 1][0] - track[i][0]);
  const tangent = (i: number) => {
    if (i === 0 || i === last) return 0;
    const [a, b] = [slope(i - 1), slope(i)];
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  };
  let i = 0;
  while (t > track[i + 1][0]) i++;
  const [[t0, a], [t1, b]] = [track[i], track[i + 1]];
  const h = t1 - t0;
  const k = (t - t0) / h;
  return a * (1 + 2 * k) * (1 - k) ** 2 + tangent(i) * h * k * (1 - k) ** 2 + b * k * k * (3 - 2 * k) + tangent(i + 1) * h * k * k * (k - 1);
}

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
const still = (value: number): Track => [[0, value]];
const YOI_FEET = { left: footAt(HACHIJI.rear, "left", 0, 0, 0), right: footAt(HACHIJI.lead, "right", 0, 0, 0) };
const YOI: Keyframe = {
  x: 0,
  y: 0,
  yaw: 0,
  gaze: 0,
  hip: HACHIJI.hip,
  lean: 0,
  roll: 0,
  twist: 0,
  pelvis: 0,
  feet: YOI_FEET,
  arms: { left: mirror(ARMS.yoi.end.lead, -1), right: ARMS.yoi.end.lead },
  prepare: {},
  strike: [0.5, 0.9],
  hand: null,
  kick: null,
  tracks: { x: still(0), y: still(0), yaw: still(0), hip: still(HACHIJI.hip), lean: still(0), roll: still(0), twist: still(0), hips: still(0), pelvis: still(0) },
  steps: { left: [[0, YOI_FEET.left]], right: [[0, YOI_FEET.right]] },
  tempo: "normal",
};

/** Onde o quadril termina: é o pé de apoio, que não sai do lugar, que diz isso. */
function destination(previous: Keyframe, cue: Cue, atOrigin: Readonly<Record<Side, FootState>>): { x: number; y: number } {
  const { moves } = cue;
  if (typeof moves === "object") {
    const way = forwardOf(directionAngle(moves.toward));
    return { x: previous.x + way.x * moves.distance, y: previous.y + way.y * moves.distance };
  }
  const { left, right } = previous.feet;
  if (moves === "none") return { x: (left.x + right.x - atOrigin.left.x - atOrigin.right.x) / 2, y: (left.y + right.y - atOrigin.left.y - atOrigin.right.y) / 2 };
  const planted = opposite(moves);
  return { x: previous.feet[planted].x - atOrigin[planted].x, y: previous.feet[planted].y - atOrigin[planted].y };
}

/** Por onde o pé contorna a perna de apoio: a que distância e se pelo lado contrário ao do caminho reto. */
interface Detour {
  readonly room: number;
  readonly flip: boolean;
}
const DETOURS: readonly Detour[] = [
  { room: 0.16, flip: false },
  { room: 0.24, flip: false },
  { room: 0.32, flip: false },
  { room: 0.18, flip: true },
  { room: 0.28, flip: true },
];

function nextFrame(previous: Keyframe, before: Stance, cue: Cue, detour: Detour): Keyframe {
  const stance: Stance = STANCES[cue.stance];
  const { moves } = cue;
  const travel = typeof moves === "object" ? moves.kind : null;
  const airborne = travel === "jump" || travel === "doubleKick";
  const yaw = previous.yaw + turnOf(cue, previous.yaw);
  const spots = bySide(cue.foot, stance.lead, stance.rear);
  const feetFrom = (x: number, y: number) => ({ left: footAt(spots.left, "left", x, y, yaw), right: footAt(spots.right, "right", x, y, yaw) });
  const { x: restX, y: restY } = destination(previous, cue, feetFrom(0, 0));
  const feet = feetFrom(restX, restY);
  // No chute, o quadril avança sobre o pé de apoio.
  const push = forwardOf(yaw);
  const x = restX + push.x * (stance.push ?? 0);
  const y = restY + push.y * (stance.push ?? 0);

  const kicking = stance.recoil !== undefined;
  const pose: Technique | null = cue.arms && ARMS[cue.arms.name];
  const hand = cue.arms?.side ?? null;
  const placed = (arm: ArmSpot) => mirror(arm, signOf(hand!));
  const side = signOf(cue.foot);
  const end = {
    x,
    y,
    yaw,
    hip: stance.hip,
    lean: stance.lean ?? 0,
    roll: -side * (stance.tilt ?? 0),
    twist: pose ? -signOf(hand!) * pose.hanmi : previous.twist,
    pelvis: -side * (stance.pelvis ?? 0),
  };

  const arrive = stance.arrive ?? (travel === "lunge" ? 0.74 : 0.86);
  // Depois de um chute, o joelho recolhe antes de o corpo sair do lugar.
  const leave = airborne ? 0.16 : before.recoil ? 0.12 : 0;
  const settle = stance.path ? stance.path[0]?.[0] ?? 0.5 : airborne ? 0.8 : arrive;
  const between = (key: keyof typeof end, from: number, to: number): Track => [[from, previous[key]], [to, end[key]]];
  const opens = kicking || moves === "none" ? 0.32 : 0.44;
  const opened = kicking ? arrive : moves === "none" ? 0.78 : 0.9;
  const bow = (key: "lean" | "roll" | "pelvis") => (kicking ? between(key, 0.3, arrive) : before.recoil ? between(key, 0, 0.36) : between(key, leave, settle));
  const tracks: Keyframe["tracks"] = {
    x: between("x", leave, kicking ? arrive : settle),
    y: between("y", leave, kicking ? arrive : settle),
    yaw: between("yaw", leave, Math.min(0.78, settle)),
    hip: airborne
      ? [[0, previous.hip], [0.16, previous.hip - 0.12], [0.48, travel === "jump" ? 1.2 : 1.27], [0.8, stance.hip - 0.02], [0.88, stance.hip - 0.08], [1, stance.hip]]
      : kicking || moves === "none"
        ? between("hip", leave, settle)
        : // O peso assenta na base logo depois de o pé chegar.
          [...between("hip", leave, settle), [settle + (1 - settle) * 0.4, stance.hip - 0.014], [1, stance.hip]],
    lean: bow("lean"),
    roll: bow("roll"),
    twist: between("twist", opens, opened),
    hips: between("twist", opens - 0.12, opened - 0.1),
    pelvis: bow("pelvis"),
  };

  if (travel === "whirl") {
    // O corpo sobe girando, deita no ar com o ushiro-geri e desce sobre as mãos.
    Object.assign(tracks, {
      x: between("x", 0.14, 0.82),
      y: between("y", 0.14, 0.82),
      yaw: between("yaw", 0.05, 0.62),
      hip: [[0, previous.hip], [0.12, previous.hip - 0.1], [0.4, 1.22], [0.66, 1.06], [0.86, stance.hip + 0.02], [0.92, stance.hip - 0.05], [1, stance.hip]],
      lean: [[0, previous.lean], [0.12, 8], [0.42, 14], [0.66, 66], [0.84, end.lean]],
      roll: between("roll", 0, 0.3),
      pelvis: between("pelvis", 0, 0.3),
    } satisfies Partial<Keyframe["tracks"]>);
  }

  /** Um pé em relação ao quadril no instante `at`, no meio do movimento. */
  const during = (spot: FootSpot, of: Side, at: number): FootKey => {
    const lift = airborne || travel === "whirl" ? follow(tracks.hip, at) - 0.86 : 0;
    const foot = footAt(spot, of, follow(tracks.x, at), follow(tracks.y, at), follow(tracks.yaw, at));
    return [at, { ...foot, z: foot.z + lift }];
  };
  const low = (a: FootState, b: FootState, k: number, z: number): FootState => ({
    x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), z, yaw: lerp(a.yaw, b.yaw, k), pitch: -8, knee: lerp(a.knee, b.knee, k), kneeUp: 0.3,
  });

  /** No começo do passo, o calcanhar sai primeiro e a ponta do pé ainda empurra o chão. */
  const heelOff = (a: FootState, b: FootState): FootKey => [0.13, { ...a, x: lerp(a.x, b.x, 0.05), y: lerp(a.y, b.y, 0.05), z: ANKLE + 0.055, pitch: -20, kneeUp: 0.2 }];

  /** Desvia o pé da perna de apoio, pelo lado em que o caminho já passa. */
  const around = (keys: readonly FootKey[], of: Side): readonly FootKey[] => {
    const post = previous.feet[opposite(of)];
    return keys.flatMap((key, i): readonly FootKey[] => {
      if (i === keys.length - 1) return [key];
      const [[t0, a], [t1, b]] = [key, keys[i + 1]];
      const [dx, dy] = [b.x - a.x, b.y - a.y];
      const k = ((post.x - a.x) * dx + (post.y - a.y) * dy) / (dx * dx + dy * dy || 1);
      if (k < 0.12 || k > 0.88) return [key];
      const at = lerp(t0, t1, k);
      const [cx, cy] = [a.x + dx * k - post.x, a.y + dy * k - post.y];
      const distance = Math.hypot(cx, cy);
      if (distance >= detour.room && !detour.flip) return [key];
      const own = rightOf(follow(tracks.yaw, at));
      const out = distance > 0.03 ? { x: cx / distance, y: cy / distance } : { x: own.x * signOf(of), y: own.y * signOf(of) };
      const room = detour.flip ? -detour.room : detour.room;
      return [key, [at, { ...low(a, b, k, Math.max(lerp(a.z, b.z, k), ANKLE + 0.04)), x: post.x + out.x * room, y: post.y + out.y * room, kneeUp: Math.max(0.3, lerp(a.kneeUp, b.kneeUp, k)) }]];
    });
  };

  const pathOf = (of: Side): readonly FootKey[] => {
    const [a, b] = [previous.feet[of], feet[of]];
    const own = of === cue.foot;
    const lifted = a.z > 0.3 && before.recoil ? before.recoil : null;
    const recoil: readonly FootKey[] = lifted ? [[0.22, footAt(lifted, of, previous.x, previous.y, previous.yaw)]] : [];
    if (travel === "slide") return [[0.08, a], [0.45, low(a, b, 0.5, ANKLE + 0.01)], [0.86, b]];
    if (travel === "lunge") {
      return own
        ? [[0, a], ...recoil, ...(lifted ? [] : [during({ ...KNEE_UP, height: 0.36, pitch: -10 }, of, 0.4)]), [0.72, b]]
        : [[0.24, a], [0.6, low(a, b, 0.6, 0.24)], [0.86, b]];
    }
    if (travel === "jump") {
      const tuck: FootSpot = { forward: -0.06, out: 0.1, toe: 0, height: 0.42, pitch: -30, knee: [25, 0.7] };
      return [[0.18, a], during(tuck, of, 0.48), [0.8, b]];
    }
    if (travel === "whirl") {
      const tuck: FootSpot = { forward: 0.12, out: 0.1, toe: 0, height: 0.42, pitch: -30, knee: [15, 1] };
      return own
        ? [[0, a], during(KNEE_UP, of, 0.16), during(tuck, of, 0.42), during({ ...tuck, forward: 0.16, height: 0.3 }, of, 0.64), [0.84, b]]
        : [[0.15, a], during(tuck, of, 0.4), during({ ...tuck, forward: 0.02, height: 0.56, pitch: 0 }, of, 0.52), during({ forward: -0.84, out: 0.08, toe: 0, height: 0.84, pitch: -70, knee: [0, -1] }, of, 0.68), [0.88, b]];
    }
    if (travel === "doubleKick") {
      // Nidan-geri: a perna de trás puxa o salto e a outra chuta no alto.
      return own
        ? [[0.2, a], during(KNEE_UP, of, 0.38), during(STANCES.maeJ.lead, of, 0.53), during(KNEE_UP, of, 0.7), [0.86, b]]
        : [[0.12, a], during(KNEE_UP, of, 0.27), during({ ...STANCES.mae.lead, forward: 0.68, height: 0.84 }, of, 0.36), during({ ...KNEE_UP, forward: 0, height: 0.42 }, of, 0.52), [0.8, b]];
    }
    if (moves !== of) return [[0, a], [settle, b]];
    if (stance.path) return around([[0, a], ...stance.path.map(([at, spot]) => during(spot, of, at)), [arrive, b]], of);
    if (lifted) return around([[0, a], ...recoil, [arrive, b]], of);
    if (cue.raise) return around([[0, a], during({ ...KNEE_UP, out: 0.1, height: 0.5, pitch: 0, knee: [25, 1] }, of, 0.5), [0.82, b]], of);
    if (a.z > 0.3) return around([[0, a], [0.2, { ...a, z: a.z - 0.06 }], [arrive, b]], of);
    const post = previous.feet[opposite(of)];
    const middle = follow(tracks.yaw, 0.44);
    const [f, r] = [forwardOf(middle), rightOf(middle)];
    const passing = low(a, b, 0.5, ANKLE + 0.04);
    if (cue.stance === "cross" || before === STANCES.cross) {
      return [[0, a], heelOff(a, b), [0.44, { ...passing, x: post.x + f.x * 0.26 + r.x * signOf(of) * 0.1, y: post.y + f.y * 0.26 + r.y * signOf(of) * 0.1 }], [arrive, b]];
    }
    // Os pés se juntam no meio do passo, passando ao lado da perna de apoio.
    const [dx, dy] = [b.x - a.x, b.y - a.y];
    const k = Math.max(0, Math.min(1, ((post.x - a.x) * dx + (post.y - a.y) * dy) / (dx * dx + dy * dy || 1)));
    const near = { x: a.x + dx * k - post.x, y: a.y + dy * k - post.y };
    const distance = Math.hypot(near.x, near.y);
    const side = distance > 0.05 ? { x: near.x / distance, y: near.y / distance } : { x: r.x * signOf(of), y: r.y * signOf(of) };
    const gather = detour.flip ? -detour.room : detour.room;
    // Num passo curto para o lado, o pé vai direto.
    if (k < 0.1 || k > 0.9) return [[0, a], heelOff(a, b), [0.44, passing], [arrive, b]];
    return [[0, a], heelOff(a, b), [0.44, { ...passing, x: post.x + side.x * gather, y: post.y + side.y * gather }], [arrive, b]];
  };

  return {
    ...end,
    gaze: yaw + wrap(directionAngle(cue.gaze) - yaw),
    feet,
    arms: pose ? bySide(hand!, placed(pose.end.lead), placed(pose.end.other)) : previous.arms,
    prepare: pose
      ? {
          ...(pose.prepare.lead && { [hand!]: placed(pose.prepare.lead) }),
          ...(pose.prepare.other && { [opposite(hand!)]: placed(pose.prepare.other) }),
        }
      : {},
    tempo: cue.tempo,
    strike: travel === "whirl" ? [0.4, 0.8] : kicking ? [0.36, arrive] : moves === "none" ? [0.36, 0.78] : [0.5, 0.9],
    // Na joelhada e com as mãos apoiadas no chão, nem a mão nem o pé são a arma.
    hand: cue.stance === "hiza" || cue.stance === "crouch" ? null : hand,
    kick: kicking && cue.stance !== "hiza" ? cue.foot : null,
    tracks,
    steps: { left: pathOf("left"), right: pathOf("right") },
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
    const previous = frames[frames.length - 1];
    const stages: Keyframe[] = [];
    for (const beat of [...(cue.stages ?? []), cue]) {
      stages.push(clearestFrame(stages[stages.length - 1] ?? previous, before, beat));
      before = STANCES[beat.stance];
    }
    const last = stages.pop()!;
    frames.push(stages.length > 0 ? { ...last, stages } : last);
  }
  return frames;
}

/** Fica o primeiro caminho em que uma perna não atravessa a outra ou, na falta dele, o mais folgado. */
function clearestFrame(previous: Keyframe, before: Stance, cue: Cue): Keyframe {
  let best = nextFrame(previous, before, cue, DETOURS[0]);
  let room = legRoom(previous, best);
  for (const detour of DETOURS.slice(1)) {
    if (room > 0.085) break;
    const other = nextFrame(previous, before, cue, detour);
    const otherRoom = legRoom(previous, other);
    if (otherRoom > room + 0.005) [best, room] = [other, otherRoom];
  }
  return best;
}

/** Quantos tempos tem o movimento `index`. */
export const beatsOf = (motion: KataMotion, index: number): number => 1 + (motion[index]?.stages?.length ?? 0);

/** Quanto tempo o movimento pede em relação a um passo comum: parado é mais curto; giro grande e salto, mais longos. */
export function paceOf(motion: KataMotion, index: number): number {
  const to = motion[index];
  const from = motion[index - 1];
  if (!to || !from) return 1;
  const beat = (a: Keyframe, b: Keyframe) => {
    if (b.kick || b.tracks.hip.some(([, height]) => height > 1.1)) return 1.12;
    const travel = Math.max(...(["left", "right"] as const).map((side) => Math.hypot(b.feet[side].x - a.feet[side].x, b.feet[side].y - a.feet[side].y)));
    const turn = Math.abs(b.yaw - a.yaw);
    return 0.74 + 0.26 * Math.min(1, travel / 0.7) + 0.12 * Math.max(0, Math.min(1, (turn - 90) / 180));
  };
  // Os tempos dividem o movimento em partes iguais, então vale o mais demorado.
  const poses = [from, ...(to.stages ?? []), to];
  const longest = Math.max(...poses.slice(1).map((pose, i) => beat(poses[i], pose)));
  return beatsOf(motion, index) * longest * (to.tempo === "slow" ? 1.6 : 1);
}

/** O movimento emenda no seguinte: chute não fica parado no ar, e uma técnica rápida puxa a próxima. */
export const flowsOn = (motion: KataMotion, index: number): boolean => motion[index]?.kick !== null || motion[index]?.tempo === "quick";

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
  /** Quanto o punho está fechado: 0 é a mão aberta; no golpe, só chega a 1 no fim. */
  readonly grip: number;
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
  /** Ar no peito: 0 é o repouso, 1 é cheio e negativo é o fim da expiração. */
  readonly breath: number;
  /** A mão que faz a técnica e o pé que chuta, se houver. */
  readonly hand: Side | null;
  readonly kick: Side | null;
}

const ease = (t: number) => t * t * (3 - 2 * t);
/** A técnica sai devagar, acelera e chega no máximo, em vez de frear desde a metade do caminho. */
const snap = (t: number) => ease(t ** 1.4);
const clamp = (value: number, limit: number) => Math.max(-limit, Math.min(limit, value));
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
export function bend(root: Vec3, target: Vec3, upper: number, lower: number, pole: Vec3): { joint: Vec3; end: Vec3 } {
  const delta = add(target, root, -1);
  const axis = unit(delta);
  const distance = Math.min(Math.hypot(delta.x, delta.y, delta.z), upper + lower - 0.002);
  const along = (upper ** 2 - lower ** 2 + distance ** 2) / (2 * distance);
  const height = Math.sqrt(Math.max(0, upper ** 2 - along ** 2));
  const side = unit(add(pole, axis, -dot(pole, axis)));
  return { joint: add(add(root, axis, along), side, height), end: add(root, axis, distance) };
}

const FOOT_KEYS = ["x", "y", "z", "yaw", "pitch", "knee", "kneeUp"] as const;

/** Afasta o punho do tronco e do rosto, sempre pela frente, quando o caminho passaria por dentro deles. */
function clearOfBody([f, r, up]: Local, twist: number): Local {
  // No referencial dos ombros, que giram com o tronco.
  const [c, s] = [Math.cos(twist * DEG), Math.sin(twist * DEG)];
  let ahead = f * c + r * s;
  const aside = r * c - f * s;
  const wide = Math.abs(aside);
  const surface = wide < 0.2 ? 0.18 * Math.sqrt(1 - (wide / 0.2) ** 2) : (0.2 - wide) * 1.5;
  const height = Math.max(0, Math.min(1, (0.6 - up) / 0.12, (up + 0.22) / 0.12));
  if (surface > ahead) ahead = lerp(ahead, surface, height);
  const face = 0.19 ** 2 - aside ** 2 - (up - 0.69) ** 2;
  if (face > 0) ahead = lerp(ahead, Math.max(ahead, Math.sqrt(face)), ease(Math.max(0, Math.min(1, (ahead + 0.15) / 0.15))));
  return [ahead * c - aside * s, aside * c + ahead * s, up];
}

const NOWHERE: Vec3 = { x: 0, y: 0, z: 0 };
const vec = ([x, y, z]: Local): Vec3 => ({ x, y, z });
const local = ({ x, y, z }: Vec3): Local => [x, y, z];

/** Leva a mão de uma posição a outra: em linha reta ou, se ela passaria pelo ombro, em arco pela frente ou por fora. */
function swing(from: Vec3, to: Vec3, side: 1 | -1, k: number): Vec3 {
  const [a, b] = [unit(from), unit(to)];
  if (dot(a, b) > -0.35) return add(from, add(to, from, -1), k);
  const around = Math.min(from.x, to.x) < -0.2 ? { x: 0.1, y: side, z: 0.4 } : { x: 0.9, y: side * 0.1, z: -0.1 };
  const outside = unit(add(add(a, b), around));
  const way = unit(add(add(add(NOWHERE, a, (1 - k) ** 2), outside, 2 * k * (1 - k)), b, k * k));
  return add(NOWHERE, way, lerp(Math.hypot(from.x, from.y, from.z), Math.hypot(to.x, to.y, to.z), k));
}

const cross = (a: Vec3, b: Vec3): Vec3 => ({ x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x });

/** Leva uma direção perpendicular a `from` até ficar perpendicular a `to`, pelo giro mais curto entre os dois. */
const carry = (v: Vec3, from: Vec3, to: Vec3): Vec3 => add(v, add(from, to), -dot(to, v) / Math.max(0.02, 1 + dot(from, to)));

/** A direção do cotovelo, perpendicular à linha entre o ombro e o punho. */
const elbowSide = (reach: Vec3, elbow: Vec3): Vec3 => unit(add(elbow, reach, -dot(elbow, reach) / dot(reach, reach)));

/** Distância entre dois segmentos, por amostragem. */
function gap(a: Vec3, b: Vec3, c: Vec3, d: Vec3): number {
  let least = Infinity;
  for (let i = 0; i <= 6; i++) {
    for (let j = 0; j <= 6; j++) {
      const v = add(add(a, add(b, a, -1), i / 6), add(c, add(d, c, -1), j / 6), -1);
      least = Math.min(least, Math.hypot(v.x, v.y, v.z));
    }
  }
  return least;
}

/** A menor distância entre as pernas durante um movimento. */
function legRoom(from: Keyframe, to: Keyframe): number {
  let least = Infinity;
  for (let t = 0.1; t < 0.95; t += 0.06) {
    const { left, right } = bodyBetween(from, to, t).legs;
    least = Math.min(least, gap(left.joint, left.end, right.joint, right.end), gap(left.joint, left.end, right.root, right.joint), gap(left.root, left.joint, right.joint, right.end));
  }
  return least;
}

/** O corpo no caminho entre o movimento `index - 1` (t = 0) e o movimento `index` (t = 1). */
export function bodyAt(motion: KataMotion, index: number, t: number): Body {
  const to = motion[Math.max(0, Math.min(motion.length - 1, index))];
  const from = motion[Math.max(0, Math.min(motion.length - 1, index - 1))];
  const poses = [from, ...(to.stages ?? []), to];
  const beats = poses.length - 1;
  const beat = Math.min(beats - 1, Math.floor(t * beats));
  return bodyBetween(poses[beat], poses[beat + 1], t * beats - beat);
}

function bodyBetween(from: Keyframe, to: Keyframe, t: number): Body {
  const now = (key: keyof Keyframe["tracks"]) => follow(to.tracks[key], t);
  const yaw = now("yaw");
  // Ao chegar, o olhar anterior passa a contar a partir da mesma volta do novo.
  const glance = lerp(wrap(from.gaze - from.yaw), wrap(to.gaze - to.yaw), ease(Math.min(1, t * 1.7)));
  // Nos giros, a cabeça vai na frente e o corpo a segue.
  const spotting = clamp(to.yaw - yaw, 60) * ease(Math.min(1, t / 0.3));
  const gaze = yaw + clamp(glance + spotting, Math.max(85, Math.abs(glance)));
  const [load, hit] = to.strike;
  // No kime, o corpo passa um pouco do ponto e volta.
  const kime = to.hand && t > hit ? 1 + 0.06 * Math.sin((Math.PI * (t - hit)) / (1 - hit)) : 1;
  const twist = now("twist") * kime;
  const [lean, roll] = [now("lean") * DEG, now("roll") * DEG];

  // O referencial do tronco: braços e ombros acompanham a inclinação da coluna.
  const spine = place(yaw, [Math.sin(lean) * Math.cos(roll), Math.sin(roll), Math.cos(lean) * Math.cos(roll)]);
  const flatRight = place(yaw, [0, 1, 0]);
  const right = unit(add(flatRight, spine, -dot(flatRight, spine)));
  const flatFront = place(yaw, [1, 0, 0]);
  const square = add(flatFront, spine, -dot(flatFront, spine));
  const front = unit(add(square, right, -dot(square, right)));
  const inTorso = ([f, r, up]: Local): Vec3 => add(add(add(NOWHERE, front, f), right, r), spine, up);

  const footOf = (side: Side) => {
    const keys = to.steps[side];
    const [x, y, z, footYaw, pitch, knee, kneeUp] = FOOT_KEYS.map((key) => follow(keys.map(([at, foot]) => [at, foot[key]] as const), t));
    // Com a ponta para baixo, o calcanhar sobe o bastante para os dedos não entrarem no chão.
    const tiptoe = 0.15 * Math.sin(Math.max(0, -pitch) * DEG);
    return { ankle: { x, y, z: Math.max(ANKLE + tiptoe, z) }, yaw: footYaw, pitch, pole: place(knee, [1, 0, kneeUp]), planted: keys.length < 3 };
  };
  const feet = { left: footOf("left"), right: footOf("right") };
  const hipYaw = yaw + now("hips") * 0.6 + now("pelvis");
  const hipOffset = (side: Side) => place(hipYaw, [0, signOf(side) * HIP_HALF, -signOf(side) * HIP_HALF * Math.sin(roll)]);

  // Se o passo é longo, o quadril baixa o necessário para o pé de apoio continuar no chão.
  const ground = { x: now("x"), y: now("y"), z: 0 };
  let hip = now("hip");
  for (const side of ["left", "right"] as const) {
    const { ankle, planted } = feet[side];
    if (!planted) continue;
    const root = add(ground, hipOffset(side));
    const across = Math.min(0.8, Math.hypot(ankle.x - root.x, ankle.y - root.y));
    hip = Math.min(hip, ankle.z - root.z + Math.sqrt((THIGH + SHANK - 0.004) ** 2 - across ** 2));
  }
  const center: Vec3 = { ...ground, z: hip };

  const leg = (side: Side): Limb => {
    const foot = feet[side];
    const root = add(center, hipOffset(side));
    const { joint, end } = bend(root, foot.ankle, THIGH, SHANK, foot.pole);
    const pitch = foot.pitch * DEG;
    return { root, joint, end, tip: add(end, place(foot.yaw, [0.17 * Math.cos(pitch), 0, 0.17 * Math.sin(pitch)])) };
  };

  const loaded = follow(to.tracks.twist, load);
  /** O braço no referencial do tronco: (à frente, à direita, acima do quadril). */
  const poseArm = (side: Side, shift: Vec3) => {
    const sign = signOf(side);
    const a = from.arms[side];
    const b = to.arms[side];
    const middle = to.prepare[side] ?? a;
    const [start, finish, k] = t < load ? [a, middle, ease(t / load)] : [middle, b, snap(Math.min(1, (t - load) / (hit - load)))];
    const shoulderAt = (angle: number): Vec3 => ({ x: -Math.sin(angle * DEG) * sign * SHOULDER_HALF, y: Math.cos(angle * DEG) * sign * SHOULDER_HALF, z: SHOULDER_UP });
    const shoulder = shoulderAt(twist);
    const reachOf = (spot: ArmSpot) => add(vec(spot.wrist), shoulder, -1);
    const [f, r, up] = clearOfBody(local(add(shoulder, swing(reachOf(start), reachOf(finish), sign, k))), twist);
    // Com a mão acima da cabeça, o ombro sobe junto.
    const root = { ...shoulder, z: SHOULDER_UP + 0.045 * ease(Math.max(0, Math.min(1, (up - 0.5) / 0.35))) };
    // O cotovelo vai de onde estava para onde termina, sem virar no meio do caminho.
    // O cotovelo acompanha o giro do braço e, no caminho, vira aos poucos até a posição final.
    // O sentido sai das posições inicial e final, que não mudam: calculado a cada quadro, ele poderia se inverter.
    const [r0, r1] = [add(vec(start.wrist), shoulderAt(t < load ? from.twist : loaded), -1), add(vec(finish.wrist), shoulderAt(t < load ? loaded : to.twist), -1)];
    const [a0, a1, now] = [unit(r0), unit(r1), unit(add({ x: f, y: r, z: up }, root, -1))];
    const [e0, e1] = [elbowSide(r0, vec(start.elbow)), elbowSide(r1, vec(finish.elbow))];
    const arrived = carry(e0, a0, a1);
    const swivel = Math.atan2(dot(cross(a1, arrived), e1), dot(arrived, e1)) * k;
    const carried = carry(e0, a0, now);
    const pole = add(add(NOWHERE, carried, Math.cos(swivel)), cross(now, carried), Math.sin(swivel));
    const reach = (by: Vec3) => bend(root, add({ x: f, y: r, z: up }, by), UPPER_ARM, FOREARM, pole);
    // O antebraço também não entra no tronco: se o meio dele entraria, a mão se afasta para o mesmo lado.
    let bones = reach(shift);
    const half = add(bones.joint, add(bones.end, bones.joint, -1), 0.6);
    const [c, d] = [Math.cos(twist * DEG), Math.sin(twist * DEG)];
    const [ahead, aside] = [half.x * c + half.y * d, half.y * c - half.x * d];
    // Medida a partir das costas, para a direção nunca se inverter no centro do corpo.
    const depth = Math.hypot((ahead + 0.08) / 0.26, aside / 0.21);
    const tall = Math.max(0, Math.min(1, (0.6 - half.z) / 0.12, (half.z + 0.22) / 0.12));
    if (depth < 1 && tall > 0) {
      const out = Math.min(0.2, (1 / Math.max(depth, 0.2) - 1) * tall * 1.5);
      bones = reach(add(shift, { x: ((ahead + 0.08) * c - aside * d) * out, y: (aside * c + (ahead + 0.08) * d) * out, z: 0 }));
    }
    return { root, start, finish, k, ...bones };
  };
  // Quando os antebraços se cruzam, o da técnica passa pela frente ou por cima do outro.
  const leading: Side = to.hand ?? "right";
  const behind = poseArm(opposite(leading), NOWHERE);
  let ahead = poseArm(leading, NOWHERE);
  const along = unit(add(behind.end, behind.joint, -1));
  const over: Vec3 = { x: 1, y: 0, z: 0.35 };
  const way = unit(add(over, along, -dot(over, along)));
  let shift = 0;
  for (let i = 0; i < 3; i++) {
    const overlap = 0.075 - gap(ahead.joint, ahead.end, behind.joint, behind.end);
    if (overlap <= 0) break;
    shift += overlap;
    ahead = poseArm(leading, add(NOWHERE, way, shift));
  }

  const arm = (side: Side): Arm => {
    const { start, finish, k, ...bones } = side === leading ? ahead : behind;
    const [root, joint, end] = [bones.root, bones.joint, bones.end].map((p) => add(center, inTorso(local(p))));
    const open = Boolean((k > 0.5 ? finish : start).open);
    const closed = (spot: ArmSpot) => (spot.open ? 0 : 1);
    const grip = lerp(closed(start), closed(finish), ease(k));
    const reach = open ? 0.17 : 0.08;
    // A mão segue o antebraço, a não ser que a técnica dobre o punho.
    const straight = unit(add(end, joint, -1));
    const handOf = (spot: ArmSpot) => (spot.fingers ? unit(inTorso(spot.fingers)) : straight);
    let fingers = start.fingers || finish.fingers ? unit(add(handOf(start), add(handOf(finish), handOf(start), -1), k)) : straight;
    // Com a mão no chão, o punho dobra e os dedos ficam apoiados.
    const drop = Math.min(0, Math.max(-1, (0.02 - end.z) / reach));
    if (fingers.z < drop) {
      const level = Math.hypot(fingers.x, fingers.y);
      const along = level > 0.05 ? { x: fingers.x / level, y: fingers.y / level } : { x: front.x, y: front.y };
      const rest = Math.sqrt(1 - drop ** 2);
      fingers = { x: along.x * rest, y: along.y * rest, z: drop };
    }
    return { root, joint, end, tip: add(end, fingers, reach), open, grip, palm: unit(inTorso(mix(start.palm, finish.palm, k))) };
  };

  return {
    center,
    head: add(add(center, spine, HEAD_UP), place(gaze, [0.02, 0, 0])),
    spine,
    yaw,
    gaze,
    breath: 0,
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
