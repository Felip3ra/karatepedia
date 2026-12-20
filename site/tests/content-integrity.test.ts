import { describe, expect, it } from "vitest";
import { GLOSSARY_CATEGORIES } from "@/domain/glossary/glossary-term";
import { HISTORY_ERAS, MASTER_ERAS, PHILOSOPHY_TOPIC_KINDS, PRECEPT_SETS } from "@/domain/heritage/heritage";
import { DIRECTIONS, KATA_GROUPS } from "@/domain/katas/kata";
import { REVIEW_STATUSES } from "@/domain/shared/review-status";
import { TECHNIQUE_CATEGORIES } from "@/domain/techniques/technique";
import { content } from "./content";

const unique = (values: string[]) => new Set(values).size === values.length;

describe("integridade do conteúdo", () => {
  const sourceIds = new Set(content.sources.map((s) => s.id));
  const techniqueIds = new Set(content.techniques.map((t) => t.id));
  const cited = [...content.styles, ...content.techniques, ...content.katas, ...content.glossary];

  it("todo conteúdo cita pelo menos uma fonte, e só fontes cadastradas", () => {
    for (const item of cited) {
      expect(item.citations.length, item.id).toBeGreaterThan(0);
      for (const c of item.citations) expect(sourceIds.has(c.sourceId), `${item.id} → ${c.sourceId}`).toBe(true);
    }
  });

  it("os slugs são únicos em cada tipo de conteúdo", () => {
    expect(unique(content.katas.map((k) => k.slug))).toBe(true);
    expect(unique(content.techniques.map((t) => t.slug))).toBe(true);
    expect(unique(content.glossary.map((t) => t.slug))).toBe(true);
  });

  it("os valores batem com os do domínio", () => {
    for (const k of content.katas) expect(KATA_GROUPS).toContain(k.group);
    for (const t of content.techniques) expect(TECHNIQUE_CATEGORIES).toContain(t.category);
    for (const g of content.glossary) expect(GLOSSARY_CATEGORIES).toContain(g.category);
    for (const item of cited) expect(REVIEW_STATUSES).toContain(item.reviewStatus);
  });

  it("cada movimento do passo a passo aponta para técnicas existentes e uma direção válida", () => {
    for (const kata of content.katas) {
      kata.movements.forEach((m, i) => {
        expect(m.number, kata.slug).toBe(i + 1);
        expect(techniqueIds.has(m.techniqueId), `${kata.slug} nº ${m.number}`).toBe(true);
        expect(techniqueIds.has(m.stanceId), `${kata.slug} nº ${m.number}`).toBe(true);
        expect(DIRECTIONS).toContain(m.facing);
      });
    }
  });

  it("a contagem de movimentos bate com o passo a passo, quando ele existe", () => {
    for (const kata of content.katas.filter((k) => k.movements.length > 0)) {
      expect(kata.movements.length, kata.slug).toBe(kata.movementCount);
    }
  });

  it("os vídeos são do YouTube, com crédito do canal", () => {
    for (const kata of content.katas.filter((k) => k.video)) {
      expect(kata.video!.youTubeId).toMatch(/^[\w-]{11}$/);
      expect(kata.video!.channel.length).toBeGreaterThan(0);
    }
  });

  it("os links \"saiba mais\" do glossário para katas e técnicas apontam para páginas que existem", () => {
    const katas = new Set(content.katas.map((k) => `/katas/${k.slug}`));
    const techniques = new Set(content.techniques.map((t) => `/tecnicas/${t.slug}`));
    const categories = new Set(TECHNIQUE_CATEGORIES.map((c) => `/tecnicas#${c}`));
    for (const term of content.glossary) {
      const link = term.seeAlso;
      if (!link) continue;
      expect(link.startsWith("/"), term.slug).toBe(true);
      if (link.startsWith("/katas/")) expect(katas.has(link.split("#")[0]), `${term.slug} → ${link}`).toBe(true);
      if (link.startsWith("/tecnicas/")) expect(techniques.has(link.split("#")[0]), `${term.slug} → ${link}`).toBe(true);
      if (link.startsWith("/tecnicas#")) expect(categories.has(link), `${term.slug} → ${link}`).toBe(true);
      expect(link.includes("?"), `${term.slug} → ${link}`).toBe(false);
    }
  });

  it("as âncoras dos links do glossário existem na página de destino", () => {
    const anchors: Record<string, Set<string>> = {
      "/regras": new Set(content.rules.map((r) => r.slug)),
      "/armas-naturais": new Set(content.glossary.filter((t) => t.category === "handWeapons" || t.category === "footWeapons").map((t) => t.slug)),
      "/kyusho": new Set(content.glossary.filter((t) => t.category === "vitalPoints").map((t) => t.slug)),
      "/tecnicas": new Set(["dachi", "kamae", "tsuki", "uchi", "uke", "geri"]),
    };
    for (const term of content.glossary) {
      const [page, anchor] = (term.seeAlso ?? "").split("#");
      if (anchor && anchors[page]) expect(anchors[page].has(anchor), `${term.slug} → ${term.seeAlso}`).toBe(true);
    }
  });

  it("história, mestres, preceitos e temas de filosofia citam fontes cadastradas e usam valores do domínio", () => {
    const masterSlugs = new Set(content.masters.map((m) => m.slug));
    const styleSlugs = new Set(content.styles.map((s) => s.slug));
    const heritage = [...content.history, ...content.masters, ...content.precepts, ...content.philosophyTopics];
    for (const item of heritage) {
      expect(item.citations.length, item.id).toBeGreaterThan(0);
      for (const c of item.citations) expect(sourceIds.has(c.sourceId), `${item.id} → ${c.sourceId}`).toBe(true);
      expect(REVIEW_STATUSES).toContain(item.reviewStatus);
    }
    for (const e of content.history) {
      expect(HISTORY_ERAS).toContain(e.era);
      if (e.masterSlug) expect(masterSlugs.has(e.masterSlug), `${e.id} → ${e.masterSlug}`).toBe(true);
      if (e.styleSlug) expect(styleSlugs.has(e.styleSlug), `${e.id} → ${e.styleSlug}`).toBe(true);
    }
    for (const m of content.masters) expect(MASTER_ERAS).toContain(m.era);
    for (const p of content.precepts) expect(PRECEPT_SETS).toContain(p.set);
    for (const t of content.philosophyTopics) {
      expect(PHILOSOPHY_TOPIC_KINDS).toContain(t.kind);
      expect(t.paragraphs.length, t.slug).toBeGreaterThan(0);
    }
    expect(unique(content.masters.map((m) => m.slug))).toBe(true);
    expect(unique(content.philosophyTopics.map((t) => t.slug))).toBe(true);
  });
});
