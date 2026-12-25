import { describe, expect, it } from "vitest";
import { ANIMATED_KATAS, choreographyOf } from "@/lib/kata-choreography";
import { beatsOf, bodyAt, paceOf, planKata, SLOW, tempoOf, type Vec3 } from "@/lib/kata-motion";
import { STANCES } from "@/lib/kata-poses";
import { content } from "./content";

const technique = new Map(content.techniques.map((t) => [t.id, { slug: t.slug }]));
const sequence = (slug: string) =>
  content.katas
    .find((k) => k.slug === slug)!
    .movements.map((m) => ({ ...m, technique: technique.get(m.techniqueId) ?? null, stance: technique.get(m.stanceId)?.slug ?? "" }));
const distance = (a: Vec3, b: Vec3) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
const SIDES = ["left", "right"] as const;

/** Base do site que cada base do boneco representa. */
const STANCE_SLUGS: Record<keyof typeof STANCES, readonly string[]> = {
  zen: ["zenkutsu-dachi"],
  kok: ["kokutsu-dachi"],
  kiba: ["kiba-dachi"],
  shiko: ["shiko-dachi"],
  hachi: ["hachiji-dachi"],
  kutsu: ["hachiji-dachi"],
  kutsuW: ["hachiji-dachi"],
  heis: ["heisoku-dachi"],
  kosa: ["kosa-dachi"],
  cross: ["kosa-dachi"],
  reno: ["renoji-dachi"],
  crane: ["kata-ashi-dachi"],
  mae: ["kata-ashi-dachi"],
  maeJ: ["kata-ashi-dachi"],
  keage: ["kata-ashi-dachi"],
  kekomi: ["kata-ashi-dachi"],
  mika: ["kata-ashi-dachi"],
  hiza: ["kata-ashi-dachi"],
  fuse: ["zenkutsu-dachi"],
  gyaku: ["zenkutsu-dachi"],
  han: ["hangetsu-dachi"],
  neko: ["neko-ashi-dachi"],
  knee: ["hiza-dachi"],
  craneB: ["kata-ashi-dachi"],
  half: ["zenkutsu-dachi"],
  bow: ["hachiji-dachi"],
  yuka: ["hiza-dachi"],
  crouch: ["hiza-dachi"],
  nekoG: ["neko-ashi-dachi"],
  mah: ["neko-ashi-dachi"],
  fud: ["fudo-dachi"],
  san: ["sanchin-dachi"],
  kekomiC: ["kata-ashi-dachi"],
  musu: ["musubi-dachi"],
  mawa: ["kata-ashi-dachi"],
  ushi: ["kata-ashi-dachi"],
};

/** Onde a direção cadastrada não é a do olhar nem a do corpo do boneco: o boneco segue a nota do movimento. */
const DIRECTION_EXCEPTIONS = ["heian-sandan 19", "heian-sandan 20"];

describe.each(ANIMATED_KATAS)("boneco da kata %s", (slug) => {
  const movements = sequence(slug);
  const cues = choreographyOf(slug)!;
  const motion = planKata(slug, movements)!;
  /** Cada tempo de cada movimento, com a posição de onde ele sai. */
  const beats = movements.flatMap((m, i) => {
    const [from, to, cue] = [motion[i], motion[i + 1], cues[i]];
    const where = `${slug} ${m.number}`;
    const poses = [from, ...(to.stages ?? []), { ...to, stages: undefined }];
    return [...(cue.stages ?? []), cue].map((beat, b) => ({ where: poses.length > 2 ? `${where}${"abcd"[b]}` : where, cue: beat, pair: [poses[b], poses[b + 1]] }));
  });

  it("tem uma pose por movimento, com a técnica, a base, o lado e a direção cadastrados", () => {
    expect(motion).toHaveLength(movements.length + 1);
    movements.forEach((m, i) => {
      const where = `${slug} ${m.number}`;
      expect(STANCE_SLUGS[cues[i].stance], where).toContain(m.stance);
      if (!DIRECTION_EXCEPTIONS.includes(where)) expect([cues[i].body, cues[i].gaze], where).toContain(m.facing);
      const kick = motion[i + 1].kick ?? motion[i + 1].stages?.[0].kick;
      if (m.side === "left" || m.side === "right") expect([cues[i].arms?.side, cues[i].foot, kick], where).toContain(m.side);
    });
  });

  it("o pé de apoio fica no lugar e os ossos não esticam", () => {
    beats.forEach(({ where, cue, pair }) => {
      for (const t of [0.05, 0.25, 0.5, 0.75, 1]) {
        const body = bodyAt(pair, 1, t);
        const { moves } = cue;
        if (moves === "left" || moves === "right") {
          const post = moves === "left" ? "right" : "left";
          const { x, y } = pair[0].feet[post];
          const foot = body.legs[post].end;
          expect(Math.hypot(foot.x - x, foot.y - y), `${where}, t=${t}`).toBeLessThan(0.05);
        }
        for (const side of SIDES) {
          expect(distance(body.arms[side].root, body.arms[side].joint)).toBeCloseTo(0.28);
          expect(distance(body.arms[side].joint, body.arms[side].end)).toBeCloseTo(0.26);
          expect(distance(body.legs[side].root, body.legs[side].joint)).toBeCloseTo(0.45);
          expect(distance(body.legs[side].joint, body.legs[side].end)).toBeCloseTo(0.44);
        }
      }
    });
  });

  it("nenhuma junta dá um tranco no meio do movimento", () => {
    beats.forEach(({ where, pair }) => {
      let previous = bodyAt(pair, 1, 0);
      for (let frame = 1; frame <= 120; frame++) {
        const body = bodyAt(pair, 1, frame / 120);
        for (const side of SIDES) {
          for (const limb of ["arms", "legs"] as const) {
            const step = Math.max(distance(body[limb][side].joint, previous[limb][side].joint), distance(body[limb][side].end, previous[limb][side].end));
            expect(step, `${where}, ${limb} ${side}, quadro ${frame}`).toBeLessThan(0.14);
          }
        }
        previous = body;
      }
    });
  });

  it("a ponta do pé não entra no chão durante o movimento", () => {
    motion.slice(1).forEach((_, i) => {
      for (let t = 0; t <= 1; t += 0.05) {
        const { legs } = bodyAt(motion, i + 1, t);
        // A sola fica 7 cm abaixo do tornozelo; a folga é a grossura dos dedos.
        for (const side of SIDES) expect(legs[side].tip.z, `${slug} ${i + 1}, pé ${side}, t=${t.toFixed(2)}`).toBeGreaterThan(0.035);
      }
    });
  });

  it("nos chutes, o joelho sobe dobrado antes de a perna esticar", () => {
    beats.forEach(({ where, pair }) => {
      const { kick } = pair[1];
      if (!kick) return;
      const reach = (t: number) => {
        const leg = bodyAt(pair, 1, t).legs[kick];
        return distance(leg.root, leg.end);
      };
      expect(Math.min(...[0.3, 0.36, 0.42, 0.48].map(reach)), where).toBeLessThan(0.6);
      expect(reach(1), where).toBeGreaterThan(0.75);
    });
  });

  it("na posição final, cada pé chega ao lugar e nada atravessa o chão", () => {
    beats.forEach(({ where, pair }) => {
      const body = bodyAt(pair, 1, 1);
      for (const side of SIDES) {
        expect(distance(body.legs[side].end, pair[1].feet[side]), `${where}, pé ${side}`).toBeLessThan(0.05);
        for (const p of [body.legs[side].joint, body.arms[side].joint, body.arms[side].end]) expect(p.z, where).toBeGreaterThan(0.04);
      }
    });
  });
});

describe("giros e limites do boneco", () => {
  it("no soco, o ombro avança com o punho e a palma só vira no fim", () => {
    const motion = planKata("heian-shodan", sequence("heian-shodan"))!;
    const body = (t: number) => bodyAt(motion, 2, t);
    const ahead = (t: number) => body(t).arms.right.root.x - body(t).center.x;
    // Virado para a esquerda do dojo: para a frente é x negativo.
    expect(ahead(1)).toBeLessThan(-0.03);
    expect(body(0.55).arms.right.palm.z).toBeGreaterThan(0.6);
    expect(body(1).arms.right.palm.z).toBeLessThan(-0.6);
  });

  it("num giro, a cabeça chega antes do corpo e o quadril vai antes dos ombros", () => {
    const motion = planKata("heian-shodan", sequence("heian-shodan"))!;
    const { yaw, gaze } = bodyAt(motion, 3, 0.3);
    expect(gaze - yaw).toBeGreaterThan(30);
    expect(bodyAt(motion, 3, 1).gaze).toBeCloseTo(motion[3].yaw);
    const { hips, twist } = motion[2].tracks;
    expect(hips[0][0]).toBeLessThan(twist[0][0]);
    expect(hips[1][0]).toBeLessThan(twist[1][0]);
  });

  it("na Unsu, os chutes do chão não se levantam entre um e outro e o salto termina com ushiro-geri", () => {
    const motion = planKata("unsu", sequence("unsu"))!;
    for (let t = 0; t <= 1; t += 0.05) expect(bodyAt(motion, 17, t).head.z, `t=${t.toFixed(2)}`).toBeLessThan(0.9);
    const { legs, center } = bodyAt(motion, 44, 0.84);
    expect(legs.left.end.z).toBeGreaterThan(0.6);
    expect(distance(legs.left.root, legs.left.end)).toBeGreaterThan(0.75);
    expect(center.z).toBeGreaterThan(0.6);
    expect(motion[44].yaw - motion[43].yaw).toBe(-360);
  });

  it("o tempo de cada movimento cabe no intervalo da reprodução", () => {
    for (const slug of ANIMATED_KATAS) {
      const motion = planKata(slug, sequence(slug))!;
      motion.slice(1).forEach((_, i) => {
        const pace = paceOf(motion, i + 1) / beatsOf(motion, i + 1) / (motion[i + 1].tempo === "slow" ? SLOW : 1);
        expect(pace, `${slug} ${i + 1}`).toBeGreaterThan(0.7);
        expect(pace, `${slug} ${i + 1}`).toBeLessThan(1.2);
      });
    }
  });

  it("a Heian Shodan gira para o lado que as notas descrevem", () => {
    const motion = planKata("heian-shodan", sequence("heian-shodan"))!;
    const turns = [1, 3, 6, 10, 12, 14, 18, 19, 20, 21].map((n) => Math.round(motion[n].yaw - motion[n - 1].yaw));
    expect(turns).toEqual([-90, 180, -90, -270, 180, -90, -270, 45, 135, -45]);
  });

  it.each(ANIMATED_KATAS)("%s é lenta onde a nota da sequência diz que é lenta, e só ali", (slug) => {
    const movements = sequence(slug);
    const motion = planKata(slug, movements)!;
    movements.forEach((m, i) => {
      if (/^(Dois tempos, )?lento/i.test(m.notes ?? "")) expect(tempoOf(motion, i + 1), `movimento ${m.number}`).toBe("slow");
      if (tempoOf(motion, i + 1) === "slow") expect(m.notes ?? "", `movimento ${m.number}`).toMatch(/lento|dois tempos|repita|soco da esquerda e, em seguida/i);
    });
  });

  it("um movimento de dois tempos passa pela primeira posição na metade", () => {
    const motion = planKata("heian-godan", sequence("heian-godan"))!;
    expect(motion.map((_, i) => i).filter((i) => beatsOf(motion, i) === 2)).toEqual([21, 23]);
    const middle = bodyAt(motion, 21, 0.5);
    expect(distance(middle.legs.left.end, motion[21].stages![0].feet.left)).toBeLessThan(0.05);
    expect(distance(bodyAt(motion, 21, 0.4999).arms.right.end, middle.arms.right.end)).toBeLessThan(0.02);
  });

  it("toda kata com passo a passo tem boneco", () => {
    const withSteps = content.katas.filter((k) => k.movements.length > 0).map((k) => k.slug);
    expect([...ANIMATED_KATAS].sort()).toEqual(withSteps.sort());
  });

  it("some quando a sequência não combina com a coreografia", () => {
    const movements = sequence("heian-shodan");
    expect(planKata("heian-shodan", movements.slice(1))).toBeNull();
    expect(planKata("heian-shodan", movements.map((m, i) => (i === 0 ? { ...m, technique: { slug: "mae-geri" } } : m)))).toBeNull();
    expect(planKata("unsu", [])).toBeNull();
  });
});
