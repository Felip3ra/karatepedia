import { describe, expect, it } from "vitest";
import { beatsOf, bodyAt, type Vec3 } from "@/lib/kata-motion";
import { DEMONSTRATED_TECHNIQUES, demosOf } from "@/lib/technique-demos";
import { content } from "./content";

const distance = (a: Vec3, b: Vec3) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
const SIDES = ["left", "right"] as const;

describe("boneco nas páginas de técnica", () => {
  it("cobre todas as técnicas cadastradas, e só elas", () => {
    expect([...DEMONSTRATED_TECHNIQUES].sort()).toEqual(content.techniques.map((t) => t.slug).sort());
  });

  it("mostra a própria técnica em todas as formas, menos nas bases e posturas, que são o corpo todo", () => {
    const whole = new Set(content.techniques.filter((t) => t.category === "dachi" || t.category === "kamae").map((t) => t.slug));
    for (const slug of DEMONSTRATED_TECHNIQUES.filter((s) => !whole.has(s))) {
      for (const { label, limbs } of demosOf(slug)) expect(limbs.some(Boolean), `${slug} ${label ?? ""}`).toBe(true);
    }
  });

  it.each(DEMONSTRATED_TECHNIQUES)("%s se move sem saltos e volta ao yoi", (slug) => {
    for (const { motion } of demosOf(slug)) {
      const first = bodyAt(motion, 0, 1);
      const end = bodyAt(motion, motion.length - 1, 1);
      // No fim, a mesma posição do começo, só que em outro lugar do tatame.
      expect(((end.yaw % 360) + 360) % 360).toBeCloseTo(0, 5);
      for (const side of SIDES) {
        const from = (body: typeof first, p: Vec3) => ({ x: p.x - body.center.x, y: p.y - body.center.y, z: p.z });
        expect(distance(from(first, first.arms[side].end), from(end, end.arms[side].end))).toBeLessThan(0.01);
        expect(distance(from(first, first.legs[side].end), from(end, end.legs[side].end))).toBeLessThan(0.01);
      }
      for (let i = 1; i < motion.length; i++) {
        const steps = 60 * beatsOf(motion, i);
        let before = bodyAt(motion, i, 0);
        for (let s = 1; s <= steps; s++) {
          const now = bodyAt(motion, i, s / steps);
          for (const side of SIDES) {
            expect(distance(now.arms[side].end, before.arms[side].end), `mão no movimento ${i}`).toBeLessThan(0.28);
            expect(distance(now.legs[side].end, before.legs[side].end), `pé no movimento ${i}`).toBeLessThan(0.28);
            expect(now.legs[side].end.z, `pé no chão no movimento ${i}`).toBeGreaterThan(0.03);
          }
          before = now;
        }
      }
    }
  });
});
