#!/usr/bin/env node
// Checks the OpenRouter model slugs the BOS edge functions call against
// OpenRouter's PUBLIC model catalogue (GET https://openrouter.ai/api/v1/models:
// no key, no account, nothing about this project is sent), and prints what the
// catalogue offers per vendor and for free, so a model list can be chosen from
// real data instead of from memory or search results.
//
// Why it exists: the machine that edits this repo cannot reach openrouter.ai, so
// a slug typed from memory was never test-called, and OpenRouter retires free
// routes without notice (2026-09-10: deepseek/deepseek-chat-v3-0324:free
// answered 404). GitHub's runners can reach it: .github/workflows/bos-model-slugs.yml
// runs this when ai-provider.ts changes and on demand. Locally, from bos/:
//   node scripts/check-model-slugs.mjs          (report, exit 0)
//   node scripts/check-model-slugs.mjs --strict (exit 1 when a slug is missing)
//
// Read the output for three things: a configured slug that is MISSING (the model
// picker would offer a model that answers 404), a configured slug with tools NO
// (chat-core sends tool definitions on every call, so it would fail the same
// way), and the free / newest lists, which say what could be added.

import { readFileSync } from "node:fs";

const CATALOGUE = "https://openrouter.ai/api/v1/models";
const STRICT = process.argv.includes("--strict");

// Vendors whose newest models are listed (any price): [prefix, how many]. Free models are listed for every vendor.
const VENDORS = [
  ["anthropic", 8],
  ["google", 24],
  ["openai", 10],
  ["meta", 12],
  ["meta-llama", 4],
  ["x-ai", 8],
  ["deepseek", 10],
  ["z-ai", 10],
  ["minimax", 6],
  ["moonshotai", 8],
  ["qwen", 12],
  ["mistralai", 6],
  ["nvidia", 8],
  ["xiaomi", 6],
  ["baidu", 6],
];

function slugTable(file) {
  const text = readFileSync(new URL(`../supabase/functions/_shared/${file}`, import.meta.url), "utf8");
  const start = text.indexOf("const OPENROUTER_MODEL_SLUGS:");
  if (start < 0) throw new Error(`OPENROUTER_MODEL_SLUGS not found in ${file}`);
  const end = text.indexOf("\n};", start);
  const body = text
    .slice(start, end)
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\/\/.*$/gm, "");
  const rows = [];
  const entry = /(?:"([^"]+)"|\b([A-Za-z0-9_]+)\b):\s*\{\s*envVar:\s*"([^"]+)",\s*slug:\s*"([^"]+)"\s*\}/g;
  for (const m of body.matchAll(entry)) rows.push({ file, id: m[1] ?? m[2], envVar: m[3], slug: m[4] });
  if (rows.length === 0) throw new Error(`no slug rows parsed from ${file}`);
  return rows;
}

async function fetchCatalogue() {
  let last;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(CATALOGUE, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(30_000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const body = await res.json();
      if (!Array.isArray(body.data)) throw new Error("no data array in the response");
      return body.data;
    } catch (e) {
      last = e;
      await new Promise((r) => setTimeout(r, attempt * 2000));
    }
  }
  throw new Error(`could not read the OpenRouter catalogue: ${last}`);
}

const perM = (v) => {
  const n = Number(v) * 1e6;
  return Number.isFinite(n) && n >= 0 ? n.toFixed(n < 1 ? 3 : 2) : "?";
};
const day = (t) => (t ? new Date(t * 1000).toISOString().slice(0, 10) : "?");
const hasTools = (m) => Array.isArray(m.supported_parameters) && m.supported_parameters.includes("tools");
const isFree = (m) => Number(m.pricing?.prompt) === 0 && Number(m.pricing?.completion) === 0;
const ctx = (m) => (m.context_length ? `${Math.round(m.context_length / 1000)}K` : "?");
const describe = (m) =>
  `in $${perM(m.pricing?.prompt)} out $${perM(m.pricing?.completion)} | ctx ${ctx(m).padStart(6)} | tools ${hasTools(m) ? "yes" : "NO "} | ${day(m.created)}` +
  (m.expiration_date ? ` | EXPIRES ${m.expiration_date}` : "");

const models = await fetchCatalogue();
const byId = new Map(models.map((m) => [m.id, m]));
const byCanonical = new Map(models.filter((m) => m.canonical_slug).map((m) => [m.canonical_slug, m]));
console.log(`OpenRouter catalogue: ${models.length} models, ${models.filter(isFree).length} priced at zero`);

function suggestions(slug) {
  const clean = slug.replace(/^~/, "");
  const vendor = clean.split("/")[0];
  const tokens = [...new Set(clean.split(/[/:.-]/).filter((t) => t.length > 1))];
  return models
    .filter((m) => m.id.startsWith(`${vendor}/`))
    .map((m) => ({ m, score: tokens.filter((t) => m.id.includes(t)).length }))
    .filter((x) => x.score > 1)
    .sort((a, b) => b.score - a.score || (b.m.created ?? 0) - (a.m.created ?? 0))
    .slice(0, 3)
    .map((x) => x.m.id);
}

// ── 1. every slug the edge code calls ──────────────────────────────────────────────────────────
console.log("\n=== 1. CONFIGURED SLUGS (ai-provider.ts + strategy-models.ts) ===");
let missing = 0;
let noTools = 0;
for (const file of ["ai-provider.ts", "strategy-models.ts"]) {
  for (const row of slugTable(file)) {
    const m = byId.get(row.slug) ?? byCanonical.get(row.slug);
    const label = `${file.slice(0, 2)} ${row.id}`.padEnd(30);
    if (m) {
      const flags = [];
      if (!hasTools(m)) {
        flags.push("NO TOOL SUPPORT");
        noTools++;
      }
      console.log(`OK      ${label} ${row.slug.padEnd(52)} ${describe(m)}${flags.length ? `  <== ${flags.join(", ")}` : ""}`);
      if (!hasTools(m)) console.log(`::warning title=No tool support::${row.slug} (${row.id}) does not list "tools" in supported_parameters`);
    } else if (row.slug.startsWith("~")) {
      console.log(`ALIAS?  ${label} ${row.slug}  (a "latest" alias; aliases are not always listed in /models)`);
    } else {
      missing++;
      const hint = suggestions(row.slug);
      console.log(`MISSING ${label} ${row.slug}${hint.length ? `  <== did you mean: ${hint.join(" | ")}` : ""}`);
      console.log(`::warning title=Model slug not in OpenRouter catalogue::${row.slug} (${row.id}, ${row.file})`);
    }
  }
}
// The Gemini models called on Google's own API (GEMINI_DIRECT_MODELS in ai-provider.ts) cannot be checked
// without a Google key, but OpenRouter lists Google's models under google/<same code>: a code that is not
// there is very likely retired on Google's side too (Google shuts previews down).
{
  const text = readFileSync(new URL("../supabase/functions/_shared/ai-provider.ts", import.meta.url), "utf8");
  const start = text.indexOf("const GEMINI_DIRECT_MODELS = {");
  const end = text.indexOf("} as const;", start);
  const block = start >= 0 && end > start ? text.slice(start, end) : "";
  for (const m of block.matchAll(/"([^"]+)":\s*\{\s*envVar:\s*"([^"]+)",\s*model:\s*"([^"]+)"/g)) {
    const [, id, , code] = m;
    const hit = byId.get(`google/${code}`);
    const label = `ai ${id}`.padEnd(30);
    if (hit) console.log(`OK      ${label} google/${code}`.padEnd(88) + ` ${describe(hit)}  (direct Google API; OpenRouter mirror)`);
    else {
      missing++;
      console.log(`MISSING ${label} google/${code}  (direct Google API code not listed on OpenRouter: probably retired)`);
      console.log(`::warning title=Gemini code not on OpenRouter::${code} (${id})`);
    }
  }
}
console.log(`\nconfigured slugs missing from the catalogue: ${missing}; without tool support: ${noTools}`);

// ── 2. every free model, newest first ──────────────────────────────────────────────────────────
console.log("\n=== 2. FREE MODELS (price 0 in and out), newest first ===");
const free = models.filter(isFree).sort((a, b) => (b.created ?? 0) - (a.created ?? 0));
for (const m of free) console.log(`${m.id.padEnd(58)} ${describe(m)}`);

// ── 3. newest models of the big vendors, any price ─────────────────────────────────────────────
console.log("\n=== 3. NEWEST PER VENDOR (any price; :free listed in section 2) ===");
for (const [vendor, limit] of VENDORS) {
  const rows = models
    .filter((m) => m.id.startsWith(`${vendor}/`) && !m.id.includes(":"))
    .sort((a, b) => (b.created ?? 0) - (a.created ?? 0))
    .slice(0, limit);
  console.log(`--- ${vendor} (${models.filter((m) => m.id.startsWith(`${vendor}/`)).length} models) ---`);
  for (const m of rows) console.log(`${m.id.padEnd(58)} ${describe(m)}`);
}

if (STRICT && missing > 0) process.exit(1);
