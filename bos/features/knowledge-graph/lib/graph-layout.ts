// Force layout for the Knowledge Graph page — pure (no React, no DOM) so it can
// be tested under Node. A node is drawn as a circle with its name underneath, so
// the layout works with the whole "orb + label" box, not just the circle: the
// first version only repelled circle centres and the labels ran into each other
// and off the edge of the card.

export interface SimNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export interface LayoutNode {
  id: string;
  /** circle radius in px */
  r: number;
  /** estimated width of the widest label line in px */
  labelW: number;
  /** number of label lines (1 or 2) */
  labelLines: number;
}

export interface LayoutEdge {
  from: string;
  to: string;
}

export interface LayoutOptions {
  /** id of the node that sits in the middle at the start */
  hubId?: string;
  /** space kept free above the first node (room for the HUD caption) */
  padTop?: number;
  padSide?: number;
  padBottom?: number;
}

export const LABEL_FONT_PX = 11.5;
export const LABEL_LINE_PX = 13.5;
export const LABEL_GAP = 7; // circle bottom → first label line
const BOX_MARGIN_X = 5;
const BOX_MARGIN_Y = 4;

const REPULSION = 5200;
const SPRING_K = 0.014;
const GRAVITY = 0.011;
const DAMPING = 0.86;

export function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

export function springLength(w: number, h: number): number {
  // follow the area, not just the short side, so a wide desktop card is used
  // instead of leaving a small cluster in the middle
  return clamp(Math.sqrt(w * h) * 0.3, 92, 240);
}

/* ── label metrics ────────────────────────────────────────────────────────── */

const THAI_MARKS = new Set([0x0e31, 0x0e47, 0x0e48, 0x0e49, 0x0e4a, 0x0e4b, 0x0e4c, 0x0e4d, 0x0e4e]);

/**
 * Rendered width of `text` at LABEL_FONT_PX, weight 500-600, a little on the high
 * side on purpose (a name running into its neighbour looks far worse than a few
 * spare pixels). Calibrated against getComputedTextLength() in Chromium:
 * Thai ≈ 7.0-7.4 px per base glyph (vowel and tone marks add nothing), Latin
 * lower case ≈ 5.7-6.2, capitals ≈ 7.4.
 */
export function estimateTextWidth(text: string, fontPx: number = LABEL_FONT_PX): number {
  const k = fontPx / 11.5;
  let w = 0;
  for (const ch of text) {
    const cp = ch.codePointAt(0) ?? 0;
    if (cp === 0x20) w += 3.4;
    else if (cp >= 0x0e00 && cp <= 0x0e7f) {
      if (THAI_MARKS.has(cp) || (cp >= 0x0e34 && cp <= 0x0e3a)) w += 0;
      else w += 7.3;
    } else if (cp >= 0x41 && cp <= 0x5a) w += 7.4;
    else if (cp === 0x26 || cp === 0x2f) w += 7;
    else w += 6.2;
  }
  return w * k * 1.05;
}

/** Break a long name onto at most two lines at a space, so the label box stays narrow. */
export function splitLabel(text: string, maxLineWidth = 74): string[] {
  const t = text.trim();
  if (estimateTextWidth(t) <= maxLineWidth) return [t];
  const words = t.split(/\s+/);
  if (words.length < 2) return [t];
  let best: string[] = [t];
  let bestWidest = Infinity;
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(" ");
    const b = words.slice(i).join(" ");
    const widest = Math.max(estimateTextWidth(a), estimateTextWidth(b));
    if (widest < bestWidest) {
      bestWidest = widest;
      best = [a, b];
    }
  }
  return best;
}

/* ── boxes ────────────────────────────────────────────────────────────────── */

export interface Box {
  l: number;
  r: number;
  t: number;
  b: number;
}

export function nodeBox(p: { x: number; y: number }, n: LayoutNode): Box {
  const halfW = Math.max(n.r, n.labelW / 2) + BOX_MARGIN_X;
  return {
    l: p.x - halfW,
    r: p.x + halfW,
    t: p.y - n.r - BOX_MARGIN_Y,
    b: p.y + n.r + LABEL_GAP + n.labelLines * LABEL_LINE_PX + BOX_MARGIN_Y,
  };
}

/** Penetration depth of two boxes along each axis (both > 0 means they overlap). */
export function boxOverlap(a: Box, b: Box): { ox: number; oy: number } {
  return {
    ox: Math.min(a.r, b.r) - Math.max(a.l, b.l),
    oy: Math.min(a.b, b.b) - Math.max(a.t, b.t),
  };
}

/** Largest overlap (px along the shallower axis) among all pairs; 0 when clean. */
export function worstOverlap(nodes: LayoutNode[], pos: Record<string, SimNode>): number {
  let worst = 0;
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const na = nodes[i]!;
      const nb = nodes[j]!;
      const pa = pos[na.id];
      const pb = pos[nb.id];
      if (!pa || !pb) continue;
      const { ox, oy } = boxOverlap(nodeBox(pa, na), nodeBox(pb, nb));
      if (ox > 0 && oy > 0) worst = Math.max(worst, Math.min(ox, oy));
    }
  }
  return worst;
}

function bounds(n: LayoutNode, w: number, h: number, o: Required<Omit<LayoutOptions, "hubId">>) {
  const halfW = Math.max(n.r, n.labelW / 2) + BOX_MARGIN_X;
  const below = n.r + LABEL_GAP + n.labelLines * LABEL_LINE_PX + BOX_MARGIN_Y;
  const above = n.r + BOX_MARGIN_Y;
  const xlo = o.padSide + halfW;
  const xhi = w - o.padSide - halfW;
  const ylo = o.padTop + above;
  const yhi = h - o.padBottom - below;
  return {
    xlo: Math.min(xlo, w / 2),
    xhi: Math.max(xhi, w / 2),
    ylo: Math.min(ylo, h / 2),
    yhi: Math.max(yhi, h / 2),
  };
}

/** Where the centre of a node may sit so its orb and name stay inside the canvas. */
export function nodeBounds(n: LayoutNode, w: number, h: number, opts?: LayoutOptions) {
  return bounds(n, w, h, withDefaults(opts));
}

function withDefaults(o?: LayoutOptions): Required<Omit<LayoutOptions, "hubId">> & { hubId?: string } {
  return { padTop: 30, padSide: 8, padBottom: 6, ...o };
}

/* ── initial positions ────────────────────────────────────────────────────── */

export function initPositions(nodes: LayoutNode[], w: number, h: number, opts?: LayoutOptions): Record<string, SimNode> {
  const o = withDefaults(opts);
  const cx = w / 2;
  const cy = (h + o.padTop - o.padBottom) / 2 - 8;
  const ring = Math.max(60, Math.min(w, h) * 0.34);
  const others = nodes.filter((n) => n.id !== o.hubId);
  const m = Math.max(1, others.length);
  const out: Record<string, SimNode> = {};
  if (o.hubId) out[o.hubId] = { x: cx, y: cy, vx: 0, vy: 0 };
  others.forEach((n, j) => {
    const ang = (j / m) * Math.PI * 2 - Math.PI / 2;
    // deterministic spread — no Math.random, so tests and reloads agree
    const jitter = 0.8 + (((j * 2654435761) % 997) / 997) * 0.4;
    out[n.id] = { x: cx + Math.cos(ang) * ring * jitter, y: cy + Math.sin(ang) * ring * jitter * 0.92, vx: 0, vy: 0 };
  });
  return out;
}

/* ── one simulation step ──────────────────────────────────────────────────── */

/** Push overlapping boxes apart (position based, so it holds even when alpha is tiny). */
export function resolveCollisions(
  nodes: LayoutNode[],
  pos: Record<string, SimNode>,
  w: number,
  h: number,
  dragged: string | null,
  opts?: LayoutOptions,
  strength = 0.55,
  preferVertical = false
): void {
  const o = withDefaults(opts);
  for (let i = 0; i < nodes.length; i++) {
    const na = nodes[i]!;
    const a = pos[na.id];
    if (!a) continue;
    for (let j = i + 1; j < nodes.length; j++) {
      const nb = nodes[j]!;
      const b = pos[nb.id];
      if (!b) continue;
      const { ox, oy } = boxOverlap(nodeBox(a, na), nodeBox(b, nb));
      if (ox <= 0 || oy <= 0) continue;
      const aFixed = dragged === na.id;
      const bFixed = dragged === nb.id;
      if (aFixed && bFixed) continue;
      const shareA = aFixed ? 0 : bFixed ? 1 : 0.5;
      const shareB = 1 - shareA;
      // a goes toward -dir, b toward +dir along the shallower axis; a row of
      // boxes jammed against a wall (preferVertical) is separated by height instead
      if (!preferVertical && ox < oy) {
        const dir = a.x === b.x ? (i % 2 === 0 ? -1 : 1) : a.x < b.x ? -1 : 1;
        a.x += dir * ox * strength * shareA * 2;
        b.x -= dir * ox * strength * shareB * 2;
      } else {
        const dir = a.y === b.y ? (i % 2 === 0 ? -1 : 1) : a.y < b.y ? -1 : 1;
        a.y += dir * oy * strength * shareA * 2;
        b.y -= dir * oy * strength * shareB * 2;
      }
    }
  }
  for (const n of nodes) {
    const p = pos[n.id];
    if (!p || dragged === n.id) continue;
    const bd = bounds(n, w, h, o);
    p.x = clamp(p.x, bd.xlo, bd.xhi);
    p.y = clamp(p.y, bd.ylo, bd.yhi);
  }
}

export function simulate(
  nodes: LayoutNode[],
  edges: LayoutEdge[],
  pos: Record<string, SimNode>,
  w: number,
  h: number,
  alpha: number,
  dragged: string | null,
  opts?: LayoutOptions
): void {
  const o = withDefaults(opts);
  const cx = w / 2;
  const cy = (h + o.padTop - o.padBottom) / 2 - 8;
  const target = springLength(w, h);

  // pairwise repulsion (n is small — 12 — so O(n²) is nothing)
  for (let i = 0; i < nodes.length; i++) {
    const na = nodes[i]!;
    const a = pos[na.id];
    if (!a) continue;
    for (let j = i + 1; j < nodes.length; j++) {
      const nb = nodes[j]!;
      const b = pos[nb.id];
      if (!b) continue;
      let dx = b.x - a.x;
      let dy = b.y - a.y;
      let d2 = dx * dx + dy * dy;
      if (d2 < 1) {
        dx = ((i * 31 + j * 17) % 13) - 6 || 4;
        dy = ((i * 17 + j * 7) % 11) - 5 || 3;
        d2 = dx * dx + dy * dy;
      }
      const f = (REPULSION / Math.max(d2, 400)) * alpha;
      const d = Math.sqrt(d2);
      const fx = (dx / d) * f;
      const fy = (dy / d) * f;
      a.vx -= fx;
      a.vy -= fy;
      b.vx += fx;
      b.vy += fy;
    }
  }

  // springs along the real relations
  for (const e of edges) {
    const a = pos[e.from];
    const b = pos[e.to];
    if (!a || !b) continue;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const d = Math.sqrt(dx * dx + dy * dy);
    if (d < 1) continue;
    const f = SPRING_K * (d - target) * alpha;
    a.vx += (dx / d) * f;
    a.vy += (dy / d) * f;
    b.vx -= (dx / d) * f;
    b.vy -= (dy / d) * f;
  }

  // settle toward the centre, integrate, clamp. A wide card pulls less sideways,
  // so the picture spreads over it instead of huddling in the middle.
  const gravityX = GRAVITY * clamp(h / w, 0.5, 1);
  for (const n of nodes) {
    const p = pos[n.id];
    if (!p) continue;
    p.vx += (cx - p.x) * gravityX * alpha;
    p.vy += (cy - p.y) * GRAVITY * alpha;
    if (dragged === n.id) {
      p.vx = 0;
      p.vy = 0;
      continue;
    }
    p.vx *= DAMPING;
    p.vy *= DAMPING;
    p.x += p.vx;
    p.y += p.vy;
  }

  // orb + label boxes must never sit on top of each other
  resolveCollisions(nodes, pos, w, h, dragged, opts);
  resolveCollisions(nodes, pos, w, h, dragged, opts);
}

/**
 * Last step once the simulation has cooled: keep pushing until no orb or name
 * sits on another (bounded), so the picture is never left with a label running
 * over a neighbour.
 */
export function relax(
  nodes: LayoutNode[],
  pos: Record<string, SimNode>,
  w: number,
  h: number,
  opts?: LayoutOptions
): void {
  for (let i = 0; i < 120 && worstOverlap(nodes, pos) >= 0.5; i++) resolveCollisions(nodes, pos, w, h, null, opts);
  // A row jammed edge to edge cannot be freed sideways: separate it by height.
  for (let i = 0; i < 120 && worstOverlap(nodes, pos) >= 0.5; i++) {
    resolveCollisions(nodes, pos, w, h, null, opts, 0.55, i % 3 !== 2);
  }
}

/** Run the whole cooling schedule the page uses (alpha 1 → 0.02) plus the final relaxation. */
export function settle(
  nodes: LayoutNode[],
  edges: LayoutEdge[],
  pos: Record<string, SimNode>,
  w: number,
  h: number,
  opts?: LayoutOptions
): void {
  let alpha = 1;
  while (alpha > 0.02) {
    simulate(nodes, edges, pos, w, h, alpha, null, opts);
    alpha *= 0.98;
  }
  relax(nodes, pos, w, h, opts);
}

/* ── node size ────────────────────────────────────────────────────────────── */

/** Node radius from row count: log scale so a 40-row table is still visible next to a 40k one. */
export function nodeRadius(rows: number | null, scale = 1): number {
  if (rows == null) return 16 * scale;
  const decades = Math.min(Math.log10(1 + rows), 4.5);
  return (15 + (decades / 4.5) * 17) * scale;
}

/** Smaller orbs on a phone-sized canvas so twelve of them and their names fit. */
export function radiusScale(w: number, h: number): number {
  return clamp(Math.min(w, h) / 520, 0.74, 1);
}

export function buildLayoutNode(id: string, label: string, rows: number | null, scale: number): LayoutNode {
  const lines = splitLabel(label);
  return {
    id,
    r: nodeRadius(rows, scale),
    labelW: Math.max(...lines.map((l) => estimateTextWidth(l))),
    labelLines: lines.length,
  };
}
