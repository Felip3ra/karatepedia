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
  /** Por onde a mão da técnica passa antes de armar. */
  readonly via: ArmSpot | null;
  /** Quando os braços ficam armados; dali até a técnica sair, esperam o pé. */
  readonly ready: number;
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
  via: null,
  ready: 1,
  strike: [0.5, 0.9],
  hand: null,
  kick: null,
  tracks: { x: still(0), y: still(0), yaw: still(0), hip: still(HACHIJI.hip), lean: still(0), roll: still(0), twist: still(0), hips: still(0), pelvis: still(0) },
  steps: { left: [[0, YOI_FEET.left]], right: [[0, YOI_FEET.right]] },
  tempo: "normal",
};

/** Posições de braço que não são golpe nem defesa. */
const RESTING: readonly string[] = ["yoi", "waist", "guard"];

/** Socos e estocadas saem junto com o passo; defesas e golpes em arco armam cedo e só disparam com o pé já no chão. */
const THRUST = /zuki|nukite|tsukiage/;

/** Quando o pé que recolhe e avança de novo chega mais perto do outro. */
const DRAWN = 0.44;

/** Quanto o tronco passa do ponto no kime, em graus. */
const OVERTURN = 3;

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

  const stepping = typeof moves !== "object" && moves !== "none" && !stance.path;
  const cocks = stepping && hand !== null && pose?.prepare.lead !== undefined && !pose.shows.some((slug) => THRUST.test(slug));
  // O passo que termina onde começou: o pé da frente recolhe até perto do outro e avança de novo.
  const drawn = stepping && !cue.raise && before.path === undefined && yaw === previous.yaw && Math.hypot(feet[moves].x - previous.feet[moves].x, feet[moves].y - previous.feet[moves].y) < 0.12;
  const arrive = stance.arrive ?? (travel === "lunge" ? 0.74 : cocks ? 0.76 : 0.86);
  // Depois de um chute, o joelho recolhe antes de o corpo sair do lugar.
  const leave = airborne ? 0.16 : before.recoil ? 0.12 : 0;
  const settle = stance.path ? stance.path[0]?.[0] ?? 0.5 : airborne ? 0.8 : arrive;
  const between = (key: keyof typeof end, from: number, to: number): Track => [[from, previous[key]], [to, end[key]]];
  const opens = kicking || moves === "none" ? 0.32 : 0.44;
  const opened = kicking ? arrive : moves === "none" ? 0.78 : 0.9;
  const bow = (key: "lean" | "roll" | "pelvis") => (kicking ? between(key, 0.3, arrive) : before.recoil ? between(key, 0, 0.36) : between(key, leave, settle));
  // O quadril carrega para o lado contrário e só então dispara; passa um pouco do ponto e assenta.
  const coil = (early: number): Track => {
    if (!pose || !hand || kicking || airborne || travel === "whirl") return between("twist", opens - early, opened - early);
    const sign = signOf(hand);
    const wind = pose.end.other.wrist[0] > 0.2 ? 8 : cue.tempo === "slow" ? 8 : 20;
    const loaded = sign * Math.max(sign * previous.twist, sign * end.twist + wind);
    if (cocks) return [[0.1, previous.twist], [0.46 - early, loaded], [0.68 - early, loaded], [0.93 - early, end.twist - sign * OVERTURN], [1, end.twist]];
    return [[Math.max(0, opens - 0.24 - early), previous.twist], [opens + 0.1 - early, loaded], [opened - early, end.twist - sign * OVERTURN], [1, end.twist]];
  };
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
    twist: coil(0),
    hips: coil(0.09),
    pelvis: bow("pelvis"),
  };

  if (drawn) {
    const [own, post] = [previous.feet[moves], previous.feet[opposite(moves)]];
    Object.assign(tracks, {
      x: [[0, previous.x], [DRAWN, previous.x + (post.x - own.x) * 0.2], [arrive, x]],
      y: [[0, previous.y], [DRAWN, previous.y + (post.y - own.y) * 0.2], [arrive, y]],
      hip: [[0, previous.hip], [DRAWN, Math.max(previous.hip, stance.hip) + 0.06], [arrive, stance.hip - 0.014], [1, stance.hip]],
    } satisfies Partial<Keyframe["tracks"]>);
  }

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
    const recoil: readonly FootKey[] = lifted ? [[0.15, footAt(lifted, of, previous.x, previous.y, previous.yaw)]] : [];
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
    if (drawn) {
      const post = previous.feet[opposite(of)];
      return [[0, a], [DRAWN, { ...low(a, post, 0.62, ANKLE + 0.05), yaw: a.yaw, knee: a.knee, pitch: -24 }], [arrive, b]];
    }
    if (stance.path) {
      const rise = stance.path.map(([at, spot]) => during(spot, of, at));
      // A perna estala: na primeira metade do tempo, o pé faz só um terço do caminho até o alvo.
      const [at, folded] = rise.at(-1) ?? [0, a];
      const third = (key: keyof FootState) => lerp(folded[key], b[key], 0.34);
      const whip: FootKey = [lerp(at, arrive, 0.52), { x: third("x"), y: third("y"), z: third("z"), yaw: third("yaw"), pitch: third("pitch"), knee: third("knee"), kneeUp: third("kneeUp") }];
      return around([[0, a], ...rise, ...(kicking ? [whip] : []), [arrive, b]], of);
    }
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
    via: pose?.prepare.via && hand ? placed(pose.prepare.via) : null,
    ready: cocks ? 0.46 : 1,
    strike: cocks ? [0.66, 0.93] : travel === "whirl" ? [0.4, 0.8] : kicking ? [0.36, arrive] : moves === "none" ? [0.36, 0.78] : [0.5, 0.9],
    // Na joelhada e com as mãos apoiadas no chão, nem a mão nem o pé são a arma.
    hand: cue.stance === "hiza" || cue.stance === "crouch" || RESTING.includes(cue.arms?.name ?? "") ? null : hand,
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
  return matches ? planCues(cues) : null;
}

/** As posições de uma sequência qualquer, começando em yoi. */
export function planCues(cues: readonly Cue[]): KataMotion {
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
  let room = legRoom(best);
  for (const detour of DETOURS.slice(1)) {
    if (room > 0.085) break;
    const other = nextFrame(previous, before, cue, detour);
    const otherRoom = legRoom(other);
    if (otherRoom > room + 0.005) [best, room] = [other, otherRoom];
  }
  return best;
}

/** Quantos tempos tem o movimento `index`. */
export const beatsOf = (motion: KataMotion, index: number): number => 1 + (motion[index]?.stages?.length ?? 0);

/** Quanto um movimento lento demora a mais que um comum. */
export const SLOW = 1.9;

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
  return beatsOf(motion, index) * longest * (to.tempo === "slow" ? SLOW : 1);
}

/** Lento, emendado no seguinte ou comum: o que mostrar ao lado do movimento. */
export const tempoOf = (motion: KataMotion, index: number): Tempo => motion[index]?.tempo ?? "normal";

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
/** A técnica sai devagar, acelera quase até o fim e freia de uma vez. */
const snap = (t: number) => t ** 3 * (4 - 3 * t);
/** De 0 a 1, com suavidade, enquanto x vai de a até b. */
const ramp = (x: number, a: number, b: number) => ease(Math.max(0, Math.min(1, (x - a) / (b - a))));
const clamp = (value: number, limit: number) => Math.max(-limit, Math.min(limit, value));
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
  // Vindo de trás da cabeça, a mão só desvia aos poucos.
  if (face > 0) ahead = lerp(ahead, Math.max(ahead, Math.sqrt(face)), ramp(ahead, -0.15, 0) * Math.max(ramp(face, 0, 0.015), ramp(ahead, -0.02, 0.02)));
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

/** A direção do cotovelo, perpendicular à linha entre o ombro e o punho. */
const elbowSide = (reach: Vec3, elbow: Vec3): Vec3 => unit(add(elbow, reach, -dot(elbow, reach) / dot(reach, reach)));

/** Gira uma direção até outra; se são quase opostas, passa pela frente do corpo. */
function sweep(a: Vec3, b: Vec3, side: 1 | -1, k: number): Vec3 {
  const c = dot(a, b);
  if (c > 0.9995) return b;
  if (c < -0.6) {
    const middle = unit(add(add(a, b), { x: 0.9, y: side * 0.25, z: 0 }));
    return unit(add(add(add(NOWHERE, a, (1 - k) ** 2), middle, 2 * k * (1 - k)), b, k * k));
  }
  const angle = Math.acos(c);
  return unit(add(add(NOWHERE, a, Math.sin((1 - k) * angle)), b, Math.sin(k * angle)));
}

/** Os eixos em torno dos quais a mão gira: para o lado do bíceps e para dentro. Valem também com o braço esticado. */
function rollAxes(axis: Vec3, reach: Vec3, elbow: Vec3, side: 1 | -1): { up: Vec3; inward: Vec3 } {
  const plane = cross(unit(reach), elbowSide(reach, elbow));
  const inward = unit(add(plane, axis, -dot(plane, axis)));
  return { up: cross(axis, inward), inward: add(NOWHERE, inward, -side) };
}

/** Quanto o antebraço girou: 0 é a palma para o bíceps, 90 para dentro e 180 para o lado do cotovelo. */
function rollOf(palm: Vec3, axes: { up: Vec3; inward: Vec3 }): number {
  const angle = Math.atan2(dot(palm, axes.inward), dot(palm, axes.up)) / DEG;
  return angle < -90 ? angle + 360 : angle;
}

/** O ombro acompanha a mão: avança no soco e recua no hikite. Só com o punho fechado; a mão aberta pode estar no chão. */
const shoulderSlide = (spot: ArmSpot) => (spot.open ? 0 : 0.045 * ramp(spot.wrist[0], 0.28, 0.48) - 0.02 * ramp(-spot.wrist[0], -0.1, 0.05));

/** Distância entre os segmentos ab e cd. */
function gap(a: Vec3, b: Vec3, c: Vec3, d: Vec3): number {
  const unitRange = (x: number) => Math.max(0, Math.min(1, x));
  const [u, w, r] = [add(b, a, -1), add(d, c, -1), add(a, c, -1)];
  const [uu, ww, uw, ur, wr] = [dot(u, u), dot(w, w), dot(u, w), dot(u, r), dot(w, r)];
  const denominator = uu * ww - uw * uw;
  const s = denominator > 1e-9 ? unitRange((uw * wr - ur * ww) / denominator) : 0;
  // O ponto de cd mais perto do escolhido em ab; se ele cai fora do segmento, o de ab se ajusta.
  const free = (uw * s + wr) / ww;
  const t = unitRange(free);
  const v = add(add(r, u, t === free ? s : unitRange((uw * t - ur) / uu)), w, -t);
  return Math.hypot(v.x, v.y, v.z);
}

/** A menor distância entre as pernas durante um movimento. */
function legRoom(to: Keyframe): number {
  let least = Infinity;
  for (let t = 0.1; t < 0.95; t += 0.06) {
    const { left, right } = legsBetween(to, t).legs;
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

/** O quadril e as pernas, sem o resto do corpo. */
function legsBetween(to: Keyframe, t: number): Pick<Body, "center" | "legs"> {
  const now = (key: keyof Keyframe["tracks"]) => follow(to.tracks[key], t);
  const footOf = (side: Side) => {
    const keys = to.steps[side];
    const [x, y, z, footYaw, pitch, knee, kneeUp] = FOOT_KEYS.map((key) => follow(keys.map(([at, foot]) => [at, foot[key]] as const), t));
    // Com a ponta para baixo, o calcanhar sobe o bastante para os dedos não entrarem no chão.
    const tiptoe = 0.15 * Math.sin(Math.max(0, -pitch) * DEG);
    return { ankle: { x, y, z: Math.max(ANKLE + tiptoe, z) }, yaw: footYaw, pitch, pole: place(knee, [1, 0, kneeUp]), planted: keys.length < 3 };
  };
  const feet = { left: footOf("left"), right: footOf("right") };
  const hipYaw = now("yaw") + now("hips") * 0.6 + now("pelvis");
  const hipOffset = (side: Side) => place(hipYaw, [0, signOf(side) * HIP_HALF, -signOf(side) * HIP_HALF * Math.sin(now("roll") * DEG)]);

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
  return { center, legs: { left: leg("left"), right: leg("right") } };
}

/** Um braço no referencial do tronco: (à frente, à direita, acima do quadril). */
interface ArmPose {
  readonly root: Vec3;
  readonly joint: Vec3;
  readonly end: Vec3;
  readonly fingers: Vec3;
  readonly palm: Vec3;
  readonly open: boolean;
  readonly grip: number;
}

function armsBetween(from: Keyframe, to: Keyframe, t: number): Record<Side, ArmPose> {
  const twist = follow(to.tracks.twist, t);
  const hit = to.strike[1];
  // Sem preparação própria, a mão da técnica sai mais cedo e percorre o caminho inteiro, em vez de esperar parada.
  const prepared = !to.hand || to.prepare[to.hand] !== undefined;
  const load = to.strike[0] * (prepared ? 1 : 0.3);
  const ready = Math.min(to.ready, load);
  const release = prepared ? snap : ease;
  const loaded = follow(to.tracks.twist, load);
  const closed = (spot: ArmSpot) => (spot.open ? 0 : 1);
  /** O braço no referencial do tronco: (à frente, à direita, acima do quadril). */
  const poseArm = (side: Side, shift: Vec3) => {
    const sign = signOf(side);
    const a = from.arms[side];
    const b = to.arms[side];
    const middle = to.prepare[side] ?? a;
    // Antes de armar, o braço pode passar por um ponto do caminho, como o punho que sobe rente ao corpo no tettsui.
    const via = side === to.hand ? to.via : null;
    const first = via && t < ready / 2;
    const [start, finish, k] = first
      ? [a, via, ease((2 * t) / ready)]
      : t < load
        ? [via ?? a, middle, ease(Math.min(1, via ? (2 * t) / ready - 1 : t / ready))]
        : [middle, b, release(Math.min(1, (t - load) / (hit - load)))];
    const shoulderAt = (angle: number): Vec3 => ({ x: -Math.sin(angle * DEG) * sign * SHOULDER_HALF, y: Math.cos(angle * DEG) * sign * SHOULDER_HALF, z: SHOULDER_UP });
    const shoulder = shoulderAt(twist);
    // O braço nas duas pontas do caminho.
    const [s0, s1] = [shoulderAt(t < load ? (via && !first ? loaded : from.twist) : loaded), shoulderAt(t < load ? loaded : to.twist)];
    const [b0, b1] = [bend(s0, vec(start.wrist), UPPER_ARM, FOREARM, vec(start.elbow)), bend(s1, vec(finish.wrist), UPPER_ARM, FOREARM, vec(finish.elbow))];
    const [u0, u1] = [unit(add(b0.joint, s0, -1)), unit(add(b1.joint, s1, -1))];
    const [f0, f1] = [unit(add(b0.end, b0.joint, -1)), unit(add(b1.end, b1.joint, -1))];
    // Soco e hikite correm em linha reta; nas defesas e nos golpes circulares, o cotovelo vai na frente e o antebraço estala depois.
    const course = add(b1.end, b0.end, -1);
    const straightness = Math.max(Math.abs(dot(unit(course), f0)), Math.abs(dot(unit(course), f1)));
    const circular = (1 - ramp(straightness, 0.6, 0.85)) * ramp(Math.hypot(course.x, course.y, course.z), 0.05, 0.2);
    const early = t < load ? k : ease(Math.min(1, (t - load) / (hit - load)));
    const upperArm = sweep(u0, u1, sign, early);
    const whip = add(add(shoulder, upperArm, UPPER_ARM), sweep(f0, f1, sign, k), FOREARM);
    const [r0, r1] = [add(vec(start.wrist), s0, -1), add(vec(finish.wrist), s1, -1)];
    const direct = add(shoulder, swing(r0, r1, sign, k));
    const [f, r, up] = clearOfBody(local(add(direct, add(whip, direct, -1), circular)), twist);
    // Com a mão acima da cabeça, o ombro sobe junto.
    const slide = lerp(shoulderSlide(start), shoulderSlide(finish), k);
    const root = { ...shoulder, x: shoulder.x + slide, z: SHOULDER_UP + 0.045 * ease(Math.max(0, Math.min(1, (up - 0.5) / 0.35))) };
    // O cotovelo segue o giro do braço.
    const wrist = { x: f + slide, y: r, z: up };
    const pole = elbowSide(add(wrist, root, -1), upperArm);
    const reach = (by: Vec3) => bend(root, add(wrist, by), UPPER_ARM, FOREARM, pole);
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
    // A mão segue o antebraço, a não ser que a técnica dobre o punho.
    const handOf = (spot: ArmSpot, fore: Vec3) => (spot.fingers ? unit(vec(spot.fingers)) : fore);
    const fore = unit(add(bones.end, bones.joint, -1));
    const fingers = unit(add(handOf(start, fore), add(handOf(finish, fore), handOf(start, fore), -1), k));
    // O antebraço gira no próprio eixo, sempre por dentro, e no golpe só vira no fim do caminho.
    const from0 = rollOf(vec(start.palm), rollAxes(handOf(start, f0), r0, vec(start.elbow), sign));
    const to0 = rollOf(vec(finish.palm), rollAxes(handOf(finish, f1), r1, vec(finish.elbow), sign));
    const turn = Math.abs(to0 - from0) > 200 ? wrap(to0 - from0) : to0 - from0;
    const roll = (from0 + turn * (t < load ? k : ramp(k, 0.45, 1))) * DEG;
    const axes = rollAxes(fingers, add(bones.end, root, -1), pole, sign);
    const palm = add(add(NOWHERE, axes.up, Math.cos(roll)), axes.inward, Math.sin(roll));
    return { ...bones, root, fingers, palm, open: Boolean((k > 0.5 ? finish : start).open), grip: lerp(closed(start), closed(finish), ease(k)) };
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
  return bySide(leading, ahead, behind);
}

/** Meia janela da média no tempo, em partes do movimento. */
const STEADY = 0.035;

/**
 * Os braços sem solavancos: cada instante é a média dos vizinhos, e os ossos se ajustam ao resultado.
 * A janela fecha nas pontas, então o começo e o fim do movimento não mudam.
 */
function steadyArms(from: Keyframe, to: Keyframe, t: number): Record<Side, ArmPose> {
  const now = armsBetween(from, to, t);
  const half = Math.min(STEADY, t, 1 - t);
  if (half <= 0) return now;
  const near = [-1, -0.5, 0.5, 1].map((k) => armsBetween(from, to, t + k * half));
  const steady = (side: Side): ArmPose => {
    const mean = (key: "joint" | "end" | "fingers" | "palm") => near.reduce((sum, arms) => add(sum, arms[side][key], 0.2), add(NOWHERE, now[side][key], 0.2));
    const { root } = now[side];
    return { ...now[side], ...bend(root, mean("end"), UPPER_ARM, FOREARM, add(mean("joint"), root, -1)), fingers: unit(mean("fingers")), palm: unit(mean("palm")) };
  };
  return { left: steady("left"), right: steady("right") };
}

function bodyBetween(from: Keyframe, to: Keyframe, t: number): Body {
  const now = (key: keyof Keyframe["tracks"]) => follow(to.tracks[key], t);
  const yaw = now("yaw");
  // Ao chegar, o olhar anterior passa a contar a partir da mesma volta do novo.
  const glance = lerp(wrap(from.gaze - from.yaw), wrap(to.gaze - to.yaw), ease(Math.min(1, t * 1.7)));
  // Nos giros, a cabeça vai na frente e o corpo a segue.
  const spotting = clamp(to.yaw - yaw, 60) * ease(Math.min(1, t / 0.3));
  const gaze = yaw + clamp(glance + spotting, Math.max(85, Math.abs(glance)));
  const [lean, roll] = [now("lean") * DEG, now("roll") * DEG];

  // O referencial do tronco: braços e ombros acompanham a inclinação da coluna.
  const spine = place(yaw, [Math.sin(lean) * Math.cos(roll), Math.sin(roll), Math.cos(lean) * Math.cos(roll)]);
  const flatRight = place(yaw, [0, 1, 0]);
  const right = unit(add(flatRight, spine, -dot(flatRight, spine)));
  const flatFront = place(yaw, [1, 0, 0]);
  const square = add(flatFront, spine, -dot(flatFront, spine));
  const front = unit(add(square, right, -dot(square, right)));
  const inTorso = ([f, r, up]: Local): Vec3 => add(add(add(NOWHERE, front, f), right, r), spine, up);

  const { center, legs } = legsBetween(to, t);
  const pose = steadyArms(from, to, t);
  const arm = (side: Side): Arm => {
    const { fingers: pointing, palm, open, grip, ...bones } = pose[side];
    const [root, joint, end] = [bones.root, bones.joint, bones.end].map((p) => add(center, inTorso(local(p))));
    const reach = open ? 0.17 : 0.08;
    let fingers = unit(inTorso(local(pointing)));
    // Com a mão no chão, o punho dobra e os dedos ficam apoiados.
    const drop = Math.min(0, Math.max(-1, (0.02 - end.z) / reach));
    if (fingers.z < drop) {
      const level = Math.hypot(fingers.x, fingers.y);
      const along = level > 0.05 ? { x: fingers.x / level, y: fingers.y / level } : { x: front.x, y: front.y };
      const rest = Math.sqrt(1 - drop ** 2);
      fingers = { x: along.x * rest, y: along.y * rest, z: drop };
    }
    return { root, joint, end, tip: add(end, fingers, reach), open, grip, palm: unit(inTorso(local(palm))) };
  };

  return {
    center,
    head: add(add(center, spine, HEAD_UP), place(gaze, [0.02, 0, 0])),
    spine,
    yaw,
    gaze,
    breath: 0,
    legs,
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
