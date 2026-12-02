import { describe, expect, it } from "vitest";
import { EDGES, HUB_ID, NODES } from "./graph-data";
import {
  boxOverlap,
  buildLayoutNode,
  estimateTextWidth,
  initPositions,
  nodeBox,
  radiusScale,
  settle,
  splitLabel,
  worstOverlap,
  type LayoutNode,
} from "./graph-layout";

// Row counts as the owner's live database might report them: one huge table
// (audit log), a few big ones, several small ones, and "unknown" (null).
const ROWS: Record<string, number | null> = {
  snapshot: 3,
  crm: 160,
  sales: 420,
  booking: 950,
  course: 12,
  knowledge: 5200,
  chat: 14800,
  ai: 2300,
  finance: 640,
  marketing: 75,
  strategy: null,
  system: 41000,
};

function layoutNodes(lang: "th" | "en", w: number, h: number, rows: Record<string, number | null> = ROWS): LayoutNode[] {
  const scale = radiusScale(w, h);
  return NODES.map((n) => buildLayoutNode(n.id, lang === "th" ? n.label.th : n.label.en, rows[n.id] ?? null, scale));
}

const SIZES: [number, number][] = [
  [320, 460],
  [360, 460],
  [412, 480],
  [600, 500],
  [768, 560],
  [1100, 560],
];

describe("knowledge graph layout", () => {
  for (const lang of ["th", "en"] as const) {
    for (const [w, h] of SIZES) {
      it(`${lang} ${w}x${h}: no orb or label sits on another, nothing leaves the card`, () => {
        const nodes = layoutNodes(lang, w, h);
        const pos = initPositions(nodes, w, h, { hubId: HUB_ID });
        settle(nodes, EDGES, pos, w, h, { hubId: HUB_ID });
        expect(worstOverlap(nodes, pos)).toBeLessThan(1);
        for (const n of nodes) {
          const p = pos[n.id]!;
          expect(Number.isFinite(p.x) && Number.isFinite(p.y)).toBe(true);
          const box = nodeBox(p, n);
          expect(box.l).toBeGreaterThanOrEqual(-0.5);
          expect(box.r).toBeLessThanOrEqual(w + 0.5);
          expect(box.t).toBeGreaterThanOrEqual(-0.5);
          expect(box.b).toBeLessThanOrEqual(h + 0.5);
        }
      });
    }
  }

  it("is deterministic (same input, same picture)", () => {
    const run = () => {
      const nodes = layoutNodes("en", 412, 480);
      const pos = initPositions(nodes, 412, 480, { hubId: HUB_ID });
      settle(nodes, EDGES, pos, 412, 480, { hubId: HUB_ID });
      return JSON.stringify(pos);
    };
    expect(run()).toBe(run());
  });

  it("still separates everything when every table is unknown or every table is huge", () => {
    for (const rows of [Object.fromEntries(NODES.map((n) => [n.id, null])), Object.fromEntries(NODES.map((n) => [n.id, 90000]))]) {
      const nodes = layoutNodes("th", 360, 460, rows as Record<string, number | null>);
      const pos = initPositions(nodes, 360, 460, { hubId: HUB_ID });
      settle(nodes, EDGES, pos, 360, 460, { hubId: HUB_ID });
      expect(worstOverlap(nodes, pos)).toBeLessThan(1);
    }
  });

  it("stays clean over many canvas sizes and row counts (seeded sweep)", () => {
    let seed = 20261202;
    const rnd = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
    let worst = 0;
    for (let k = 0; k < 160; k++) {
      const w = Math.round(310 + rnd() * 900);
      const h = Math.round(440 + rnd() * 160);
      const lang = rnd() < 0.5 ? "th" : "en";
      const rows = Object.fromEntries(NODES.map((n) => [n.id, rnd() < 0.15 ? null : Math.floor(Math.pow(10, rnd() * 4.7))]));
      const nodes = layoutNodes(lang, w, h, rows as Record<string, number | null>);
      const pos = initPositions(nodes, w, h, { hubId: HUB_ID });
      settle(nodes, EDGES, pos, w, h, { hubId: HUB_ID });
      worst = Math.max(worst, worstOverlap(nodes, pos));
    }
    expect(worst).toBeLessThan(1);
  });

  it("keeps connected domains reasonably close (it is still a graph, not a grid)", () => {
    const nodes = layoutNodes("en", 768, 560);
    const pos = initPositions(nodes, 768, 560, { hubId: HUB_ID });
    settle(nodes, EDGES, pos, 768, 560, { hubId: HUB_ID });
    const dist = EDGES.map((e) => Math.hypot(pos[e.from]!.x - pos[e.to]!.x, pos[e.from]!.y - pos[e.to]!.y));
    const mean = dist.reduce((a, b) => a + b, 0) / dist.length;
    expect(mean).toBeLessThan(260);
  });
});

describe("label metrics", () => {
  it("splits long names at a space, keeps short ones whole, never splits a word", () => {
    expect(splitLabel("Finance")).toEqual(["Finance"]);
    expect(splitLabel("AI Agents & Automation")).toEqual(["AI Agents &", "Automation"]);
    expect(splitLabel("Courses & Lessons").length).toBeLessThanOrEqual(2);
    expect(splitLabel("ภาพรวมธุรกิจ")).toEqual(["ภาพรวมธุรกิจ"]); // no space to break at
    for (const n of NODES) for (const lang of ["th", "en"] as const) {
      const lines = splitLabel(lang === "th" ? n.label.th : n.label.en);
      expect(lines.join(" ")).toBe((lang === "th" ? n.label.th : n.label.en).trim());
      expect(lines.length).toBeLessThanOrEqual(2);
    }
  });

  it("estimates Thai with its zero-width vowel / tone marks", () => {
    expect(estimateTextWidth("ก")).toBeGreaterThan(0);
    expect(estimateTextWidth("กิ")).toBe(estimateTextWidth("ก")); // vowel mark adds nothing
    expect(estimateTextWidth("ก้")).toBe(estimateTextWidth("ก"));
    expect(estimateTextWidth("ABC")).toBeGreaterThan(estimateTextWidth("abc"));
  });

  it("box overlap is symmetric and zero for far-apart boxes", () => {
    const a = nodeBox({ x: 50, y: 50 }, { id: "a", r: 12, labelW: 60, labelLines: 1 });
    const b = nodeBox({ x: 400, y: 400 }, { id: "b", r: 12, labelW: 60, labelLines: 1 });
    const o = boxOverlap(a, b);
    expect(o.ox > 0 && o.oy > 0).toBe(false);
    const c = nodeBox({ x: 60, y: 60 }, { id: "c", r: 12, labelW: 60, labelLines: 1 });
    expect(boxOverlap(a, c)).toEqual(boxOverlap(c, a));
    expect(boxOverlap(a, c).ox).toBeGreaterThan(0);
  });
});
