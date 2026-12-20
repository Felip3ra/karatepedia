import { describe, expect, it } from "vitest";
import {
  addCustomKata,
  coverage,
  customSlug,
  MAX_CUSTOM_KATAS,
  poolFrom,
  removeCustomKata,
  sanitizeSelection,
  SELECTION_ERRORS,
  setSelected,
  type RouletteSelection,
} from "@/domain/study/roulette-selection";
import { sliceAtPointer, slicePath, targetRotation } from "@/lib/wheel";

const empty: RouletteSelection = { selected: [], custom: [] };
const site = ["Heian Shodan", "Tekki Shodan"];

describe("seleção da roleta", () => {
  it("adiciona kata própria já marcada e recusa nome repetido, vazio ou longo", () => {
    const added = addCustomKata(empty, { id: "a1", name: "  Taikyoku   Shodan " }, site);
    expect(added).toEqual({ ok: true, value: { selected: ["custom:a1"], custom: [{ id: "a1", name: "Taikyoku Shodan" }] } });
    const next = added.ok ? added.value : empty;
    expect(addCustomKata(next, { id: "a2", name: "taikyoku shodan" }, site)).toEqual({ ok: false, error: SELECTION_ERRORS.duplicate });
    expect(addCustomKata(next, { id: "a3", name: "heian-shodan" }, site)).toEqual({ ok: false, error: SELECTION_ERRORS.duplicate });
    expect(addCustomKata(next, { id: "a4", name: "   " }, site)).toEqual({ ok: false, error: SELECTION_ERRORS.nameRequired });
    expect(addCustomKata(next, { id: "a5", name: "x".repeat(41) }, site)).toEqual({ ok: false, error: SELECTION_ERRORS.nameTooLong });
  });

  it("limita a quantidade de katas próprias", () => {
    const full: RouletteSelection = {
      selected: [],
      custom: Array.from({ length: MAX_CUSTOM_KATAS }, (_, i) => ({ id: `${i}`, name: `Kata ${i}` })),
    };
    expect(addCustomKata(full, { id: "n", name: "Nova" }, site)).toEqual({ ok: false, error: SELECTION_ERRORS.tooMany });
  });

  it("remove a kata própria e a desmarca", () => {
    const sel: RouletteSelection = { selected: ["heian-shodan", "custom:a1"], custom: [{ id: "a1", name: "Minha" }] };
    expect(removeCustomKata(sel, "a1")).toEqual({ selected: ["heian-shodan"], custom: [] });
  });

  it("marca e desmarca em grupo, sem repetir, e diz a cobertura", () => {
    let sel = setSelected(empty, ["a", "b"], true);
    sel = setSelected(sel, ["b", "c"], true);
    expect(sel.selected).toEqual(["a", "b", "c"]);
    expect(coverage(sel, ["a", "b"])).toBe("all");
    sel = setSelected(sel, ["a"], false);
    expect(coverage(sel, ["a", "b"])).toBe("some");
    expect(coverage(sel, ["x"])).toBe("none");
  });

  it("descarta do salvo o que não existe mais ou veio malformado", () => {
    const fallback = { selected: ["heian-shodan"], custom: [] };
    const raw = {
      selected: ["heian-shodan", "heian-shodan", "kata-removida", "custom:ok", "custom:sumiu", 7],
      custom: [{ id: "ok", name: "Minha" }, { id: "ok", name: "Duplicada" }, { id: "x" }, { id: "y", name: "" }],
    };
    expect(sanitizeSelection(raw, new Set(["heian-shodan"]), fallback)).toEqual({
      selected: ["heian-shodan", "custom:ok"],
      custom: [{ id: "ok", name: "Minha" }],
    });
    expect(sanitizeSelection("lixo", new Set(), fallback)).toBe(fallback);
    expect(sanitizeSelection(null, new Set(), fallback)).toBe(fallback);
  });

  it("monta a roda na ordem do site e depois as próprias", () => {
    const katas = [{ slug: "a" }, { slug: "b" }, { slug: "c" }];
    const sel: RouletteSelection = { selected: [customSlug("m"), "c", "a"], custom: [{ id: "m", name: "Minha" }] };
    expect(poolFrom(katas, sel, (c) => ({ slug: customSlug(c.id) })).map((k) => k.slug)).toEqual(["a", "c", "custom:m"]);
  });
});

describe("geometria da roda", () => {
  it("para a fatia sorteada sob o ponteiro, sempre girando para a frente", () => {
    for (const count of [1, 2, 5, 15, 27, 101]) {
      let rotation = 0;
      for (let index = 0; index < count; index += Math.max(1, Math.floor(count / 7))) {
        for (const offset of [-0.5, 0, 0.49]) {
          const next = targetRotation(rotation, index, count, 5, offset);
          expect(next - rotation).toBeGreaterThanOrEqual(5 * 360);
          expect(next - rotation).toBeLessThan(6 * 360);
          expect(sliceAtPointer(next, count)).toBe(index);
          rotation = next;
        }
      }
    }
  });

  it("sem voltas (movimento reduzido), só ajusta até a fatia", () => {
    const next = targetRotation(100, 3, 8, 0);
    expect(next).toBeGreaterThanOrEqual(100);
    expect(next - 100).toBeLessThan(360);
    expect(sliceAtPointer(next, 8)).toBe(3);
  });

  it("desenha fatias e o círculo inteiro quando há uma só", () => {
    expect(slicePath(0, 4, 100)).toMatch(/^M 0 0 L /);
    expect(slicePath(0, 1, 100)).not.toContain("L");
  });
});
