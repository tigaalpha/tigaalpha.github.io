// Pure helpers (no React, no Supabase) behind the "add / edit agent" feature of
// the AI Automation Chat page, so they can be unit-tested under Node.
//
// Storage (both are integration_settings rows, owner/admin writable from the
// browser by the table's RLS policy, no migration needed):
//   custom_departments  JSON array of { slug, label, systemPrompt, createdAt }
//                       — the SAME shape the ai-chat edge function reads and
//                       rewrites (departments.ts / chat-core.ts createAgent), so
//                       an agent added here can be answered and commanded by the
//                       Chief of Staff straight away.
//   agent_profiles      JSON object { [slug]: { name?, color?, icon?, emoji?,
//                       group? } } — the "look" and display-name overrides. It is
//                       a SEPARATE key on purpose: createAgent() rewrites the whole
//                       custom_departments array from a fixed three-field shape and
//                       would silently drop any extra field stored there.

export const CUSTOM_DEPARTMENTS_KEY = "custom_departments";
export const PROFILES_KEY = "agent_profiles";
// Same ceiling as MAX_CUSTOM_DEPARTMENTS in supabase/functions/_shared/departments.ts.
export const MAX_CUSTOM_AGENTS = 20;
export const MAX_NAME_LENGTH = 30;
export const MAX_ROLE_LENGTH = 400;

export interface AgentColor {
  id: string;
  label: string;
  hex: string;
}

// Same family of choices Claude Code offers when it creates an agent (red, blue,
// green, yellow, purple, orange, pink, cyan) plus a few neighbours.
export const AGENT_COLORS: readonly AgentColor[] = [
  { id: "red", label: "แดง", hex: "#ef4444" },
  { id: "orange", label: "ส้ม", hex: "#f97316" },
  { id: "yellow", label: "เหลือง", hex: "#eab308" },
  { id: "green", label: "เขียว", hex: "#22c55e" },
  { id: "teal", label: "เขียวมิ้นต์", hex: "#14b8a6" },
  { id: "cyan", label: "ฟ้า", hex: "#06b6d4" },
  { id: "blue", label: "น้ำเงิน", hex: "#3b82f6" },
  { id: "indigo", label: "คราม", hex: "#6366f1" },
  { id: "purple", label: "ม่วง", hex: "#a855f7" },
  { id: "pink", label: "ชมพู", hex: "#ec4899" },
  { id: "rose", label: "กุหลาบ", hex: "#f43f5e" },
  { id: "slate", label: "เทา", hex: "#64748b" },
];

export const AGENT_COLOR_BY_ID: Readonly<Record<string, AgentColor>> = Object.fromEntries(
  AGENT_COLORS.map((c) => [c.id, c])
);

// The component maps each id to a lucide icon (agent-icons.tsx); the ids live
// here so a stored profile can be validated without importing React.
export const AGENT_ICON_IDS = [
  "bot", "brain", "sparkles", "rocket", "target", "shield", "heart",
  "star", "zap", "lightbulb", "megaphone", "trending", "briefcase", "calculator",
  "book", "camera", "code", "headphones", "palette", "music", "pen",
  "globe", "wrench", "users", "settings", "cart", "share", "message",
] as const;

export type AgentIconId = (typeof AGENT_ICON_IDS)[number];

const ICON_ID_SET: ReadonlySet<string> = new Set(AGENT_ICON_IDS);

export const AGENT_EMOJIS: readonly string[] = [
  "🤖", "🧠", "🦊", "🐱", "🐼", "🦉", "🐙",
  "🦄", "🚀", "⭐", "🔥", "💡", "🎹", "🎵",
  "📈", "💬", "🛡️", "🎯", "🧪", "🎨", "📚",
  "🌱", "☕", "🏆", "🔧", "📣", "💼", "🧾",
];

export interface AgentProfile {
  name?: string;
  color?: string;
  icon?: string;
  emoji?: string;
  group?: string;
}

export type AgentProfiles = Record<string, AgentProfile>;

export interface CustomAgentRecord {
  slug: string;
  label: string;
  systemPrompt: string;
  createdAt?: string;
}

const SLUG_RE = /^[a-z0-9_]{1,32}$/;

export function isValidSlug(slug: unknown): slug is string {
  return typeof slug === "string" && SLUG_RE.test(slug);
}

// Same rule as normalizeSlug() in the edge function's departments.ts.
export function normalizeSlug(raw: string): string {
  return raw.toLowerCase().replace(/[^a-z0-9_]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 32);
}

// A name lands inside double quotes in the agent's persona, so quotes and line
// breaks are removed rather than escaped.
export function cleanName(raw: string): string {
  return raw
    .replace(/["“”„‟]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX_NAME_LENGTH)
    .trim();
}

export function cleanEmoji(raw: string): string {
  const s = raw.trim();
  if (!s) return "";
  const chars = Array.from(s);
  // Letters / digits make an initial (e.g. "ก" or "AB"), not a word.
  if (/^[\p{L}\p{M}\p{N}]+$/u.test(s)) return chars.slice(0, 3).join("");
  // Up to one ZWJ sequence (family / profession emoji are up to 7 code points).
  if (chars.length > 7 || s.length > 16) return "";
  return s;
}

function cleanProfile(v: Record<string, unknown>): AgentProfile {
  const out: AgentProfile = {};
  if (typeof v.name === "string") {
    const name = cleanName(v.name);
    if (name) out.name = name;
  }
  if (typeof v.color === "string" && AGENT_COLOR_BY_ID[v.color]) out.color = v.color;
  if (typeof v.icon === "string" && ICON_ID_SET.has(v.icon)) out.icon = v.icon;
  if (typeof v.emoji === "string") {
    const emoji = cleanEmoji(v.emoji);
    if (emoji) out.emoji = emoji;
  }
  if (isValidSlug(v.group)) out.group = v.group;
  return out;
}

export function parseProfiles(raw: string | null | undefined): AgentProfiles {
  if (!raw) return {};
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return {};
  }
  if (!data || typeof data !== "object" || Array.isArray(data)) return {};
  const out: AgentProfiles = {};
  for (const [slug, value] of Object.entries(data as Record<string, unknown>)) {
    if (!isValidSlug(slug) || !value || typeof value !== "object" || Array.isArray(value)) continue;
    const profile = cleanProfile(value as Record<string, unknown>);
    if (Object.keys(profile).length > 0) out[slug] = profile;
  }
  return out;
}

export function serializeProfiles(profiles: AgentProfiles): string {
  const clean: AgentProfiles = {};
  for (const [slug, p] of Object.entries(profiles)) {
    const c = cleanProfile(p as Record<string, unknown>);
    if (isValidSlug(slug) && Object.keys(c).length > 0) clean[slug] = c;
  }
  return JSON.stringify(clean);
}

// Merge `patch` into one agent's profile. A key set to null / "" is removed; an
// agent left with an empty profile is removed from the map. Returns a new object.
export function patchProfile(
  profiles: AgentProfiles,
  slug: string,
  patch: { [K in keyof AgentProfile]?: string | null }
): AgentProfiles {
  const merged: Record<string, unknown> = { ...(profiles[slug] ?? {}) };
  for (const [key, value] of Object.entries(patch)) {
    if (value === null || value === undefined || value === "") delete merged[key];
    else merged[key] = value;
  }
  const next: AgentProfiles = { ...profiles };
  const clean = cleanProfile(merged);
  if (Object.keys(clean).length > 0) next[slug] = clean;
  else delete next[slug];
  return next;
}

export function removeProfile(profiles: AgentProfiles, slug: string): AgentProfiles {
  const next = { ...profiles };
  delete next[slug];
  return next;
}

export function sameProfiles(a: AgentProfiles, b: AgentProfiles): boolean {
  return serializeProfiles(a) === serializeProfiles(b);
}

// ── custom_departments records ──────────────────────────────────────────────

export function parseCustomRecords(raw: string | null | undefined): CustomAgentRecord[] {
  if (!raw) return [];
  try {
    const list = JSON.parse(raw);
    if (!Array.isArray(list)) return [];
    return list
      .filter((d) => d && typeof d.slug === "string" && typeof d.label === "string")
      .map((d) => ({
        slug: d.slug as string,
        label: d.label as string,
        systemPrompt: typeof d.systemPrompt === "string" ? d.systemPrompt : "",
        ...(typeof d.createdAt === "string" ? { createdAt: d.createdAt } : {}),
      }));
  } catch {
    return [];
  }
}

export function serializeCustomRecords(list: CustomAgentRecord[]): string {
  return JSON.stringify(
    list.map((d) => ({
      slug: d.slug,
      label: d.label,
      systemPrompt: d.systemPrompt,
      createdAt: d.createdAt ?? new Date().toISOString(),
    }))
  );
}

// Byte-for-byte the persona of personaForCustomAgent() in the edge function
// (departments.ts); lib/delegation-contract.test.ts pins that they stay equal.
export function personaForCustomAgent(label: string, role: string, extra: string): string {
  return (
    `คุณคือ "${label}" — เอเจนต์ลูกน้องของ Chief of Staff ใน TIGA.AI (โรงเรียนสอนเปียโน) ` +
    `หน้าที่ของคุณ: ${role} ` +
    (extra ? `แนวทางเพิ่มเติม: ${extra} ` : "") +
    `เมื่อได้รับคำสั่งจาก Chief of Staff หรือเจ้าของ ให้ลงมือทำและสรุปผลเป็นข้อความเดียว กระชับ ชัดเจน ` +
    `ถ้าต้องการรายงานความคืบหน้า ถามข้อมูล หรือขอให้ตัดสินใจ ให้ใช้เครื่องมือ message_chief_of_staff คุยกับ Chief of Staff ตอบเป็นภาษาไทย`
  );
}

export const DEFAULT_ROLE =
  "ผู้ช่วยเอนกประสงค์ของเจ้าของธุรกิจ รับงานที่ได้รับมอบหมาย วิเคราะห์ ลงมือทำ และสรุปผลให้";

// slug = agent_<time><2 random chars>, always unique among `taken` and ≤ 32 chars.
export function newAgentSlug(taken: Iterable<string>, now = Date.now(), random = Math.random): string {
  const used = new Set(taken);
  for (let i = 0; i < 20; i++) {
    const salt = Math.floor(random() * 36 * 36).toString(36).padStart(2, "0");
    const slug = `agent_${(now + i).toString(36)}${salt}`.slice(0, 32);
    if (!used.has(slug)) return slug;
  }
  return `agent_${now.toString(36)}_${used.size}`.slice(0, 32);
}

export function buildAgentRecord(input: {
  label: string;
  role: string;
  groupLabel?: string;
  takenSlugs: Iterable<string>;
  now?: number;
  random?: () => number;
}): CustomAgentRecord {
  const label = cleanName(input.label);
  const role = input.role.replace(/\s+/g, " ").trim().slice(0, MAX_ROLE_LENGTH) || DEFAULT_ROLE;
  const extra = input.groupLabel ? `สังกัดแผนก "${input.groupLabel}" — ทำงานประสานกับแผนกนี้` : "";
  const now = input.now ?? Date.now();
  return {
    slug: newAgentSlug(input.takenSlugs, now, input.random),
    label,
    systemPrompt: personaForCustomAgent(label, role, extra),
    createdAt: new Date(now).toISOString(),
  };
}

// Rename = replace the quoted label at the start of the stored persona, so the
// agent introduces itself under its new name. Everything else is kept as is.
export function renameInPersona(systemPrompt: string, oldLabel: string, newLabel: string): string {
  const from = `"${oldLabel}"`;
  const at = systemPrompt.indexOf(from);
  if (at < 0) return systemPrompt;
  return systemPrompt.slice(0, at) + `"${newLabel}"` + systemPrompt.slice(at + from.length);
}

// ── list order ─────────────────────────────────────────────────────────────

// Built-in departments keep their order; an added agent that belongs to a
// department is listed right under it; the rest follow at the end.
export function orderAgents<T extends { slug: string; group?: string }>(builtIns: T[], customs: T[]): T[] {
  const builtInSlugs = new Set(builtIns.map((d) => d.slug));
  const out: T[] = [];
  for (const dept of builtIns) {
    out.push(dept);
    for (const c of customs) if (c.group === dept.slug) out.push(c);
  }
  for (const c of customs) if (!c.group || !builtInSlugs.has(c.group)) out.push(c);
  return out;
}

export function hashSlug(slug: string): number {
  let h = 0;
  for (let i = 0; i < slug.length; i++) h = (h * 31 + slug.charCodeAt(i)) >>> 0;
  return h;
}

export function sameLabel(a: string, b: string): boolean {
  return a.trim().toLowerCase() === b.trim().toLowerCase();
}
