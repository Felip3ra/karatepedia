import { bend, bodyAt, SHANK, THIGH, type Arm, type Body, type KataMotion, type Limb, type Vec3 } from "./kata-motion";

/**
 * O que separa um corpo de um boneco: o golpe arranca devagar e chega de uma vez, o peso vai para a perna de apoio
 * durante o passo, o punho só fecha no fim, o corpo vibra no kime e respira. Tudo parte da pose de kata-motion e não
 * muda o começo nem o fim de cada movimento.
 */
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (x: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));
const smooth = (x: number, a: number, b: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const add = (a: Vec3, b: Vec3, k = 1): Vec3 => ({ x: a.x + b.x * k, y: a.y + b.y * k, z: a.z + b.z * k });

/** Quando o golpe sai e quando chega, em partes da duração do movimento. */
const HAND = { release: 0.62, impact: 0.84 } as const;
/** O chute chega mais tarde: a perna não fica esticada no ar, recolhe logo em seguida. */
const KICK = { release: 0.68, impact: 0.9 } as const;
interface Timing {
  readonly release: number;
  readonly impact: number;
}
/** Altura do quadril acima da qual o corpo está no ar. */
const AIRBORNE = 1.1;
/** Quanto o quadril se aproxima do pé de apoio no meio do passo, em metros. */
const WEIGHT_SHIFT = 0.05;
/** Por quanto tempo ele continua respirando depois de parar, em segundos. */
export const REST_SECONDS = 12;

/** Os quatro pontos por onde o tempo passa: a preparação dura mais, e o golpe, menos. */
function hurry(t: number, [load, hit]: readonly [number, number], { release, impact }: Timing, slow: boolean): number {
  if (slow) return t;
  const from = [0, release, impact, 1];
  const to = [0, load, hit, 1];
  const slope = from.slice(1).map((x, i) => (to[i + 1] - to[i]) / (x - from[i]));
  const tangent = [slope[0], ...[1, 2].map((i) => (2 * slope[i - 1] * slope[i]) / (slope[i - 1] + slope[i])), slope[2]];
  const i = t < from[1] ? 0 : t < from[2] ? 1 : 2;
  const h = from[i + 1] - from[i];
  const k = (t - from[i]) / h;
  return to[i] * (1 + 2 * k) * (1 - k) ** 2 + tangent[i] * h * k * (1 - k) ** 2 + to[i + 1] * k * k * (3 - 2 * k) + tangent[i + 1] * h * k * k * (k - 1);
}

/** O instante do corpo e o golpe do tempo em que ele está, já com o ritmo acertado. */
function moment(motion: KataMotion, index: number, t: number) {
  const to = motion[index];
  const poses = [...(to.stages ?? []), to];
  const beat = Math.min(poses.length - 1, Math.floor(t * poses.length));
  const own = t * poses.length - beat;
  const pose = poses[beat];
  // No salto, quem manda é a gravidade: o tempo corre igual do começo ao fim.
  const flying = pose.tracks.hip.some(([, height]) => height > AIRBORNE);
  const timing: Timing = flying ? { release: pose.strike[0], impact: pose.strike[1] } : pose.kick ? KICK : HAND;
  const at = hurry(own, pose.strike, timing, to.tempo === "slow");
  return { pose, at, own, ...timing, overall: (beat + at) / poses.length };
}

/** Gira um ponto em torno do quadril, para a frente do corpo. */
function tip(p: Vec3, center: Vec3, yaw: number, angle: number): Vec3 {
  const [fx, fy] = [Math.sin((yaw * Math.PI) / 180), Math.cos((yaw * Math.PI) / 180)];
  const d = add(p, center, -1);
  const ahead = d.x * fx + d.y * fy;
  const [c, s] = [Math.cos(angle), Math.sin(angle)];
  const [forward, up] = [ahead * c + d.z * s, d.z * c - ahead * s];
  return { x: p.x + fx * (forward - ahead), y: p.y + fy * (forward - ahead), z: center.z + up };
}

/** Leva o quadril para o lado sem tirar os pés do lugar nem esticar as pernas. */
function shiftHips(body: Body, by: Vec3): { center: Vec3; legs: Body["legs"]; moved: Vec3 } {
  const reach = (THIGH + SHANK - 0.003) ** 2;
  let k = 1;
  for (const { root, end } of Object.values(body.legs)) {
    // O maior deslocamento em que esta perna ainda alcança o pé.
    const d = add(root, end, -1);
    const [a, b, c] = [by.x ** 2 + by.y ** 2 + by.z ** 2, 2 * (d.x * by.x + d.y * by.y + d.z * by.z), d.x ** 2 + d.y ** 2 + d.z ** 2 - reach];
    if (a < 1e-10) continue;
    k = c >= 0 ? (b < 0 ? k : 0) : Math.min(k, (-b + Math.sqrt(b * b - 4 * a * c)) / (2 * a));
  }
  const moved = { x: by.x * k, y: by.y * k, z: by.z * k };
  const leg = (old: Limb): Limb => {
    const root = add(old.root, moved);
    const middle = add(add(old.root, old.end), old.joint, -2);
    // O joelho continua apontando para o mesmo lado.
    const pole = { x: -middle.x, y: -middle.y, z: -middle.z };
    const { joint, end } = bend(root, old.end, THIGH, SHANK, pole);
    return { root, joint, end, tip: add(old.tip, add(end, old.end, -1)) };
  };
  return { center: add(body.center, moved), legs: { left: leg(body.legs.left), right: leg(body.legs.right) }, moved };
}

/** Acompanha o boneco ao longo da kata. Guarda a respiração de um movimento para o outro. */
export class Life {
  private breath = 0;
  private last: number | null = null;

  /** O corpo no movimento `index`, `t` (0 a 1) do caminho, `seconds` depois de o movimento começar; `now` em milissegundos. */
  at(motion: KataMotion, index: number, t: number, duration: number, seconds: number, now: number): Body {
    const passed = this.last === null ? 1 / 60 : clamp((now - this.last) / 1000, 0, 0.1);
    this.last = now;
    const { pose, at, own, overall, release, impact } = moment(motion, index, t);
    const body = bodyAt(motion, index, overall);
    const beats = 1 + (motion[index].stages?.length ?? 0);
    const beatSeconds = duration / 1000 / beats;
    /** Segundos desde o impacto do golpe atual; negativo antes dele. */
    const since = t < 1 ? (own - impact) * beatSeconds : (1 - impact) * beatSeconds + Math.max(0, seconds - duration / 1000);
    const slow = motion[index].tempo === "slow";
    const striking = index > 0 && (pose.hand !== null || pose.kick !== null);

    // Enche o peito na preparação, solta o ar no golpe e, parado, volta a respirar devagar.
    const calm = 0.45 * Math.sin(now / 620) * clamp((REST_SECONDS - seconds) / 3);
    const wanted = !striking ? calm : since < 0 ? smooth(own, 0.05, release) : lerp(-0.7, calm, smooth(since, 0.35, 1.6));
    this.breath += (wanted - this.breath) * (1 - Math.exp(-passed / (since >= 0 && since < 0.3 ? 0.05 : 0.18)));

    // No meio do passo, o peso fica sobre o pé que não se move.
    const planted = (["left", "right"] as const).filter((side) => {
      const [[, from], [, to]] = [pose.steps[side][0], pose.steps[side].at(-1)!];
      return pose.steps[side].length < 3 && Math.hypot(to.x - from.x, to.y - from.y) < 0.1 && Math.max(from.z, to.z) < 0.2;
    });
    let weight: Vec3 = { x: 0, y: 0, z: 0 };
    if (index > 0 && t < 1 && planted.length === 1) {
      const foot = body.legs[planted[0]].end;
      const [dx, dy] = [foot.x - body.center.x, foot.y - body.center.y];
      const far = Math.hypot(dx, dy);
      const k = (WEIGHT_SHIFT * smooth(at, 0.02, 0.4) * (1 - smooth(at, 0.45, 0.82)) * Math.min(1, far / 0.12)) / (far || 1);
      weight = { x: dx * k, y: dy * k, z: 0 };
    }
    // Ninguém fica imóvel: parado, o corpo oscila alguns milímetros.
    const idle = 0.0035 * clamp((REST_SECONDS - seconds) / 3) * smooth(since, 0.3, 1.2);
    weight = add(weight, { x: Math.sin(now / 900) * idle, y: Math.sin(now / 1270 + 1) * idle, z: 0 });
    const { center, legs, moved } = shiftHips(body, weight);

    // No impacto, o tronco para de uma vez e vibra um instante.
    const jolt = striking && !slow && since > 0 ? 0.02 * Math.exp(-since / 0.075) * Math.sin(since * 2 * Math.PI * 7.5) : 0;
    const lift: Vec3 = { x: 0, y: 0, z: 0.004 * this.breath };
    const carry = (p: Vec3) => add(tip(add(p, moved), center, body.yaw, jolt), lift);
    const turn = (d: Vec3) => add(tip(add(center, d), center, body.yaw, jolt), center, -1);
    const arm = (a: Arm, technique: boolean): Arm => {
      // A mão viaja relaxada e só aperta quando o golpe chega.
      const loose = index > 0 && !slow ? 0.22 * smooth(own, 0.08, 0.3) * (1 - smooth(own, impact - 0.07, impact)) * (technique ? 1 : 0.7) : 0;
      return { ...a, root: carry(a.root), joint: carry(a.joint), end: carry(a.end), tip: carry(a.tip), palm: turn(a.palm), grip: a.grip * (1 - loose) };
    };
    return {
      ...body,
      center,
      legs,
      head: carry(body.head),
      spine: turn(body.spine),
      breath: this.breath,
      arms: { left: arm(body.arms.left, body.hand === "left"), right: arm(body.arms.right, body.hand === "right") },
    };
  }
}
