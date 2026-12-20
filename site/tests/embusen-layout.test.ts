import { describe, expect, it } from "vitest";
import { layoutEmbusen } from "@/lib/embusen-layout";
import { content } from "./content";

describe("embusen", () => {
  const heian = content.katas.find((k) => k.slug === "heian-shodan")!;
  const layout = layoutEmbusen(heian.movements);

  it("nenhum marcador fica em cima de outro, mesmo quando a kata volta ao mesmo ponto", () => {
    const markers = layout.movements.map((m) => `${m.marker.x.toFixed(3)}|${m.marker.y.toFixed(3)}`);
    expect(new Set(markers).size).toBe(markers.length);
  });

  it("um ponto sozinho fica exatamente na sua posição", () => {
    const second = layout.movements.find((m) => m.number === 2)!;
    expect(second.marker).toEqual(second.anchor);
  });

  it("a frente do dojo (y maior) fica no alto do desenho", () => {
    const front = layout.movements.find((m) => m.number === 11)!; // y = 4
    const back = layout.movements.find((m) => m.number === 2)!; // y = 0
    expect(front.anchor.y).toBeLessThan(back.anchor.y);
  });
});
