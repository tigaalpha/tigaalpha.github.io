import { describe, expect, it } from "vitest";
import {
  AGENT_COLORS,
  AGENT_ICON_IDS,
  DEFAULT_ROLE,
  MAX_NAME_LENGTH,
  buildAgentRecord,
  cleanEmoji,
  cleanName,
  newAgentSlug,
  normalizeSlug,
  orderAgents,
  parseCustomRecords,
  parseProfiles,
  patchProfile,
  personaForCustomAgent,
  removeProfile,
  renameInPersona,
  serializeCustomRecords,
  serializeProfiles,
} from "./agent-profiles";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  DEPARTMENTS as EDGE_DEPARTMENTS,
  findDepartment as edgeFindDepartment,
  allDepartments as edgeAllDepartments,
  normalizeSlug as edgeNormalizeSlug,
  personaForCustomAgent as edgePersona,
} from "../../../supabase/functions/_shared/departments";

// What the AI Automation Chat page stores when the owner adds / restyles an
// agent. The ai-chat edge function reads custom_departments, so the page's
// records must stay readable by the edge function's own loader.

function stubDb(settings: Record<string, string>) {
  return {
    from() {
      let key = "";
      const q = {
        select: () => q,
        eq: (_col: string, value: string) => {
          key = value;
          return q;
        },
        maybeSingle: async () => ({ data: key in settings ? { value: settings[key] } : null }),
      };
      return q;
    },
  };
}

describe("agent profiles (name / look overrides)", () => {
  it("keeps valid entries and drops everything else", () => {
    const raw = JSON.stringify({
      growth: { name: "การเติบโต", color: "teal", icon: "rocket" },
      agent_ab12: { emoji: "🦊", group: "marketing" },
      "Bad Slug": { name: "x" },
      sales: { color: "not-a-colour", icon: "nope", name: "   " },
      tech: "string",
      ops: null,
    });
    expect(parseProfiles(raw)).toEqual({
      growth: { name: "การเติบโต", color: "teal", icon: "rocket" },
      agent_ab12: { emoji: "🦊", group: "marketing" },
    });
  });

  it("is tolerant of missing / broken storage", () => {
    expect(parseProfiles(null)).toEqual({});
    expect(parseProfiles("")).toEqual({});
    expect(parseProfiles("{not json")).toEqual({});
    expect(parseProfiles("[1,2]")).toEqual({});
    expect(parseProfiles('"x"')).toEqual({});
  });

  it("round-trips through serialize / parse", () => {
    const profiles = { growth: { name: "A", color: "red" }, sales: { icon: "cart" } };
    expect(parseProfiles(serializeProfiles(profiles))).toEqual(profiles);
  });

  it("patchProfile sets, clears and prunes without mutating its input", () => {
    const start = { growth: { name: "A", color: "red" } };
    const frozen = JSON.stringify(start);
    const a = patchProfile(start, "growth", { color: "blue", icon: "zap" });
    expect(a.growth).toEqual({ name: "A", color: "blue", icon: "zap" });
    const b = patchProfile(a, "growth", { name: null, color: null, icon: "" });
    expect(b).toEqual({});
    expect(patchProfile({}, "x_1", { emoji: "🔥" })).toEqual({ x_1: { emoji: "🔥" } });
    expect(JSON.stringify(start)).toBe(frozen);
    expect(removeProfile(a, "growth")).toEqual({});
  });

  it("every colour and icon id is unique and the page has a component for each icon", () => {
    expect(new Set(AGENT_COLORS.map((c) => c.id)).size).toBe(AGENT_COLORS.length);
    expect(new Set(AGENT_ICON_IDS).size).toBe(AGENT_ICON_IDS.length);
    // agent-avatar.tsx cannot be imported here (vitest has no JSX transform for
    // it); tsc already forces the Record<AgentIconId, …> to be exhaustive, this
    // re-checks it from the source text.
    const source = readFileSync(join(__dirname, "../components/agent-avatar.tsx"), "utf8");
    const block = source.slice(source.indexOf("export const AGENT_ICONS"), source.indexOf("export function iconIdOf"));
    const mapped = [...block.matchAll(/^\s{2}([a-z]+):\s*[A-Za-z0-9]+,$/gm)].map((m) => m[1]);
    expect(mapped.sort()).toEqual([...AGENT_ICON_IDS].sort());
  });
});

describe("names and emoji", () => {
  it("cleanName removes quotes, collapses whitespace and caps the length", () => {
    expect(cleanName('  รีวิว   "ลูกค้า"  ')).toBe("รีวิว ลูกค้า");
    expect(cleanName("x".repeat(80))).toHaveLength(MAX_NAME_LENGTH);
    expect(cleanName('""')).toBe("");
  });

  it("cleanEmoji keeps an emoji, shortens letters to an initial, drops junk", () => {
    expect(cleanEmoji("🦊")).toBe("🦊");
    expect(cleanEmoji("👩‍💻")).toBe("👩‍💻");
    expect(cleanEmoji("ABCDEFG")).toBe("ABC");
    expect(cleanEmoji("ก")).toBe("ก");
    expect(cleanEmoji("   ")).toBe("");
    expect(cleanEmoji("🦊🦊🦊🦊🦊🦊🦊🦊🦊")).toBe("");
  });
});

describe("a page-made agent is a first-class agent for the edge function", () => {
  it("builds exactly the persona the edge function builds", () => {
    expect(personaForCustomAgent("รีวิวลูกค้า", "ตรวจรีวิว", "โทนสุภาพ")).toBe(edgePersona("รีวิวลูกค้า", "ตรวจรีวิว", "โทนสุภาพ"));
    expect(personaForCustomAgent("A", "B", "")).toBe(edgePersona("A", "B", ""));
  });

  it("uses the same slug rule as the edge function", () => {
    for (const raw of ["Review Agent", "รีวิว", "a--b__c", "x".repeat(60)]) {
      expect(normalizeSlug(raw)).toBe(edgeNormalizeSlug(raw));
    }
  });

  it("a record added by the page is read back by the edge loader and can be commanded", async () => {
    const record = buildAgentRecord({
      label: "รีวิวลูกค้า",
      role: "ตรวจรีวิวใหม่ทุกวัน",
      groupLabel: "ลูกค้า",
      takenSlugs: EDGE_DEPARTMENTS.map((d) => d.slug),
      now: 1_800_000_000_000,
      random: () => 0.5,
    });
    const db = stubDb({ custom_departments: serializeCustomRecords([record]) });
    const found = await edgeFindDepartment(db, record.slug);
    expect(found).toMatchObject({ slug: record.slug, label: "รีวิวลูกค้า", custom: true });
    expect(found?.systemPrompt).toContain("ตรวจรีวิวใหม่ทุกวัน");
    expect(found?.systemPrompt).toContain('สังกัดแผนก "ลูกค้า"');
    expect((await edgeAllDepartments(db)).map((d) => d.slug)).toContain(record.slug);
  });

  it("falls back to a default role and has no department sentence when none is given", () => {
    const record = buildAgentRecord({ label: "ผู้ช่วย", role: "   ", takenSlugs: [] });
    expect(record.systemPrompt).toContain(DEFAULT_ROLE);
    expect(record.systemPrompt).not.toContain("สังกัดแผนก");
  });

  it("slugs are valid, short and never collide", () => {
    const taken = new Set<string>();
    for (let i = 0; i < 200; i++) {
      const slug = newAgentSlug(taken, 1_800_000_000_000, () => 0.123);
      expect(slug).toMatch(/^[a-z0-9_]{1,32}$/);
      expect(normalizeSlug(slug)).toBe(slug);
      expect(taken.has(slug)).toBe(false);
      taken.add(slug);
    }
  });

  it("custom records parse and serialize to the three fields the edge function reads", () => {
    const raw = JSON.stringify([
      { slug: "a_1", label: "A", systemPrompt: "p", createdAt: "2026-01-01T00:00:00.000Z", extra: 1 },
      { slug: 5, label: "bad" },
    ]);
    const list = parseCustomRecords(raw);
    expect(list).toEqual([{ slug: "a_1", label: "A", systemPrompt: "p", createdAt: "2026-01-01T00:00:00.000Z" }]);
    expect(Object.keys(JSON.parse(serializeCustomRecords(list))[0]).sort()).toEqual(["createdAt", "label", "slug", "systemPrompt"]);
  });

  it("rename rewrites the quoted name in the persona and nothing else", () => {
    const persona = personaForCustomAgent("เก่า", "งาน", "");
    const renamed = renameInPersona(persona, "เก่า", "ใหม่");
    expect(renamed).toBe(personaForCustomAgent("ใหม่", "งาน", ""));
    expect(renameInPersona("ไม่มีชื่อ", "เก่า", "ใหม่")).toBe("ไม่มีชื่อ");
  });
});

describe("list order", () => {
  const b = [{ slug: "cos" }, { slug: "marketing" }, { slug: "sales" }];
  it("files an agent right under its department, the rest at the end", () => {
    const out = orderAgents(b, [
      { slug: "x1", group: "sales" },
      { slug: "x2" },
      { slug: "x3", group: "marketing" },
      { slug: "x4", group: "gone" },
    ]);
    expect(out.map((d) => d.slug)).toEqual(["cos", "marketing", "x3", "sales", "x1", "x2", "x4"]);
  });
});
