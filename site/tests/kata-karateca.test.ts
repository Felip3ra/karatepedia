import { readFileSync } from "node:fs";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { beforeAll, describe, expect, it } from "vitest";
import { karateca } from "@/lib/kata-karateca";
import { Life } from "@/lib/kata-life";
import { ANIMATED_KATAS } from "@/lib/kata-choreography";
import { bodyAt, paceOf, planKata, type KataMotion, type Vec3 } from "@/lib/kata-motion";
import { Rig, world, type RigData } from "@/lib/kata-rig";
import type { KataFigure3d } from "@/lib/kata-scene";
import { content } from "./content";

const technique = new Map(content.techniques.map((t) => [t.id, { slug: t.slug }]));
const plan = (slug: string) => planKata(slug, content.katas.find((k) => k.slug === slug)!.movements.map((m) => ({ technique: technique.get(m.techniqueId) ?? null })))!;
const motion = plan("heian-shodan");
const distance = (a: Vec3, b: Vec3) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
const SIDES = ["left", "right"] as const;
const FRAME = 1000 / 60;
const DURATION = 1120;

/** Toca a kata a 60 quadros por segundo, com uma pausa entre um movimento e outro. */
function play(visit: (body: ReturnType<Life["at"]>, index: number, t: number) => void) {
  const life = new Life();
  let now = 0;
  for (let index = 1; index < motion.length; index++) {
    for (let ms = 0; ms <= 1600; ms += FRAME) {
      const t = Math.min(1, ms / DURATION);
      visit(life.at(motion, index, t, DURATION, ms / 1000, (now += FRAME)), index, t);
    }
  }
}

describe("movimento do karateca", () => {
  it("não estica os ossos nem tira o pé de apoio do lugar", () => {
    play((body, index) => {
      for (const side of SIDES) {
        const [arm, leg] = [body.arms[side], body.legs[side]];
        expect(distance(arm.root, arm.joint)).toBeCloseTo(0.28);
        expect(distance(arm.joint, arm.end)).toBeCloseTo(0.26);
        expect(distance(leg.root, leg.joint)).toBeCloseTo(0.45);
        expect(distance(leg.joint, leg.end)).toBeCloseTo(0.44);
        if (motion[index].steps[side].length < 3) expect(distance(leg.end, motion[index - 1].feet[side]), `${index}, pé ${side}`).toBeLessThan(0.05);
      }
    });
  });

  it("termina cada movimento na posição da kata", () => {
    play((body, index, t) => {
      if (t < 1) return;
      const goal = bodyAt(motion, index, 1);
      for (const side of SIDES) {
        expect(distance(body.arms[side].end, goal.arms[side].end), `${index}, mão ${side}`).toBeLessThan(0.03);
        expect(distance(body.legs[side].end, goal.legs[side].end), `${index}, pé ${side}`).toBeLessThan(0.001);
      }
    });
  });

  it("o golpe chega ao máximo de velocidade perto do fim, com a mão fechando só no impacto", () => {
    let before: Vec3 | null = null;
    let fastest = { speed: 0, t: 0 };
    play((body, index, t) => {
      if (index !== 2) return;
      const hand = body.arms[motion[2].hand!];
      const speed = before ? distance(hand.end, before) : 0;
      if (speed > fastest.speed) fastest = { speed, t };
      before = hand.end;
      if (Math.abs(t - 0.6) < 0.01) expect(hand.grip).toBeLessThan(0.85);
      if (t === 1) expect(hand.grip).toBeCloseTo(1);
    });
    expect(fastest.t).toBeGreaterThan(0.65);
    expect(fastest.t).toBeLessThan(0.85);
  });
});

describe.each([...ANIMATED_KATAS])("%s com o karateca", (slug) => {
  const kata: KataMotion = plan(slug);

  it("mantém os ossos, o pé de apoio e a posição final", () => {
    const life = new Life();
    const worst = { bone: 0, slide: 0, finish: 0 };
    let now = 0;
    for (let index = 1; index < kata.length; index++) {
      const duration = DURATION * paceOf(kata, index);
      const still = SIDES.filter((side) => {
        const steps = kata[index].steps[side];
        return !kata[index].stages && steps.length < 3 && distance(steps[0][1], steps.at(-1)![1]) < 0.001;
      });
      const frames = Math.round(duration / 32);
      for (let f = 0; f <= frames; f++) {
        const body = life.at(kata, index, f / frames, duration, f * 0.032, (now += 32));
        for (const side of SIDES) {
          const leg = body.legs[side];
          worst.bone = Math.max(worst.bone, Math.abs(distance(leg.root, leg.joint) - 0.45), Math.abs(distance(leg.joint, leg.end) - 0.44));
          if (still.includes(side)) worst.slide = Math.max(worst.slide, distance(leg.end, kata[index - 1].feet[side]));
          if (f === frames) worst.finish = Math.max(worst.finish, distance(leg.end, bodyAt(kata, index, 1).legs[side].end));
        }
      }
    }
    expect(worst.bone).toBeLessThan(0.001);
    expect(worst.slide).toBeLessThan(0.05);
    expect(worst.finish).toBeLessThan(0.001);
  });
});

describe("modelo do karateca", () => {
  const file = readFileSync("public/models/karateca.glb");
  let model: THREE.Object3D;
  let figure: KataFigure3d;
  beforeAll(async () => {
    const parse = async () => (await new GLTFLoader().parseAsync(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength) as ArrayBuffer, "")).scene;
    model = await parse();
    figure = karateca(await parse());
  });

  it("cabe em um celular", () => expect(file.byteLength).toBeLessThan(1_200_000));

  it("leva as juntas do modelo às posições calculadas", () => {
    const data = model.userData as RigData;
    const rig = new Rig(data);
    const joint = (name: string) => {
      const i = data.bones.indexOf(name);
      return new THREE.Vector3(...data.heads[i]).applyMatrix4(rig.matrices[i]);
    };
    for (let index = 0; index < motion.length; index++) {
      for (const t of [0.3, 0.7, 1]) {
        const body = bodyAt(motion, index, t);
        rig.pose(body);
        for (const [side, s] of [["left", "L"], ["right", "R"]] as const) {
          for (const [bone, at] of [["foreA", body.arms[side].joint], ["hand", body.arms[side].end], ["shinA", body.legs[side].joint], ["foot", body.legs[side].end]] as const) {
            expect(joint(bone + s).distanceTo(world(at)), `${index}, ${bone}${s}`).toBeLessThan(0.005);
          }
        }
        for (const m of rig.matrices) expect(m.determinant()).toBeGreaterThan(0.5);
      }
    }
  });

  it("o kimono acompanha o corpo sem se rasgar", () => {
    const meshes: THREE.Mesh[] = [];
    figure.object.traverse((o) => o instanceof THREE.Mesh && ["jacket", "trousers"].includes((o.material as THREE.Material).name) && meshes.push(o));
    expect(meshes).toHaveLength(2);
    const center = new THREE.Vector3();
    play((body, index, t) => {
      if (index > 4) return;
      figure.update(body, FRAME / 1000);
      if (Math.round(t * 10) % 5) return;
      center.copy(world(body.center));
      for (const { geometry } of meshes) {
        geometry.computeBoundingSphere();
        const { center: middle, radius } = geometry.boundingSphere!;
        expect(radius, `${index}, t=${t}`).toBeLessThan(1.1);
        expect(middle.distanceTo(center), `${index}, t=${t}`).toBeLessThan(0.7);
      }
    });
  });
});
