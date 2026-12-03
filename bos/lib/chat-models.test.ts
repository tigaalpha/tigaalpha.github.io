import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  CHAT_MODEL_GROUPS,
  CHAT_MODELS,
  DEFAULT_CHAT_MODEL_ID,
  chatModelLabel,
  groupedChatModels,
  isFreeChatModel,
} from "./chat-models";
import { MODEL_COSTS } from "./ai-cost";

// The browser list (lib/chat-models.ts) and the edge list
// (supabase/functions/_shared/ai-provider.ts) are two hand-kept copies of one
// roster: Deno can't import the first and the browser can't import the second.
// ai-provider.ts pulls in Deno-only modules, so it is read here as TEXT and its
// tables are parsed out, which also pins the shape of those tables.
const edge = readFileSync(new URL("../supabase/functions/_shared/ai-provider.ts", import.meta.url), "utf8");

function block(startMarker: string, endMarker: string): string {
  const start = edge.indexOf(startMarker);
  expect(start, `${startMarker} not found in ai-provider.ts`).toBeGreaterThan(-1);
  const end = edge.indexOf(endMarker, start);
  expect(end, `end of ${startMarker} not found`).toBeGreaterThan(start);
  return edge.slice(start, end);
}

const unionText = block("export type ChatModelId =", ";\n");
const edgeUnion = [...unionText.replace(/\/\/.*$/gm, "").matchAll(/"([^"]+)"/g)].map((m) => m[1] as string);

const edgeModels = [
  ...block("export const CHAT_MODELS: ChatModelDef[] = [", "\n];").matchAll(
    /\{ id: "([^"]+)", label: "([^"]+)", envKey: "([^"]+)" \}/g
  ),
].map((m) => ({ id: m[1] as string, label: m[2] as string, envKey: m[3] as string }));

const slugText = block("const OPENROUTER_MODEL_SLUGS:", "\n};").replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
const edgeSlugs = new Map(
  [...slugText.matchAll(/(?:"([^"]+)"|\b([A-Za-z0-9_]+)\b):\s*\{\s*envVar:\s*"([^"]+)",\s*slug:\s*"([^"]+)"\s*\}/g)].map((m) => [
    (m[1] ?? m[2]) as string,
    { envVar: m[3] as string, slug: m[4] as string },
  ])
);

const strategy = readFileSync(new URL("../supabase/functions/_shared/strategy-models.ts", import.meta.url), "utf8");
const strategySlugs = new Map(
  [
    ...strategy
      .slice(strategy.indexOf("const OPENROUTER_MODEL_SLUGS:"), strategy.indexOf("\n};", strategy.indexOf("const OPENROUTER_MODEL_SLUGS:")))
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/\/\/.*$/gm, "")
      .matchAll(/(?:"([^"]+)"|\b([A-Za-z0-9_]+)\b):\s*\{\s*envVar:\s*"([^"]+)",\s*slug:\s*"([^"]+)"\s*\}/g),
  ].map((m) => [(m[1] ?? m[2]) as string, { envVar: m[3] as string, slug: m[4] as string }])
);

const edgeGemini = new Map(
  [...block("const GEMINI_DIRECT_MODELS = {", "} as const;").matchAll(/"([^"]+)":\s*\{\s*envVar:\s*"([^"]+)",\s*model:\s*"([^"]+)"/g)].map(
    (m) => [m[1] as string, { envVar: m[2] as string, model: m[3] as string }]
  )
);

// Every id that was ever selectable before the 2026-12-03 additions. Stored
// settings (ai_chat_model, ai_model_chat/agent/content) may point at any of them.
const SHIPPED_BEFORE = ["gemini", "claude", "gpt", "qwen", "kimi", "glm", "glm52", "grok", "deepseek", "deepseek-v3-free", "mimo"];

describe("the edge and browser model lists", () => {
  it("parsed something (guards the text parsing above)", () => {
    expect(edgeModels.length).toBeGreaterThan(20);
    expect(edgeSlugs.size).toBeGreaterThan(15);
    expect(edgeGemini.size).toBeGreaterThan(0);
  });

  it("list the same ids in the same order, with the same labels and the same key", () => {
    expect(CHAT_MODELS.map((m) => m.id)).toEqual(edgeModels.map((m) => m.id));
    for (const e of edgeModels) {
      const b = CHAT_MODELS.find((m) => m.id === e.id);
      expect(b?.label, `label of ${e.id}`).toBe(e.label);
      expect(b?.secretName, `secret of ${e.id}`).toBe(e.envKey);
    }
  });

  it("have no duplicate ids or labels", () => {
    expect(new Set(CHAT_MODELS.map((m) => m.id)).size).toBe(CHAT_MODELS.length);
    expect(new Set(CHAT_MODELS.map((m) => m.label)).size).toBe(CHAT_MODELS.length);
  });

  it("keep every id that was already selectable (stored settings point at them)", () => {
    for (const id of SHIPPED_BEFORE) {
      expect(CHAT_MODELS.some((m) => m.id === id), `${id} was removed`).toBe(true);
      expect(edgeModels.some((m) => m.id === id), `${id} was removed from the edge list`).toBe(true);
    }
  });

  it("match the ChatModelId union", () => {
    expect([...edgeUnion].sort()).toEqual(edgeModels.map((m) => m.id).sort());
  });

  it("have a valid default", () => {
    expect(CHAT_MODELS.some((m) => m.id === DEFAULT_CHAT_MODEL_ID)).toBe(true);
    expect(chatModelLabel("not-a-model")).toBe("not-a-model");
  });
});

describe("how each model is reached", () => {
  it("every model is either a Gemini code or an OpenRouter slug, never both, never neither", () => {
    for (const m of edgeModels) {
      if (m.id === "gemini") {
        expect(edgeSlugs.has(m.id) || edgeGemini.has(m.id), "the plain gemini id follows AI_MODEL").toBe(false);
        continue;
      }
      expect(edgeSlugs.has(m.id) !== edgeGemini.has(m.id), `${m.id} needs exactly one route`).toBe(true);
    }
  });

  it("the Gemini ids use the Google key, everything else the OpenRouter key", () => {
    for (const m of CHAT_MODELS) {
      const google = m.id === "gemini" || edgeGemini.has(m.id);
      expect(m.statusKey, m.id).toBe(google ? "gemini" : "openrouter");
      expect(m.secretName, m.id).toBe(google ? "GEMINI_API_KEY" : "OPENROUTER_API_KEY");
    }
  });

  it("every slug looks like an OpenRouter slug (vendor/model, optional ~ alias prefix or :variant)", () => {
    for (const [id, { slug }] of edgeSlugs) {
      expect(slug, id).toMatch(/^~?[a-z0-9][a-z0-9-]*\/[a-z0-9][a-z0-9.-]*(:[a-z]+)?$/);
    }
    for (const [id, { model }] of edgeGemini) {
      expect(model, id).toMatch(/^gemini-[0-9a-z.-]+$/);
    }
  });

  it("env var overrides are unique, so one secret never repoints two models", () => {
    const vars = [...edgeSlugs.values()].map((v) => v.envVar).concat([...edgeGemini.values()].map((v) => v.envVar));
    expect(new Set(vars).size).toBe(vars.length);
  });

  it("no two models share a slug", () => {
    const slugs = [...edgeSlugs.values()].map((v) => v.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });
});

describe("free models", () => {
  const freeSlug = (slug: string) => slug.endsWith(":free") || slug === "openrouter/free";

  it("a model is in the free group exactly when its route is free", () => {
    for (const [id, { slug }] of edgeSlugs) {
      expect(isFreeChatModel(id), `${id} (${slug})`).toBe(freeSlug(slug));
    }
  });

  it("every free model says so in its name", () => {
    for (const m of CHAT_MODELS.filter((x) => isFreeChatModel(x.id))) {
      expect(m.label, m.id).toContain("(ฟรี)");
    }
    expect(CHAT_MODELS.filter((m) => isFreeChatModel(m.id)).length).toBeGreaterThanOrEqual(3);
  });

  it("the free group covers more than one vendor (Google, NVIDIA, Baidu) and the router", () => {
    const free = CHAT_MODELS.filter((m) => isFreeChatModel(m.id)).map((m) => edgeSlugs.get(m.id)?.slug ?? "");
    for (const prefix of ["google/", "nvidia/", "baidu/", "openrouter/"]) {
      expect(free.some((slug) => slug.startsWith(prefix)), prefix).toBe(true);
    }
  });

  it("the cost table prices every free route at zero", () => {
    for (const [id, { slug }] of edgeSlugs) {
      if (freeSlug(slug)) expect(MODEL_COSTS[slug], `${id} (${slug})`).toMatchObject({ inputPer1M: 0, outputPer1M: 0 });
    }
  });
});

// Slugs that OpenRouter's live catalogue (bos/scripts/check-model-slugs.mjs, run on
// GitHub's runners on 2026-12-03) no longer listed: calling one answers 404. The
// ids that used to point at them were repointed to a successor, so none of these
// may come back as a default, in the chat list or in the Strategy Room. The one
// exception is the retired free DeepSeek route, whose id is kept on purpose and
// labelled as retired.
const RETIRED_SLUGS = [
  "qwen/qwen3-max",
  "moonshotai/kimi-k2",
  "x-ai/grok-4",
  "xiaomi/mimo-7b-rl",
  "minimax/minimax-m3:free",
  "nvidia/nemotron-3-super-120b-a12b:free",
  "nex-agi/nex-n2.5-pro:free",
];

describe("retired routes", () => {
  it("no live default points at a slug OpenRouter has withdrawn", () => {
    for (const [id, { slug }] of [...edgeSlugs, ...strategySlugs]) {
      expect(RETIRED_SLUGS, `${id} -> ${slug}`).not.toContain(slug);
    }
  });

  it("the retired free DeepSeek id is kept, but says it is retired", () => {
    expect(edgeSlugs.get("deepseek-v3-free")?.slug).toBe("deepseek/deepseek-chat-v3-0324:free");
    expect(chatModelLabel("deepseek-v3-free")).toContain("เลิกให้บริการแล้ว");
    expect(edgeModels.find((m) => m.id === "deepseek-v3-free")?.label).toContain("เลิกให้บริการแล้ว");
  });

  it("the old ids that were repointed still exist and now say what they are", () => {
    for (const [id, label] of [
      ["qwen", "Qwen4 Max"],
      ["kimi", "Kimi K2.6"],
      ["grok", "Grok 4.7"],
      ["mimo", "MiMo v2.6 Flash (Xiaomi)"],
    ] as const) {
      expect(chatModelLabel(id), id).toBe(label);
      expect(edgeSlugs.has(id), id).toBe(true);
    }
  });
});

describe("the grouped picker", () => {
  it("shows every model exactly once", () => {
    const grouped = groupedChatModels().flatMap((g) => g.models.map((m) => m.id));
    expect([...grouped].sort()).toEqual(CHAT_MODELS.map((m) => m.id).sort());
  });

  it("uses only declared groups, in declared order, with no empty group", () => {
    const declared = CHAT_MODEL_GROUPS.map((g) => g.vendor);
    expect(new Set(declared).size).toBe(declared.length);
    for (const m of CHAT_MODELS) expect(declared, m.id).toContain(m.vendor);
    const shown = groupedChatModels().map((g) => g.group.vendor);
    expect(shown).toEqual(declared.filter((v) => CHAT_MODELS.some((m) => m.vendor === v)));
    expect(shown).toEqual(declared);
  });

  it("covers the vendors the owner asked for", () => {
    const ids = CHAT_MODELS.map((m) => m.id);
    for (const wanted of [
      "claude-opus", "claude-fable", "gemini-flash", "gemini-pro", "gemini4-carbon", "gemini4-hydrogen", "muse", "deepseek-pro",
      "glm54", "minimax-m3", "gpt6", "kimi-k31-pro", "qwen", "grok",
    ]) {
      expect(ids, wanted).toContain(wanted);
    }
  });
});

describe("cost estimates", () => {
  // modelLabel() in ai-provider.ts is what lands in ai_usage_log.model, and the
  // cost dashboard looks that string up. A model without an entry would be
  // reported as "Unknown model" at a made-up price.
  it("has an entry for the name every model is logged under", () => {
    for (const m of edgeModels) {
      let key: string;
      if (m.id === "gemini") key = "gemini";
      else if (edgeGemini.has(m.id)) key = `google/${edgeGemini.get(m.id)?.model}`;
      else key = edgeSlugs.get(m.id)?.slug ?? "";
      expect(key, m.id).not.toBe("");
      // Models that existed before the additions are allowed to be missing (GLM 5.1/5.2, MiMo ...):
      // that gap is older than this change and is not what this test pins.
      if (SHIPPED_BEFORE.includes(m.id)) continue;
      expect(MODEL_COSTS[key], `${m.id} -> ${key}`).toBeDefined();
    }
  });
});
