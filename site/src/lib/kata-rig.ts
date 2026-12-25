import * as THREE from "three";
import type { Side } from "./kata-choreography";
import type { Arm, Body, Limb, Vec3 } from "./kata-motion";

/**
 * O esqueleto do karateca: leva as posições calculadas em kata-motion para os ossos do modelo.
 * Cada osso tem um referencial na pose de repouso e outro na pose atual; a matriz do osso é a passagem de um para o outro.
 */
type V = THREE.Vector3;
const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
/** Do mundo da kata (z para cima) para o da Three.js (y para cima). */
export const world = (p: Vec3) => v(p.x, p.z, -p.y);
const UP = v(0, 1, 0);
const toward = (from: V, to: V) => to.clone().sub(from).normalize();

export interface RigData {
  readonly bones: readonly string[];
  readonly heads: readonly (readonly [number, number, number])[];
  /** Pontas dos dedos. */
  readonly tips: Readonly<Record<string, readonly [number, number, number]>>;
}

/** Orientação com o eixo Y na direção dada e o Z o mais perto possível de `hint`. */
function frame(y: V, hint: V): THREE.Quaternion {
  const z = hint.clone().addScaledVector(y, -hint.dot(y)).normalize();
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(y.clone().cross(z), y, z));
}

const SUFFIX = { left: "L", right: "R" } as const;
const FINGERS = [1, 2, 3, 4, 5] as const;
/** Quanto cada parte do dedo dobra em direção à palma, em graus: mão aberta e punho fechado. */
const CURL = { open: [4, 9, 13], fist: [72, 168, 232] } as const;
/** Direção das três partes do polegar: para os dedos, para a palma e para o lado do indicador. */
const THUMB = {
  open: [[0.82, 0.38, 0.42], [0.97, 0.22, 0.02], [0.96, 0.16, -0.22]],
  fist: [[0.8, 0.42, 0.42], [0.62, 0.42, -0.66], [0.12, -0.1, -0.98]],
} as const;

interface HandRest {
  readonly wrist: V;
  readonly turn: THREE.Quaternion;
}

export class Rig {
  /** Matriz de cada osso, da pose de repouso para a atual. */
  readonly matrices: THREE.Matrix4[];
  private readonly index: Map<string, number>;
  private readonly rest = new Map<string, V>();
  private readonly restFrames = new Map<string, THREE.Quaternion>();
  private readonly hands: Record<Side, HandRest>;

  constructor(private readonly data: RigData) {
    this.index = new Map(data.bones.map((name, i) => [name, i]));
    this.matrices = data.bones.map(() => new THREE.Matrix4());
    data.bones.forEach((name, i) => this.rest.set(name, v(...data.heads[i])));
    for (const [name, p] of Object.entries(data.tips)) this.rest.set(`${name}tip`, v(...p));

    const torso = frame(UP, v(0, 0, 1));
    for (const name of ["pelvis", "spine", "chest", "upper", "neck", "head"]) this.restFrames.set(name, torso);
    const hand = (side: Side): HandRest => {
      const s = SUFFIX[side];
      const at = (name: string) => this.rest.get(name + s)!;
      const [shoulder, elbow, wrist] = [at("armA"), at("foreA"), at("hand")];
      const [upper, fore] = [toward(shoulder, elbow), toward(elbow, wrist)];
      const hinge = upper.clone().cross(fore);
      this.restFrames.set(`clavicle${s}`, frame(toward(at("clavicle"), shoulder), v(0, 0, 1)));
      for (const n of ["armA", "armB"]) this.restFrames.set(n + s, frame(upper, hinge));
      for (const n of ["foreA", "foreB"]) this.restFrames.set(n + s, frame(fore, hinge));

      const [hip, knee, ankle, ball] = [at("thighA"), at("shinA"), at("foot"), at("toes")];
      for (const n of ["thighA", "thighB"]) this.restFrames.set(n + s, frame(toward(hip, knee), v(1, 0, 0)));
      for (const n of ["shinA", "shinB"]) this.restFrames.set(n + s, frame(toward(knee, ankle), v(1, 0, 0)));
      const ahead = ball.clone().sub(ankle).setY(0).normalize();
      for (const n of ["foot", "toes"]) this.restFrames.set(n + s, frame(ahead, UP));

      const knuckle = (f: number) => this.rest.get(`finger${f}1${s}`)!;
      const fingers = [2, 3, 4, 5].reduce((sum, f) => sum.add(knuckle(f)), v()).multiplyScalar(0.25).sub(wrist).normalize();
      const palm = fingers.clone().cross(knuckle(5).clone().sub(knuckle(2))).normalize();
      const curled = this.rest.get(`finger33${s}tip`)!.clone().sub(knuckle(3)).dot(palm) > 0;
      const turn = frame(fingers, curled ? palm : palm.negate());
      this.restFrames.set(`hand${s}`, turn);
      return { wrist, turn };
    };
    this.hands = { left: hand("left"), right: hand("right") };
  }

  private put(name: string, position: V, turn: THREE.Quaternion, scale?: V) {
    const m = this.matrices[this.index.get(name)!];
    const from = this.restFrames.get(name)!;
    // Repouso → origem → referencial do osso → mundo.
    m.compose(position, turn, scale ?? v(1, 1, 1));
    m.multiply(new THREE.Matrix4().makeRotationFromQuaternion(from.clone().invert()));
    const h = this.rest.get(name)!;
    m.multiply(new THREE.Matrix4().makeTranslation(-h.x, -h.y, -h.z));
  }

  /** Onde um ponto do repouso fica quando acompanha um osso. */
  private carried(bone: string, point: string) {
    return this.rest.get(point)!.clone().applyMatrix4(this.matrices[this.index.get(bone)!]);
  }

  pose(body: Body) {
    const across = (l: Vec3, r: Vec3) => world(r).sub(world(l)).normalize();
    const hipSide = across(body.legs.left.root, body.legs.right.root);
    const shoulderSide = across(body.arms.left.root, body.arms.right.root);
    const spine = world(body.spine);
    const center = world(body.center);

    // Tronco: o quadril segue as pernas, o peito segue os ombros, e a coluna divide o giro entre os dois.
    const hipUp = UP.clone().lerp(spine, 0.3).normalize();
    const pelvis = frame(hipUp, hipUp.clone().cross(hipSide));
    this.put("pelvis", center, pelvis);
    const chest = frame(spine, spine.clone().cross(shoulderSide));
    const shoulders = this.rest.get("armAL")!.clone().add(this.rest.get("armAR")!).multiplyScalar(0.5);
    const collar = center.clone().addScaledVector(spine, 0.47);
    const inChest = (name: string) => this.rest.get(name)!.clone().sub(shoulders).applyQuaternion(chest).add(collar);
    const breath = v(1 + 0.006 * body.breath, 1, 1 + 0.03 * body.breath);
    for (const [name, k] of [["spine", 0.3], ["chest", 0.72], ["upper", 1]] as const) {
      const at = this.carried("pelvis", name).lerp(inChest(name), THREE.MathUtils.smoothstep(k, 0, 1));
      this.put(name, at, pelvis.clone().slerp(chest, k), k > 0.5 ? breath : undefined);
    }

    // A cabeça olha na direção do olhar e se inclina só um pouco com a coluna.
    const gaze = THREE.MathUtils.degToRad(body.gaze);
    const headUp = UP.clone().lerp(spine, 0.35).normalize();
    const face = frame(headUp, v(Math.sin(gaze), -0.03, -Math.cos(gaze)));
    this.put("neck", this.carried("upper", "neck"), chest.clone().slerp(face, 0.5));
    this.put("head", this.carried("neck", "head"), face);

    for (const side of ["left", "right"] as const) {
      this.poseArm(side, body.arms[side], chest);
      this.poseLeg(side, body.legs[side]);
    }
  }

  private poseArm(side: Side, arm: Arm, chest: THREE.Quaternion) {
    const s = SUFFIX[side];
    const [shoulder, elbow, wrist] = [world(arm.root), world(arm.joint), world(arm.end)];
    const [upper, fore] = [toward(shoulder, elbow), toward(elbow, wrist)];
    const front = v(0, 0, 1).applyQuaternion(chest);
    const collarbone = this.carried("upper", `clavicle${s}`);
    this.put(`clavicle${s}`, collarbone, frame(toward(collarbone, shoulder), front));

    const hinge = upper.clone().cross(fore);
    const full = frame(upper, hinge);
    // Perto do ombro, o braço ainda não girou no próprio eixo: o giro se espalha até o cotovelo.
    const from = this.restFrames.get(`armA${s}`)!;
    const hanging = chest.clone().multiply(from);
    const swing = new THREE.Quaternion().setFromUnitVectors(v(0, 1, 0).applyQuaternion(hanging), upper).multiply(hanging);
    this.put(`armA${s}`, shoulder, swing.slerp(full, 0.5));
    const along = (a: string, b: string, c: string, p: V, q: V) => {
      const [start, middle, end] = [a, b, c].map((n) => this.rest.get(n + s)!);
      return p.clone().lerp(q, start.distanceTo(middle) / start.distanceTo(end));
    };
    this.put(`armB${s}`, along("armA", "armB", "foreA", shoulder, elbow), full);

    const palm = world(arm.palm);
    const hand = frame(toward(wrist, world(arm.tip)), palm);
    const forearm = frame(fore, hinge);
    this.put(`foreA${s}`, elbow, forearm);
    // O antebraço acompanha metade do giro da mão, como o rádio em volta da ulna.
    const rolled = frame(fore, v(0, 0, 1).applyQuaternion(hand));
    const same = frame(this.restDirection(s), v(0, 0, 1).applyQuaternion(this.hands[side].turn));
    const neutral = same.invert().multiply(this.restFrames.get(`foreA${s}`)!);
    this.put(`foreB${s}`, along("foreA", "foreB", "hand", elbow, wrist), forearm.clone().slerp(rolled.multiply(neutral), 0.6));
    this.put(`hand${s}`, wrist, hand);
    this.poseFingers(side, hand, arm.grip);
  }

  private restDirection(s: string) {
    return toward(this.rest.get(`foreA${s}`)!, this.rest.get(`hand${s}`)!);
  }

  private poseFingers(side: Side, hand: THREE.Quaternion, grip: number) {
    const s = SUFFIX[side];
    const rest = this.hands[side];
    const [dir, palm] = [v(0, 1, 0).applyQuaternion(hand), v(0, 0, 1).applyQuaternion(hand)];
    const index = this.rest.get(`finger21${s}`)!.clone().sub(this.rest.get(`finger51${s}`)!);
    // Para o lado do indicador, a partir do eixo da mão em repouso.
    const thumbward = Math.sign(index.dot(v(1, 0, 0).applyQuaternion(rest.turn)));
    const side3 = v(1, 0, 0).applyQuaternion(hand).multiplyScalar(thumbward);
    const [restDir, restPalm] = [v(0, 1, 0).applyQuaternion(rest.turn), v(0, 0, 1).applyQuaternion(rest.turn)];
    for (const f of FINGERS) {
      let at = this.carried(`hand${s}`, `finger${f}1${s}`);
      for (const p of [1, 2, 3] as const) {
        const name = `finger${f}${p}${s}`;
        const next = p === 3 ? `${name}tip` : `finger${f}${p + 1}${s}`;
        const bone = this.rest.get(next)!.clone().sub(this.rest.get(name)!);
        const restBone = bone.clone().normalize();
        let to: V;
        let hint: V;
        if (f === 1) {
          const [a, b] = [THUMB.open[p - 1], THUMB.fist[p - 1]].map(([x, y, z]) => v().addScaledVector(dir, x).addScaledVector(palm, y).addScaledVector(side3, z).normalize());
          to = a.lerp(b, grip).normalize();
          hint = palm;
          this.restFrames.set(name, frame(restBone, restPalm));
        } else {
          const angle = THREE.MathUtils.degToRad(THREE.MathUtils.lerp(CURL.open[p - 1], CURL.fist[p - 1] - (f - 3) * 2, grip));
          to = dir.clone().multiplyScalar(Math.cos(angle)).addScaledVector(palm, Math.sin(angle));
          hint = palm.clone().multiplyScalar(Math.cos(angle)).addScaledVector(dir, -Math.sin(angle));
          const bent = Math.atan2(restBone.dot(restPalm), restBone.dot(restDir));
          this.restFrames.set(name, frame(restBone, restPalm.clone().multiplyScalar(Math.cos(bent)).addScaledVector(restDir, -Math.sin(bent))));
        }
        this.put(name, at, frame(to, hint));
        at = at.clone().addScaledVector(to, bone.length());
      }
    }
  }

  private poseLeg(side: Side, leg: Limb) {
    const s = SUFFIX[side];
    const [hip, knee, ankle] = [world(leg.root), world(leg.joint), world(leg.end)];
    const [thigh, shin] = [toward(hip, knee), toward(knee, ankle)];
    const hinge = thigh.clone().cross(shin).normalize();
    const [upper, lower] = [frame(thigh, hinge), frame(shin, hinge)];
    const between = (a: string, b: string, c: string, p: V, q: V) => {
      const [start, middle, end] = [a, b, c].map((n) => this.rest.get(n + s)!);
      return p.clone().lerp(q, start.distanceTo(middle) / start.distanceTo(end));
    };
    this.put(`thighA${s}`, hip, upper);
    this.put(`thighB${s}`, between("thighA", "thighB", "shinA", hip, knee), upper);
    this.put(`shinA${s}`, knee, lower);
    this.put(`shinB${s}`, between("shinA", "shinB", "foot", knee, ankle), lower);

    const ahead = toward(ankle, world(leg.tip));
    // No chão, a sola fica na horizontal; no ar, o pé acompanha a canela.
    const upright = UP.clone().lerp(shin.clone().negate(), THREE.MathUtils.smoothstep(ankle.y, 0.16, 0.35));
    const foot = frame(ahead, upright);
    this.put(`foot${s}`, ankle, foot);
    // Com o calcanhar no ar e a ponta no chão, os dedos ficam apoiados.
    const ball = this.carried(`foot${s}`, `toes${s}`);
    const flat = v(ahead.x, 0, ahead.z).normalize();
    const resting = ahead.y < 0 ? 1 - THREE.MathUtils.smoothstep(ball.y, 0.045, 0.1) : 0;
    this.put(`toes${s}`, ball, foot.clone().slerp(frame(flat, UP), resting));
  }
}
