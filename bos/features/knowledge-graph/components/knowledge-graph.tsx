"use client";

import { Fragment, useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { Copy, Download, Plus, RefreshCw, ExternalLink } from "lucide-react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/services/supabase/client";
import { Skeleton } from "@/components/ui/skeleton";
import { useLang } from "@/lib/language-context";
import { cn } from "@/lib/utils";
import { EDGES, HUB_ID, NODES, TABLE_LIST, type GraphNodeDef } from "../lib/graph-data";
import {
  LABEL_FONT_PX,
  LABEL_GAP,
  LABEL_LINE_PX,
  buildLayoutNode,
  clamp,
  initPositions,
  nodeBounds,
  radiusScale,
  relax,
  simulate,
  splitLabel,
  type LayoutOptions,
  type SimNode,
} from "../lib/graph-layout";
import { darken, lighten, rgba } from "../lib/graph-color";

/* ── Knowledge Graph ───────────────────────────────────────────────────────
   One map of everything the business knows: each node is a data domain
   (sized by how many rows it actually holds), each edge is a real relation
   between domains. The same structure is exported as JSON below (Copy /
   Download) so any future AI model can read the business's shape without
   scraping the UI — that's the point of this page: a stable, human-and-agent
   readable base to re-point new models at as the trend moves. ────────────── */

const COPY = {
  th: {
    title: "กราฟองค์ความรู้ธุรกิจ",
    subtitle: "แผนผังข้อมูลทั้งหมดของธุรกิจ — คนดูเป็นภาพ อ่านเป็น JSON คัดลอกไปป้อนโมเดล AI ตัวไหนก็ได้ในอนาคต",
    refreshed: "อัปเดต",
    refresh: "รีเฟรช",
    overview: "ภาพรวมข้อมูล",
    domains: "หมวดข้อมูล",
    tableCount: "ตาราง",
    knownRows: "แถวข้อมูลที่นับได้",
    connections: "การเชื่อมโยง",
    addKnowledge: "เพิ่มข้อมูล & องค์ความรู้",
    copyJson: "คัดลอก JSON ให้ AI",
    copied: "คัดลอกแล้ว!",
    downloadJson: "ดาวน์โหลด",
    catalog: "คลังข้อมูล (Data Catalog)",
    catalogHint: "แต่ละหมวดบอกว่ามีตารางอะไร มากน้อยแค่ไหน และเชื่อมกับส่วนไหน — วางให้ AI ตัวไหนอ่านก็ได้",
    detailTitle: "รายละเอียด",
    tablesLabel: "ตารางในหมวดนี้",
    rowsLabel: "แถว",
    connectionsLabel: "เชื่อมกับ",
    openPage: "เปิดหน้า",
    noConnections: "ไม่มีการเชื่อมโยง",
    tapHint: "แตะจุดบนแผนผัง หรือรายการด้านล่าง เพื่อดูรายละเอียด",
    unknown: "ยังนับไม่ได้",
    sumNote: "นับจากตารางที่เข้าถึงได้",
  },
  en: {
    title: "Business Knowledge Graph",
    subtitle: "Map of every dataset in the business — visual for people, JSON for machines. Copy it into any future AI model.",
    refreshed: "Updated",
    refresh: "Refresh",
    overview: "Data overview",
    domains: "Domains",
    tableCount: "Tables",
    knownRows: "Rows counted",
    connections: "Connections",
    addKnowledge: "Add data & knowledge",
    copyJson: "Copy JSON for AI",
    copied: "Copied!",
    downloadJson: "Download",
    catalog: "Data Catalog",
    catalogHint: "Each domain lists its tables, row counts and relations — hand it to any AI model as-is",
    detailTitle: "Details",
    tablesLabel: "Tables in this domain",
    rowsLabel: "rows",
    connectionsLabel: "Connected to",
    openPage: "Open page",
    noConnections: "No connections",
    tapHint: "Tap a node or a list row to see its connections",
    unknown: "unavailable",
    sumNote: "summed over reachable tables",
  },
} as const;

/* ── physics: see ../lib/graph-layout.ts ─────────────────────────────── */

const LAYOUT_OPTS: LayoutOptions = { hubId: HUB_ID, padTop: 30 };

function scheduleRaf(fn: FrameRequestCallback): number {
  return typeof requestAnimationFrame !== "undefined" ? requestAnimationFrame(fn) : (setTimeout(fn, 32) as unknown as number);
}

function cancelRaf(id: number): void {
  if (typeof cancelAnimationFrame !== "undefined") cancelAnimationFrame(id);
  else clearTimeout(id);
}

/* ── look: neon / cyberpunk, Obsidian-style graph ────────────────────────
   The graph card is always dark (a "monitor" in both themes) because glow only
   reads on a dark ground: soft-bloom halos under glass-like orbs, edges that
   fade from one domain's colour into the other's with a light pulse running
   along them, a faint grid + scanlines, corner brackets and a mono HUD line.
   Everything that moves is CSS-only (no per-frame JS) and switches off for
   prefers-reduced-motion and while the card is off screen. ───────────── */

const KG_CSS = `
@keyframes kg-breathe { 0%,100% { opacity:.62; transform:scale(.94) } 50% { opacity:1; transform:scale(1.08) } }
@keyframes kg-flow { from { stroke-dashoffset:100 } to { stroke-dashoffset:0 } }
@keyframes kg-spin { to { transform:rotate(360deg) } }
@keyframes kg-twinkle { 0%,100% { opacity:.12 } 50% { opacity:.9 } }
@keyframes kg-pop { from { opacity:0; transform:scale(.3) } to { opacity:1; transform:scale(1) } }
@keyframes kg-fade { from { opacity:0 } to { opacity:1 } }
@keyframes kg-blink { 0%,100% { opacity:1 } 50% { opacity:.2 } }
@keyframes kg-sweep { to { transform:translate(-50%,-50%) rotate(360deg) } }
.kg-breathe { animation:kg-breathe 4.8s ease-in-out infinite }
.kg-flow { animation:kg-flow 4.4s steps(110,end) infinite }
.kg-spin { animation:kg-spin 16s linear infinite }
.kg-twinkle { animation:kg-twinkle 4.5s ease-in-out infinite }
.kg-pop { animation:kg-pop .7s cubic-bezier(.2,.9,.25,1.15) both }
.kg-appear { animation:kg-fade .8s ease-out both }
.kg-blink { animation:kg-blink 1.6s ease-in-out infinite }
.kg-sweep { animation:kg-sweep 22s linear infinite }
.kg-paused *, .kg-paused { animation-play-state:paused !important }
@media (prefers-reduced-motion: reduce) {
  .kg-breathe,.kg-flow,.kg-spin,.kg-twinkle,.kg-pop,.kg-appear,.kg-blink,.kg-sweep { animation:none !important }
}
`;

const KG_BACKGROUND = [
  "radial-gradient(62% 52% at 50% 46%, rgba(99,102,241,0.26), transparent 72%)",
  "radial-gradient(42% 36% at 88% 12%, rgba(236,72,153,0.18), transparent 70%)",
  "radial-gradient(46% 40% at 8% 92%, rgba(6,182,212,0.18), transparent 70%)",
  "radial-gradient(30% 26% at 78% 86%, rgba(217,70,239,0.10), transparent 70%)",
  "linear-gradient(180deg, #070a18 0%, #04060e 100%)",
].join(",");

const KG_GRID =
  "linear-gradient(rgba(125,211,252,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(125,211,252,0.08) 1px, transparent 1px)";
const KG_GRID_MASK = "radial-gradient(ellipse 70% 62% at 50% 46%, #000 25%, transparent 78%)";
const KG_SCAN = "repeating-linear-gradient(0deg, rgba(255,255,255,0.028) 0px, rgba(255,255,255,0.028) 1px, transparent 1px, transparent 3px)";

/** Dust in the dark: deterministic so the picture is the same on every load. */
const KG_PARTICLES = Array.from({ length: 34 }, (_, i) => {
  const rnd = (k: number) => {
    const x = Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453;
    return x - Math.floor(x);
  };
  const palette = ["#7dd3fc", "#f0abfc", "#ffffff", "#a5b4fc", "#67e8f9"];
  return {
    x: rnd(1) * 100,
    y: rnd(2) * 100,
    r: 0.5 + rnd(3) * 1.1,
    color: palette[Math.floor(rnd(4) * palette.length)]!,
    dur: 3 + rnd(5) * 5,
    delay: -rnd(6) * 8,
  };
});

/* ── component ─────────────────────────────────────────────────────────── */

export function KnowledgeGraph() {
  const { lang } = useLang();
  const c = lang === "th" ? COPY.th : COPY.en;
  const nf = useMemo(() => new Intl.NumberFormat(lang === "th" ? "th-TH" : "en-US"), [lang]);
  const labelOf = (n: GraphNodeDef): string => (lang === "th" ? n.label.th : n.label.en);
  const descOf = (n: GraphNodeDef): string => (lang === "th" ? n.desc.th : n.desc.en);

  const [counts, setCounts] = useState<Record<string, number | null> | null>(null);
  const [fetchedAt, setFetchedAt] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [onScreen, setOnScreen] = useState(true);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  const load = useCallback(async () => {
    setCounts(null);
    // Dynamic table list — head-counts only (no rows), RLS still decides
    // what's visible; a blocked table just shows as "unknown" below.
    const db = createClient() as SupabaseClient;
    const results = await Promise.all(
      TABLE_LIST.map(async (t) => {
        try {
          // PostgrestBuilder is PromiseLike only (no .catch) — await + try/catch.
          const r = await db.from(t).select("*", { count: "exact", head: true });
          return [t, r.error ? null : (r.count ?? 0)] as const;
        } catch {
          return [t, null] as const;
        }
      })
    );
    setCounts(Object.fromEntries(results));
    setFetchedAt(new Date().toISOString());
  }, []);

  useEffect(() => {
    void load();
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, [load]);

  /* per-domain row totals (partial counts tolerated) */
  const domainRows = useMemo(() => {
    const out: Record<string, { known: number; unknown: number }> = {};
    for (const n of NODES) {
      let known = 0;
      let unknown = 0;
      for (const t of n.tables) {
        const v = counts?.[t];
        if (v == null) unknown++;
        else known += v;
      }
      out[n.id] = { known, unknown };
    }
    return out;
  }, [counts]);

  const totals = useMemo(() => {
    let knownRows = 0;
    let knownTables = 0;
    if (counts) {
      for (const t of TABLE_LIST) {
        const v = counts[t];
        if (v != null) {
          knownRows += v;
          knownTables++;
        }
      }
    }
    return { knownRows, knownTables };
  }, [counts]);

  /* ── graph container sizing ── */
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const measure = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      setSize((prev) => (prev && prev.w === w && prev.h === h ? prev : { w, h }));
    };
    measure();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measure);
      return () => window.removeEventListener("resize", measure);
    }
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /* ── layout inputs: radius from row count, label lines from the language ── */
  const radiusK = size ? radiusScale(size.w, size.h) : 1;
  const layoutNodes = useMemo(
    () => NODES.map((n) => buildLayoutNode(n.id, lang === "th" ? n.label.th : n.label.en, counts ? (domainRows[n.id]?.known ?? 0) : null, radiusK)),
    [lang, counts, domainRows, radiusK]
  );
  const layoutById = useMemo(() => Object.fromEntries(layoutNodes.map((n) => [n.id, n])), [layoutNodes]);
  const layoutRef = useRef(layoutNodes);
  useEffect(() => {
    layoutRef.current = layoutNodes;
  }, [layoutNodes]);

  /* ── simulation loop ── */
  const posRef = useRef<Record<string, SimNode>>({});
  const prevSizeRef = useRef<{ w: number; h: number } | null>(null);
  const alphaRef = useRef(1);
  const dragRef = useRef<string | null>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const kickRef = useRef<(() => void) | null>(null);
  const [, setFrame] = useState(0);

  useEffect(() => {
    if (!size) return;
    const prev = prevSizeRef.current;
    if (!prev) {
      posRef.current = initPositions(layoutRef.current, size.w, size.h, LAYOUT_OPTS);
    } else if (prev.w > 0 && prev.h > 0 && (prev.w !== size.w || prev.h !== size.h)) {
      const sx = size.w / prev.w;
      const sy = size.h / prev.h;
      for (const n of NODES) {
        const p = posRef.current[n.id];
        if (!p) continue;
        p.x *= sx;
        p.y *= sy;
        p.vx = 0;
        p.vy = 0;
      }
    } else {
      return; // same size — nothing to redo
    }
    prevSizeRef.current = size;
    alphaRef.current = 1;

    let stopped = false;
    let raf: number | null = null;
    const tick = () => {
      raf = null;
      if (stopped) return;
      simulate(layoutRef.current, EDGES, posRef.current, size.w, size.h, alphaRef.current, dragRef.current, LAYOUT_OPTS);
      alphaRef.current *= 0.98;
      const cooled = alphaRef.current <= 0.02 && dragRef.current === null;
      // cooled: make sure no orb or name is left on top of another
      if (cooled) relax(layoutRef.current, posRef.current, size.w, size.h, LAYOUT_OPTS);
      setFrame((f) => f + 1);
      if (!cooled) raf = scheduleRaf(tick);
    };
    kickRef.current = () => {
      if (!stopped && raf === null) raf = scheduleRaf(tick);
    };
    raf = scheduleRaf(tick);

    return () => {
      stopped = true;
      if (raf !== null) cancelRaf(raf);
      kickRef.current = null;
    };
  }, [size]);

  // new radii (row counts arrived) or new label lines (language) → shake the layout loose again
  useEffect(() => {
    if (!size) return;
    alphaRef.current = Math.max(alphaRef.current, 0.55);
    kickRef.current?.();
  }, [layoutNodes, size]);

  // park the CSS animations while the card is scrolled out of view
  useEffect(() => {
    const el = cardRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => setOnScreen(entry?.isIntersecting ?? true), { threshold: 0.05 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const startDrag = useCallback((id: string, e: React.PointerEvent<SVGCircleElement>) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    dragRef.current = id;
    rectRef.current = svgRef.current?.getBoundingClientRect() ?? null;
    setSelected(id);
    alphaRef.current = Math.max(alphaRef.current, 0.5);
    kickRef.current?.();
  }, []);

  const moveDrag = useCallback((id: string, e: React.PointerEvent<SVGCircleElement>) => {
    if (dragRef.current !== id) return;
    const rect = rectRef.current;
    const p = posRef.current[id];
    if (!rect || !p) return;
    const node = layoutRef.current.find((n) => n.id === id);
    const bd = node ? nodeBounds(node, rect.width, rect.height, LAYOUT_OPTS) : null;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    p.x = bd ? clamp(x, bd.xlo, bd.xhi) : x;
    p.y = bd ? clamp(y, bd.ylo, bd.yhi) : y;
    p.vx = 0;
    p.vy = 0;
    alphaRef.current = Math.max(alphaRef.current, 0.35);
    kickRef.current?.();
    setFrame((f) => f + 1);
  }, []);

  const endDrag = useCallback(() => {
    if (dragRef.current === null) return;
    dragRef.current = null;
    alphaRef.current = Math.max(alphaRef.current, 0.4);
    kickRef.current?.();
  }, []);

  /* ── selection (a tap pins it, hovering with a mouse previews it) ── */
  const focusId = selected ?? hovered;
  const neighborIds = useMemo(() => {
    if (!focusId) return null;
    const s = new Set<string>([focusId]);
    for (const e of EDGES) {
      if (e.from === focusId) s.add(e.to);
      if (e.to === focusId) s.add(e.from);
    }
    return s;
  }, [focusId]);

  const selectedNode = selected ? NODES.find((n) => n.id === selected) ?? null : null;
  const selectedEdges = selected ? EDGES.filter((e) => e.from === selected || e.to === selected) : [];

  /* ── JSON catalog (the machine-readable half) ── */
  const catalogJson = useMemo(
    () =>
      JSON.stringify(
        {
          schema: "tiga-agent.data-catalog/v1",
          app: "TIGA Agent",
          generatedAt: fetchedAt,
          note: "Live row counts are head-counts under row-level security; null = not visible to the requesting role.",
          totals: {
            domains: NODES.length,
            tables: TABLE_LIST.length,
            tablesCounted: totals.knownTables,
            rowsCounted: totals.knownRows,
            connections: EDGES.length,
          },
          domains: NODES.map((n) => ({
            id: n.id,
            label: n.label,
            description: n.desc,
            page: n.page ?? null,
            rows: domainRows[n.id]?.known ?? null,
            tables: n.tables.map((t) => ({ name: t, rows: counts?.[t] ?? null })),
          })),
          connections: EDGES.map((e) => ({ from: e.from, to: e.to, relation: e.rel })),
        },
        null,
        2
      ),
    [counts, domainRows, fetchedAt, totals.knownRows, totals.knownTables]
  );

  const copyJson = useCallback(() => {
    const done = () => {
      setCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 1800);
    };
    const fallback = () => {
      const ta = document.createElement("textarea");
      ta.value = catalogJson;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        done();
      } finally {
        ta.remove();
      }
    };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(catalogJson).then(done).catch(fallback);
    } else {
      fallback();
    }
  }, [catalogJson]);

  const downloadJson = useCallback(() => {
    const blob = new Blob([catalogJson], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "tiga-data-catalog.json";
    a.click();
    URL.revokeObjectURL(url);
  }, [catalogJson]);

  const fmtRows = (v: number | null | undefined): string => (v == null ? c.unknown : nf.format(v));

  const fmtTime = (iso: string): string => {
    try {
      return new Intl.DateTimeFormat(lang === "th" ? "th-TH" : "en-GB", { dateStyle: "medium", timeStyle: "short" }).format(new Date(iso));
    } catch {
      return iso.slice(0, 16).replace("T", " ");
    }
  };


  return (
    <div className="space-y-5">
      {/* header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-secondary dark:text-white">{c.title}</h1>
          <p className="mt-1 max-w-2xl text-sm text-secondary/50 dark:text-white/50">{c.subtitle}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {fetchedAt ? (
            <span className="text-xs text-secondary/40 dark:text-white/40">
              {c.refreshed}: {fmtTime(fetchedAt)}
            </span>
          ) : null}
          <button
            type="button"
            onClick={() => void load()}
            disabled={counts === null}
            className="inline-flex items-center gap-2 rounded-xl border border-line/10 bg-white px-3 py-2 text-sm font-medium text-secondary/70 transition-colors hover:text-secondary disabled:opacity-50 dark:border-white/10 dark:bg-white/5 dark:text-white/70 dark:hover:text-white"
          >
            <RefreshCw className={cn("h-4 w-4", counts === null && "animate-spin")} />
            {c.refresh}
          </button>
          {/* Add-data CTA — sits at the right end of the refresh row. Opens the
              dedicated input page (text or any file type) whose saves land in
              this graph's คลังความรู้ domain. */}
          <Link
            href="/knowledge-graph/add"
            className="inline-flex items-center gap-2 rounded-xl bg-primary-gradient px-3 py-2 text-sm font-semibold text-white shadow-glow transition-opacity hover:opacity-90"
          >
            <Plus className="h-4 w-4" />
            {c.addKnowledge}
          </Link>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* ── graph card ── */}
        <div
          ref={cardRef}
          className="relative overflow-hidden rounded-2xl border border-cyan-300/15 bg-[#05070f] shadow-[0_0_0_1px_rgba(99,102,241,0.14),0_26px_80px_-28px_rgba(99,102,241,0.6)] lg:col-span-2"
        >
          <style>{KG_CSS}</style>

          {/* atmosphere: colour wash, grid, scanlines */}
          <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: KG_BACKGROUND }} />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{ backgroundImage: KG_GRID, backgroundSize: "30px 30px", WebkitMaskImage: KG_GRID_MASK, maskImage: KG_GRID_MASK }}
          />
          <div aria-hidden className="pointer-events-none absolute inset-0" style={{ backgroundImage: KG_SCAN }} />

          {/* corner brackets + HUD line */}
          {(["left-2.5 top-2.5 border-l border-t", "right-2.5 top-2.5 border-r border-t", "bottom-2.5 left-2.5 border-b border-l", "bottom-2.5 right-2.5 border-b border-r"] as const).map((pos) => (
            <span
              key={pos}
              aria-hidden
              className={cn("pointer-events-none absolute z-10 h-3.5 w-3.5 border-cyan-300/70", pos)}
              style={{ filter: "drop-shadow(0 0 4px rgba(103,232,249,0.9))" }}
            />
          ))}
          <div className="pointer-events-none absolute left-6 top-4 z-10 flex items-center gap-2 whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.14em] text-cyan-200/70 sm:tracking-[0.18em]">
            <span className="kg-blink h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-300" style={{ boxShadow: "0 0 8px 1px rgba(110,231,183,0.9)" }} />
            <span>knowledge.graph</span>
            <span className="text-fuchsia-300/70">
              {"// "}
              {NODES.length} nodes · {EDGES.length} links
              {counts ? <span className="hidden sm:inline">{` · ${nf.format(totals.knownRows)} rows`}</span> : null}
            </span>
          </div>

          <div ref={wrapRef} className={cn("relative h-[500px] w-full sm:h-[520px] md:h-[580px]", !onScreen && "kg-paused")}>
            {/* radar: concentric rings and a slow sweep behind the graph */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0"
              style={{
                backgroundImage: "repeating-radial-gradient(circle at 50% 48%, transparent 0px, transparent 61px, rgba(125,211,252,0.07) 62px, transparent 63px)",
                WebkitMaskImage: KG_GRID_MASK,
                maskImage: KG_GRID_MASK,
              }}
            />
            <div
              aria-hidden
              className="kg-sweep pointer-events-none absolute left-1/2 top-[48%] aspect-square w-[150%] rounded-full"
              style={{
                transform: "translate(-50%, -50%)",
                background: "conic-gradient(from 0deg, rgba(34,211,238,0) 0deg, rgba(34,211,238,0.13) 34deg, rgba(167,139,250,0.05) 35deg, rgba(34,211,238,0) 36deg)",
                WebkitMaskImage: "radial-gradient(circle, #000 12%, transparent 62%)",
                maskImage: "radial-gradient(circle, #000 12%, transparent 62%)",
              }}
            />
            {counts === null ? (
              <Skeleton className="absolute inset-4 rounded-xl bg-white/5" />
            ) : size ? (
              <svg
                ref={svgRef}
                width="100%"
                height="100%"
                className="kg-appear block select-none"
                onPointerDown={(e) => {
                  if (e.target === e.currentTarget) setSelected(null);
                }}
              >
                <defs>
                  <filter id="kg-bloom" x="-30%" y="-30%" width="160%" height="160%" colorInterpolationFilters="sRGB">
                    <feGaussianBlur stdDeviation="3.6" />
                  </filter>
                  {NODES.map((n) => (
                    <Fragment key={n.id}>
                      {/* soft bloom around the orb */}
                      <radialGradient id={`kg-halo-${n.id}`}>
                        <stop offset="0" stopColor={n.color} stopOpacity="0.72" />
                        <stop offset="0.4" stopColor={n.color} stopOpacity="0.26" />
                        <stop offset="1" stopColor={n.color} stopOpacity="0" />
                      </radialGradient>
                      {/* glass orb: hot highlight → colour → deep rim */}
                      <radialGradient id={`kg-orb-${n.id}`} cx="34%" cy="28%" r="80%">
                        <stop offset="0" stopColor={lighten(n.color, 0.82)} />
                        <stop offset="0.34" stopColor={lighten(n.color, 0.18)} />
                        <stop offset="0.72" stopColor={n.color} />
                        <stop offset="1" stopColor={darken(n.color, 0.5)} />
                      </radialGradient>
                    </Fragment>
                  ))}
                  {EDGES.map((e) => {
                    const a = posRef.current[e.from];
                    const b = posRef.current[e.to];
                    const from = NODES.find((n) => n.id === e.from);
                    const to = NODES.find((n) => n.id === e.to);
                    if (!a || !b || !from || !to) return null;
                    return (
                      <linearGradient key={`${e.from}-${e.to}`} id={`kg-edge-${e.from}-${e.to}`} gradientUnits="userSpaceOnUse" x1={a.x} y1={a.y} x2={b.x} y2={b.y}>
                        <stop offset="0" stopColor={lighten(from.color, 0.12)} />
                        <stop offset="1" stopColor={lighten(to.color, 0.12)} />
                      </linearGradient>
                    );
                  })}
                </defs>

                {/* dust */}
                <g aria-hidden className="pointer-events-none">
                  {KG_PARTICLES.map((d, i) => (
                    <circle key={i} cx={`${d.x}%`} cy={`${d.y}%`} r={d.r} fill={d.color} className="kg-twinkle" style={{ animationDuration: `${d.dur}s`, animationDelay: `${d.delay}s` }} />
                  ))}
                </g>

                {/* edges: bloom underlay, bright core, travelling pulse */}
                <g className="pointer-events-none" style={{ mixBlendMode: "screen" }}>
                  <g filter="url(#kg-bloom)">
                    {EDGES.map((e) => {
                      const a = posRef.current[e.from];
                      const b = posRef.current[e.to];
                      if (!a || !b) return null;
                      const active = focusId === e.from || focusId === e.to;
                      const dim = focusId !== null && !active;
                      return (
                        <line
                          key={`${e.from}-${e.to}`}
                          x1={a.x}
                          y1={a.y}
                          x2={b.x}
                          y2={b.y}
                          stroke={`url(#kg-edge-${e.from}-${e.to})`}
                          strokeWidth={active ? 8 : 5}
                          strokeLinecap="round"
                          opacity={active ? 0.8 : dim ? 0.03 : 0.38}
                        />
                      );
                    })}
                  </g>
                  {EDGES.map((e) => {
                    const a = posRef.current[e.from];
                    const b = posRef.current[e.to];
                    if (!a || !b) return null;
                    const active = focusId === e.from || focusId === e.to;
                    const dim = focusId !== null && !active;
                    return (
                      <line
                        key={`${e.from}-${e.to}`}
                        x1={a.x}
                        y1={a.y}
                        x2={b.x}
                        y2={b.y}
                        stroke={`url(#kg-edge-${e.from}-${e.to})`}
                        strokeWidth={active ? 2 : 1.25}
                        strokeLinecap="round"
                        opacity={active ? 1 : dim ? 0.1 : 0.72}
                      />
                    );
                  })}
                  {EDGES.map((e, i) => {
                    const a = posRef.current[e.from];
                    const b = posRef.current[e.to];
                    if (!a || !b) return null;
                    const active = focusId === e.from || focusId === e.to;
                    const dim = focusId !== null && !active;
                    if (dim) return null;
                    return (
                      <line
                        key={`${e.from}-${e.to}`}
                        x1={a.x}
                        y1={a.y}
                        x2={b.x}
                        y2={b.y}
                        pathLength={100}
                        stroke="#ffffff"
                        strokeWidth={active ? 2.6 : 1.7}
                        strokeLinecap="round"
                        strokeDasharray="1.6 98.4"
                        opacity={active ? 0.95 : 0.55}
                        className="kg-flow"
                        style={{ animationDuration: `${active ? 2.2 : 3.6 + (i % 5) * 0.55}s`, animationDelay: `${-(i * 0.73) % 4}s` }}
                      />
                    );
                  })}
                </g>

                {/* nodes */}
                {NODES.map((n, idx) => {
                  const p = posRef.current[n.id];
                  const ln = layoutById[n.id];
                  if (!p || !ln) return null;
                  const r = ln.r;
                  const connected = !neighborIds || neighborIds.has(n.id);
                  const isFocus = focusId === n.id;
                  const lines = splitLabel(labelOf(n));
                  return (
                    <g key={n.id} transform={`translate(${p.x} ${p.y})`} opacity={connected ? 1 : 0.26} style={{ transition: "opacity 220ms ease" }}>
                      <g className="kg-pop" style={{ animationDelay: `${idx * 70}ms` }}>
                        <circle r={r * 3.6} fill={`url(#kg-halo-${n.id})`} className="kg-breathe pointer-events-none" style={{ mixBlendMode: "screen", animationDelay: `${-idx * 0.6}s` }} />
                        {isFocus ? (
                          <>
                            <circle r={r + 9} fill="none" stroke={n.color} strokeWidth={1.3} strokeDasharray="2 7" strokeLinecap="round" opacity={0.95} className="kg-spin pointer-events-none" />
                            <circle r={r + 15} fill="none" stroke={n.color} strokeWidth={0.8} opacity={0.4} className="pointer-events-none" />
                          </>
                        ) : null}
                        {/* grab area, a little wider than the orb so a thumb can find it */}
                        <circle
                          r={r + 10}
                          fill="transparent"
                          className="cursor-grab active:cursor-grabbing"
                          onPointerDown={(e) => startDrag(n.id, e)}
                          onPointerMove={(e) => moveDrag(n.id, e)}
                          onPointerUp={endDrag}
                          onPointerCancel={endDrag}
                          onLostPointerCapture={endDrag}
                          onPointerEnter={(e) => {
                            if (e.pointerType === "mouse") setHovered(n.id);
                          }}
                          onPointerLeave={() => setHovered((h) => (h === n.id ? null : h))}
                          style={{ touchAction: "none" }}
                        >
                          <title>{`${labelOf(n)} — ${fmtRows(domainRows[n.id]?.known ?? null)} ${c.rowsLabel}`}</title>
                        </circle>
                        <circle
                          r={r}
                          fill={`url(#kg-orb-${n.id})`}
                          stroke={lighten(n.color, 0.55)}
                          strokeWidth={isFocus ? 1.8 : 1.2}
                          strokeOpacity={0.9}
                          className="pointer-events-none"
                          style={{ filter: `drop-shadow(0 0 ${isFocus ? 16 : 10}px ${rgba(n.color, 0.95)})` }}
                        />
                        {/* specular glint: the "light bouncing off glass" */}
                        <ellipse cx={-r * 0.3} cy={-r * 0.42} rx={r * 0.4} ry={r * 0.2} fill="#ffffff" opacity={0.62} transform={`rotate(-30 ${-r * 0.3} ${-r * 0.42})`} className="pointer-events-none" />
                        <circle cx={r * 0.34} cy={r * 0.4} r={Math.max(1.2, r * 0.09)} fill="#ffffff" opacity={0.35} className="pointer-events-none" />
                        <text
                          textAnchor="middle"
                          y={r + LABEL_GAP + LABEL_FONT_PX * 0.8}
                          className="pointer-events-none"
                          style={{
                            fontSize: LABEL_FONT_PX,
                            fontWeight: isFocus ? 700 : 500,
                            letterSpacing: "0.02em",
                            fill: isFocus ? "#ffffff" : "rgba(226,238,255,0.92)",
                            paintOrder: "stroke",
                            stroke: "#04060e",
                            strokeWidth: 3,
                            strokeLinejoin: "round",
                            filter: `drop-shadow(0 0 ${isFocus ? 7 : 3.5}px ${rgba(n.color, isFocus ? 0.95 : 0.6)})`,
                          }}
                        >
                          {lines.map((line, li) => (
                            <tspan key={li} x={0} dy={li === 0 ? 0 : LABEL_LINE_PX}>
                              {line}
                            </tspan>
                          ))}
                        </text>
                      </g>
                    </g>
                  );
                })}
              </svg>
            ) : null}
          </div>

          {/* legend / tap-to-select */}
          <div className="relative flex flex-wrap items-center gap-x-2 gap-y-2 px-3 pb-3 pt-1">
            {NODES.map((n) => (
              <button
                key={n.id}
                type="button"
                aria-pressed={selected === n.id}
                onClick={() => setSelected((s) => (s === n.id ? null : n.id))}
                style={{ "--kg-c": n.color } as CSSProperties}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium backdrop-blur transition-all",
                  selected === n.id
                    ? "border-white/35 bg-white/10 text-white shadow-[0_0_16px_-2px_var(--kg-c)]"
                    : "border-white/10 bg-white/[0.03] text-white/60 hover:border-white/25 hover:text-white/90"
                )}
              >
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: n.color, boxShadow: `0 0 8px 1px ${n.color}` }} />
                {labelOf(n)}
              </button>
            ))}
            <span className="w-full px-1 font-mono text-[10px] uppercase tracking-wider text-cyan-200/40 sm:w-auto">{c.tapHint}</span>
          </div>
        </div>

        {/* ── side panel: detail or overview ── */}
        <div className="rounded-2xl border border-line/10 bg-white p-4 shadow-card dark:border-white/10 dark:bg-[#0d1017]">
          {selectedNode ? (
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <span className="h-3.5 w-3.5 shrink-0 rounded-full" style={{ backgroundColor: selectedNode.color }} />
                <h2 className="text-lg font-bold text-secondary dark:text-white">{labelOf(selectedNode)}</h2>
              </div>
              <p className="text-sm leading-relaxed text-secondary/55 dark:text-white/55">{descOf(selectedNode)}</p>

              <div>
                <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-secondary/35 dark:text-white/35">{c.tablesLabel}</p>
                <ul className="space-y-1.5">
                  {selectedNode.tables.map((t) => (
                    <li key={t} className="flex items-center justify-between gap-3 rounded-lg bg-line/[0.04] px-2.5 py-1.5 text-sm dark:bg-white/[0.04]">
                      <code className="truncate text-secondary/70 dark:text-white/70">{t}</code>
                      <span className="shrink-0 tabular-nums text-secondary/55 dark:text-white/55">{fmtRows(counts?.[t])}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-secondary/35 dark:text-white/35">{c.connectionsLabel}</p>
                {selectedEdges.length ? (
                  <ul className="space-y-1.5">
                    {selectedEdges.map((e) => {
                      const otherId = e.from === selectedNode.id ? e.to : e.from;
                      const other = NODES.find((n) => n.id === otherId);
                      if (!other) return null;
                      return (
                        <li key={`${e.from}-${e.to}`}>
                          <button
                            type="button"
                            onClick={() => setSelected(otherId)}
                            className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm text-secondary/65 transition-colors hover:bg-line/5 dark:text-white/65 dark:hover:bg-white/5"
                          >
                            <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: other.color }} />
                            <span className="truncate">{labelOf(other)}</span>
                            <span className="ml-auto shrink-0 text-[11px] text-secondary/40 dark:text-white/40">
                              {lang === "th" ? e.rel.th : e.rel.en}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="text-sm text-secondary/40 dark:text-white/40">{c.noConnections}</p>
                )}
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                {selectedNode.page ? (
                  <Link
                    href={selectedNode.page}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-purple-600 hover:underline dark:text-purple-300"
                  >
                    {c.openPage} <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                ) : (
                  <span />
                )}
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="rounded-lg border border-line/10 px-2.5 py-1 text-xs text-secondary/50 hover:text-secondary dark:border-white/10 dark:text-white/50 dark:hover:text-white"
                >
                  ✕
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-secondary dark:text-white">{c.overview}</h2>
              <dl className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-line/[0.04] p-3 dark:bg-white/[0.04]">
                  <dt className="text-[11px] uppercase tracking-wider text-secondary/40 dark:text-white/40">{c.domains}</dt>
                  <dd className="text-xl font-bold tabular-nums text-secondary dark:text-white">{NODES.length}</dd>
                </div>
                <div className="rounded-xl bg-line/[0.04] p-3 dark:bg-white/[0.04]">
                  <dt className="text-[11px] uppercase tracking-wider text-secondary/40 dark:text-white/40">{c.tableCount}</dt>
                  <dd className="text-xl font-bold tabular-nums text-secondary dark:text-white">
                    {totals.knownTables}
                    <span className="text-sm font-normal text-secondary/40 dark:text-white/40">/{TABLE_LIST.length}</span>
                  </dd>
                </div>
                <div className="rounded-xl bg-line/[0.04] p-3 dark:bg-white/[0.04]">
                  <dt className="text-[11px] uppercase tracking-wider text-secondary/40 dark:text-white/40">{c.knownRows}</dt>
                  <dd className="text-xl font-bold tabular-nums text-secondary dark:text-white">{nf.format(totals.knownRows)}</dd>
                </div>
                <div className="rounded-xl bg-line/[0.04] p-3 dark:bg-white/[0.04]">
                  <dt className="text-[11px] uppercase tracking-wider text-secondary/40 dark:text-white/40">{c.connections}</dt>
                  <dd className="text-xl font-bold tabular-nums text-secondary dark:text-white">{EDGES.length}</dd>
                </div>
              </dl>
              <p className="text-xs leading-relaxed text-secondary/40 dark:text-white/40">
                {c.catalogHint}. ({c.sumNote})
              </p>
              <p className="text-xs text-secondary/40 dark:text-white/40">{c.tapHint}</p>
            </div>
          )}
        </div>

        {/* ── data catalog ── */}
        <div className="rounded-2xl border border-line/10 bg-white p-4 shadow-card lg:col-span-3 dark:border-white/10 dark:bg-[#0d1017]">
          <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-bold text-secondary dark:text-white">{c.catalog}</h2>
              <p className="text-xs text-secondary/45 dark:text-white/45">{c.catalogHint}</p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={copyJson}
                className="inline-flex items-center gap-2 rounded-xl bg-primary-gradient px-3 py-2 text-sm font-semibold text-white shadow-glow transition-opacity hover:opacity-90"
              >
                <Copy className="h-4 w-4" />
                {copied ? c.copied : c.copyJson}
              </button>
              <button
                type="button"
                onClick={downloadJson}
                className="inline-flex items-center gap-2 rounded-xl border border-line/10 px-3 py-2 text-sm font-medium text-secondary/70 hover:text-secondary dark:border-white/10 dark:text-white/70 dark:hover:text-white"
              >
                <Download className="h-4 w-4" />
                {c.downloadJson}
              </button>
            </div>
          </div>

          {counts === null ? (
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-14 bg-white/5" />
              ))}
            </div>
          ) : (
            <ul className="divide-y divide-line/10 dark:divide-white/5">
              {NODES.map((n) => {
                const rows = domainRows[n.id];
                return (
                  <li key={n.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5">
                    <button
                      type="button"
                      onClick={() => setSelected((s) => (s === n.id ? null : n.id))}
                      className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                    >
                      <span className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: n.color }} />
                      <span className="truncate text-sm font-semibold text-secondary dark:text-white">{labelOf(n)}</span>
                      <span className="hidden truncate text-xs text-secondary/40 dark:text-white/40 sm:inline">{descOf(n)}</span>
                    </button>
                    <span className="shrink-0 text-xs tabular-nums text-secondary/50 dark:text-white/50">
                      {n.tables.length} {c.tableCount.toLowerCase()} · {fmtRows(rows?.known ?? null)} {c.rowsLabel}
                      {rows?.unknown ? ` +${rows.unknown}?` : ""}
                    </span>
                    {n.page ? (
                      <Link
                        href={n.page}
                        className="shrink-0 text-xs font-medium text-purple-600 hover:underline dark:text-purple-300"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {c.openPage} →
                      </Link>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
