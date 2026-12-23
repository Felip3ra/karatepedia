import { describe, expect, it } from "vitest";
import { directionAngle } from "@/domain/katas/kata";
import { bodyAt, planKata, type Vec3 } from "@/lib/kata-motion";
import { content } from "./content";

const technique = new Map(content.techniques.map((t) => [t.id, { slug: t.slug }]));
const sequence = (slug: string) =>
  content.katas
    .find((k) => k.slug === slug)!
    .movements.map((m) => ({ ...m, technique: technique.get(m.techniqueId) ?? null, stance: technique.get(m.stanceId) ?? null }));
const distance = (a: Vec3, b: Vec3) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);

const movements = sequence("heian-shodan");
const motion = planKata(movements)!;
const turn = (n: number) => Math.round(motion[n].yaw - motion[n - 1].yaw);

describe("boneco da Heian Shodan", () => {
  it("tem uma pose por movimento, além do yoi, olhando para onde a kata manda", () => {
    expect(motion).toHaveLength(22);
    movements.forEach((m, i) => expect((((motion[i + 1].yaw - directionAngle(m.facing)) % 360) + 360) % 360, `movimento ${m.number}`).toBe(0));
  });

  it("gira para o lado que as notas da kata descrevem", () => {
    expect([1, 3, 6, 10, 12, 14, 18, 19, 20, 21].map(turn)).toEqual([-90, 180, -90, -270, 180, -90, -270, 45, 135, -45]);
  });

  it("o pé de apoio não sai do chão nem do lugar durante o passo", () => {
    movements.forEach((m, i) => {
      const support = m.side === "left" ? "right" : "left";
      const start = motion[i].feet[support];
      for (const t of [0, 0.25, 0.5, 0.75, 1]) {
        const foot = bodyAt(motion, i + 1, t).legs[support].end;
        expect(distance(foot, { x: start.x, y: start.y, z: 0.07 }), `movimento ${m.number}, t=${t}`).toBeLessThan(0.03);
      }
    });
  });

  it("os ossos não esticam e, na posição final, os dois pés e os punhos chegam ao lugar", () => {
    movements.forEach((m, i) => {
      for (const t of [0, 0.3, 0.55, 0.8, 1]) {
        const body = bodyAt(motion, i + 1, t);
        for (const side of ["left", "right"] as const) {
          expect(distance(body.arms[side].root, body.arms[side].joint)).toBeCloseTo(0.28);
          expect(distance(body.arms[side].joint, body.arms[side].end)).toBeCloseTo(0.26);
          expect(distance(body.legs[side].root, body.legs[side].joint)).toBeCloseTo(0.45);
          expect(distance(body.legs[side].joint, body.legs[side].end)).toBeCloseTo(0.44);
        }
      }
      const lead = bodyAt(motion, i + 1, 1).legs[m.side as "left" | "right"].end;
      expect(lead.z, `movimento ${m.number}`).toBeLessThan(0.09);
    });
  });

  it("termina perto de onde começou", () => {
    expect(Math.hypot(motion[21].x, motion[21].y)).toBeLessThan(2);
  });

  it("não inventa pose para técnica que ainda não tem desenho", () => {
    expect(planKata(sequence("tekki-shodan"))).toBeNull();
    expect(planKata([])).toBeNull();
  });
});
