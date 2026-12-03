// Business logic (chat-core.ts, tools.ts, content-generation edge functions)
// imports generate/embed/generateImage from here, never from a
// vendor-specific file. Which vendor generate() actually calls is picked at
// runtime from the "ai_chat_model" integration_settings row (set from
// Settings > Integrations > TIGA AI Agent Model) -- this is what lets the
// owner switch models for the whole assistant without a redeploy.
// embed()/generateImage() stay pinned to Gemini regardless of that setting:
// knowledge_chunks.embedding is a fixed-dimension pgvector column tied to
// Gemini's embedding model, and image generation is a separate Gemini-only
// capability (Image Studio), not part of what "chat model" means here.
//
// Cost tiers (see model-tiers.ts): generate() takes a `tier` argument so
// high-volume customer chat can run on a cheap model while agent strategy
// and content generation use their own configured models. Each tier falls
// back to the legacy ai_chat_model master, then to Gemini.

import { geminiProvider, generateOnModel as generateOnGeminiModel } from "./gemini.ts";
import type { AIProvider, ChatMessage, GeneratedImage, GenerateResult, ToolDefinition } from "./ai-types.ts";
import { generateOpenAICompatible, ModelUnavailableError } from "./openai-compatible.ts";
import { OPENROUTER_BASE_URL, requireOpenRouterKey } from "./openrouter.ts";
import { createAdminClient } from "./supabase-admin.ts";
import { MASTER_MODEL_SETTING_KEY, MODEL_TIER_SETTING_KEYS, resolveTierModelId, type ModelTier } from "./model-tiers.ts";

export type { AIProvider, ChatMessage, ChatRole, GeneratedImage, GenerateResult, ToolCall, ToolDefinition } from "./ai-types.ts";
export type { ModelTier } from "./model-tiers.ts";

// An id, once it has been stored in integration_settings (ai_chat_model and the
// per-tier keys), must never be removed or renamed: an id this file does not
// know falls back to Gemini silently. New models are added, old ones stay.
// bos/lib/chat-models.ts mirrors this list for the browser, and
// bos/lib/chat-models.test.ts fails when the two drift apart.
export type ChatModelId =
  // Google, called straight on Google's API with the owner's own key
  | "gemini" | "gemini-flash" | "gemini-pro"
  // Anthropic
  | "claude-fable" | "claude-opus" | "claude-sonnet" | "claude-haiku" | "claude"
  // OpenAI
  | "gpt6" | "gpt"
  // Meta
  | "muse" | "muse-open"
  // China
  | "deepseek-pro" | "deepseek-flash-latest" | "deepseek"
  | "glm-latest" | "glm53" | "glm52" | "glm"
  | "minimax-m31-flash" | "minimax-m3"
  | "kimi-k3" | "kimi"
  | "qwen38" | "qwen"
  | "mimo"
  // xAI
  | "grok43" | "grok"
  // Free routes
  | "minimax-m3-free" | "nemotron-ultra-free" | "auto-free" | "deepseek-v3-free";

export interface ChatModelDef {
  id: ChatModelId;
  label: string;
  envKey: string;
}

// Every model but the Gemini ones is reached through OpenRouter (one key, one
// prepaid balance) -- see openrouter.ts for why. Newest first inside a vendor.
export const CHAT_MODELS: ChatModelDef[] = [
  { id: "gemini", label: "Gemini 2.0 Flash", envKey: "GEMINI_API_KEY" },
  { id: "gemini-flash", label: "Gemini 3.8 Flash", envKey: "GEMINI_API_KEY" },
  { id: "gemini-pro", label: "Gemini 3.1 Pro (Preview)", envKey: "GEMINI_API_KEY" },
  { id: "claude-fable", label: "Claude Fable 5.2", envKey: "OPENROUTER_API_KEY" },
  { id: "claude-opus", label: "Claude Opus 5.5", envKey: "OPENROUTER_API_KEY" },
  { id: "claude-sonnet", label: "Claude Sonnet 5.5", envKey: "OPENROUTER_API_KEY" },
  { id: "claude-haiku", label: "Claude Haiku 5.5", envKey: "OPENROUTER_API_KEY" },
  { id: "claude", label: "Claude Sonnet 5", envKey: "OPENROUTER_API_KEY" },
  { id: "gpt6", label: "GPT-6 Astra", envKey: "OPENROUTER_API_KEY" },
  { id: "gpt", label: "ChatGPT 5.1", envKey: "OPENROUTER_API_KEY" },
  { id: "muse", label: "Meta Muse Spark 1.3", envKey: "OPENROUTER_API_KEY" },
  { id: "muse-open", label: "Meta Muse Spark Open", envKey: "OPENROUTER_API_KEY" },
  { id: "deepseek-pro", label: "DeepSeek V4 Pro", envKey: "OPENROUTER_API_KEY" },
  { id: "deepseek-flash-latest", label: "DeepSeek Flash (ล่าสุดอัตโนมัติ)", envKey: "OPENROUTER_API_KEY" },
  { id: "deepseek", label: "DeepSeek V4 Flash", envKey: "OPENROUTER_API_KEY" },
  { id: "glm-latest", label: "GLM ล่าสุด (อัตโนมัติ)", envKey: "OPENROUTER_API_KEY" },
  { id: "glm53", label: "GLM 5.3", envKey: "OPENROUTER_API_KEY" },
  { id: "glm52", label: "GLM 5.2", envKey: "OPENROUTER_API_KEY" },
  { id: "glm", label: "GLM 5.1", envKey: "OPENROUTER_API_KEY" },
  { id: "minimax-m31-flash", label: "MiniMax M3.1 Flash", envKey: "OPENROUTER_API_KEY" },
  { id: "minimax-m3", label: "MiniMax M3", envKey: "OPENROUTER_API_KEY" },
  { id: "kimi-k3", label: "Kimi K3", envKey: "OPENROUTER_API_KEY" },
  { id: "kimi", label: "Kimi K2", envKey: "OPENROUTER_API_KEY" },
  { id: "qwen38", label: "Qwen3.8 Max", envKey: "OPENROUTER_API_KEY" },
  { id: "qwen", label: "Qwen3 Max", envKey: "OPENROUTER_API_KEY" },
  { id: "mimo", label: "MiMo 7B RL (Xiaomi)", envKey: "OPENROUTER_API_KEY" },
  { id: "grok43", label: "Grok 4.3", envKey: "OPENROUTER_API_KEY" },
  { id: "grok", label: "Grok", envKey: "OPENROUTER_API_KEY" },
  { id: "minimax-m3-free", label: "MiniMax M3 (ฟรี)", envKey: "OPENROUTER_API_KEY" },
  { id: "nemotron-ultra-free", label: "NVIDIA Nemotron 3 Ultra (ฟรี)", envKey: "OPENROUTER_API_KEY" },
  { id: "auto-free", label: "OpenRouter Free Router (ฟรี)", envKey: "OPENROUTER_API_KEY" },
  { id: "deepseek-v3-free", label: "DeepSeek V3 (ฟรี)", envKey: "OPENROUTER_API_KEY" },
];

// The Gemini models that are called on Google's own API with GEMINI_API_KEY,
// by model code, instead of the AI_MODEL secret the plain "gemini" id follows.
// The code is env-overridable (GEMINI_FLASH_MODEL / GEMINI_PRO_MODEL) so a
// renamed or retired model is fixed with a secret, not a redeploy. Defaults are
// the codes Google lists today (gemini-3.8-flash is GA; gemini-3.1-pro-preview
// is the newest Pro that was callable when this was written).
const GEMINI_DIRECT_MODELS = {
  "gemini-flash": { envVar: "GEMINI_FLASH_MODEL", model: "gemini-3.8-flash" },
  "gemini-pro": { envVar: "GEMINI_PRO_MODEL", model: "gemini-3.1-pro-preview" },
} as const;

type GeminiDirectModelId = keyof typeof GEMINI_DIRECT_MODELS;

function isGeminiDirect(id: ChatModelId): id is GeminiDirectModelId {
  // hasOwnProperty, not `in`: the id can come from a request body, and "in"
  // would also say yes to "constructor" / "toString".
  return Object.prototype.hasOwnProperty.call(GEMINI_DIRECT_MODELS, id);
}

// An empty secret (set by mistake) must not turn into an empty model name.
function envOr(envVar: string, fallback: string): string {
  return Deno.env.get(envVar) || fallback;
}

function geminiDirectModelCode(id: GeminiDirectModelId): string {
  const { envVar, model } = GEMINI_DIRECT_MODELS[id];
  return envOr(envVar, model);
}

// OpenRouter model slugs, one env var per model so the owner can repoint a
// slug (e.g. when a provider ships a new flagship) via Supabase secrets
// without a redeploy -- same escape hatch these vars already offered when
// they held each vendor's native model name.
//
// The 2026-12-03 additions below use slugs taken from OpenRouter model-page
// addresses seen in web-search results; the machine that wrote them cannot reach
// openrouter.ai, so NONE of them was test-called. A wrong slug is not silent:
// OpenRouter answers 404 and the user sees the "model unavailable, switch model"
// message (ModelUnavailableError); the fix is the env var, not a redeploy. The
// two "~...-latest" entries are OpenRouter's own aliases, which always point at
// the newest model of a family -- they follow new releases without any change.
const OPENROUTER_MODEL_SLUGS: Record<Exclude<ChatModelId, "gemini" | GeminiDirectModelId>, { envVar: string; slug: string }> = {
  "claude-fable": { envVar: "ANTHROPIC_FABLE_CHAT_MODEL", slug: "anthropic/claude-fable-5.2" },
  "claude-opus": { envVar: "ANTHROPIC_OPUS_CHAT_MODEL", slug: "anthropic/claude-opus-5.5" },
  "claude-sonnet": { envVar: "ANTHROPIC_SONNET_CHAT_MODEL", slug: "anthropic/claude-sonnet-5.5" },
  "claude-haiku": { envVar: "ANTHROPIC_HAIKU_CHAT_MODEL", slug: "anthropic/claude-haiku-5.5" },
  gpt6: { envVar: "OPENAI_GPT6_CHAT_MODEL", slug: "openai/gpt-6-astra" },
  muse: { envVar: "META_MUSE_CHAT_MODEL", slug: "meta/muse-spark-1.3" },
  "muse-open": { envVar: "META_MUSE_OPEN_CHAT_MODEL", slug: "meta/muse-spark-open" },
  "deepseek-pro": { envVar: "DEEPSEEK_PRO_CHAT_MODEL", slug: "deepseek/deepseek-v4-pro" },
  "deepseek-flash-latest": { envVar: "DEEPSEEK_FLASH_LATEST_CHAT_MODEL", slug: "~deepseek/deepseek-v4-flash-latest" },
  "glm-latest": { envVar: "ZHIPU_CHAT_MODEL_LATEST", slug: "~z-ai/glm-latest" },
  glm53: { envVar: "ZHIPU_CHAT_MODEL_53", slug: "z-ai/glm-5.3" },
  "minimax-m31-flash": { envVar: "MINIMAX_FLASH_CHAT_MODEL", slug: "minimax/minimax-m3.1-flash" },
  "minimax-m3": { envVar: "MINIMAX_CHAT_MODEL", slug: "minimax/minimax-m3" },
  "kimi-k3": { envVar: "MOONSHOT_K3_CHAT_MODEL", slug: "moonshotai/kimi-k3" },
  qwen38: { envVar: "DASHSCOPE_QWEN38_CHAT_MODEL", slug: "qwen/qwen3.8-max" },
  grok43: { envVar: "XAI_GROK43_CHAT_MODEL", slug: "x-ai/grok-4.3" },
  /* Free routes. They cost nothing but OpenRouter rate-limits them, they can be
     withdrawn without notice (landing-chat's FREE_LADDER says the same), and the
     provider may keep the prompts -- so the picker marks them and Settings warns
     against customer data. Each has an env override for the day a route moves. */
  "minimax-m3-free": { envVar: "MINIMAX_FREE_CHAT_MODEL", slug: "minimax/minimax-m3:free" },
  "nemotron-ultra-free": { envVar: "NEMOTRON_ULTRA_FREE_MODEL", slug: "nvidia/nemotron-3-ultra-550b-a55b:free" },
  "auto-free": { envVar: "OPENROUTER_FREE_MODEL", slug: "openrouter/free" },
  claude: { envVar: "ANTHROPIC_CHAT_MODEL", slug: "anthropic/claude-sonnet-5" },
  gpt: { envVar: "OPENAI_CHAT_MODEL", slug: "openai/gpt-5.1" },
  qwen: { envVar: "DASHSCOPE_CHAT_MODEL", slug: "qwen/qwen3-max" },
  kimi: { envVar: "MOONSHOT_CHAT_MODEL", slug: "moonshotai/kimi-k2" },
  glm: { envVar: "ZHIPU_CHAT_MODEL", slug: "z-ai/glm-5.1" },
  glm52: { envVar: "ZHIPU_CHAT_MODEL_52", slug: "z-ai/glm-5.2" },
  grok: { envVar: "XAI_CHAT_MODEL", slug: "x-ai/grok-4" },
  deepseek: { envVar: "DEEPSEEK_CHAT_MODEL", slug: "deepseek/deepseek-v4-flash" },
  /* The :free suffix is what makes this cost nothing — the same model without
     it is a normal paid route. OpenRouter rate-limits free routes rather than
     billing them, so this is the model to pick when the answer matters less
     than the bill. DEEPSEEK_V3_FREE_MODEL can repoint it without a redeploy
     if the free route is ever withdrawn. */
  "deepseek-v3-free": { envVar: "DEEPSEEK_V3_FREE_MODEL", slug: "deepseek/deepseek-chat-v3-0324:free" },
  mimo: { envVar: "MIMO_CHAT_MODEL", slug: "xiaomi/mimo-7b-rl" },
};

const DEFAULT_CHAT_MODEL: ChatModelId = "gemini";
const MODEL_CACHE_TTL_MS = 60_000;

interface ModelCacheEntry {
  value: ChatModelId | null;
  expiresAt: number;
}

let cachedMaster: ModelCacheEntry | null = null;
const cachedTiers: Partial<Record<ModelTier, ModelCacheEntry>> = {};

async function readModelSetting(key: string): Promise<string | null> {
  const admin = createAdminClient();
  const { data } = await admin.from("integration_settings").select("value").eq("key", key).maybeSingle();
  return typeof data?.value === "string" ? data.value : null;
}

function isValidModelId(raw: string | null | undefined): raw is ChatModelId {
  return Boolean(raw && CHAT_MODELS.some((m) => m.id === raw));
}

async function getActiveChatModel(): Promise<ChatModelId> {
  if (cachedMaster && cachedMaster.expiresAt > Date.now() && cachedMaster.value) return cachedMaster.value;
  const raw = await readModelSetting(MASTER_MODEL_SETTING_KEY);
  const value = isValidModelId(raw) ? raw : DEFAULT_CHAT_MODEL;
  cachedMaster = { value, expiresAt: Date.now() + MODEL_CACHE_TTL_MS };
  return value;
}

// Per-tier model with a fallback chain: ai_model_<tier> -> ai_chat_model
// (master) -> gemini. Results are cached 60s like the master lookup so a
// busy chat doesn't hammer integration_settings on every message.
async function getTierModel(tier: ModelTier): Promise<ChatModelId> {
  const cached = cachedTiers[tier];
  if (cached && cached.expiresAt > Date.now()) return cached.value as ChatModelId;
  const [tierValue, masterValue] = await Promise.all([
    readModelSetting(MODEL_TIER_SETTING_KEYS[tier]),
    readModelSetting(MASTER_MODEL_SETTING_KEY),
  ]);
  const resolved = resolveTierModelId(tier, { tierValue, masterValue }, CHAT_MODELS.map((m) => m.id), DEFAULT_CHAT_MODEL);
  cachedTiers[tier] = { value: resolved as ChatModelId, expiresAt: Date.now() + MODEL_CACHE_TTL_MS };
  return resolved as ChatModelId;
}

// Human-readable model name recorded in ai_usage_log.model so the cost
// dashboard can break spend down by actual model, not just "unknown".
export function modelLabel(modelId: ChatModelId): string {
  if (modelId === "gemini") return "gemini";
  // Same "google/<code>" spelling OpenRouter uses, so the cost table (ai-cost.ts)
  // has one entry per Gemini model whichever way it was called.
  if (isGeminiDirect(modelId)) return `google/${geminiDirectModelCode(modelId)}`;
  return OPENROUTER_MODEL_SLUGS[modelId].slug;
}

export async function generateWithModel(
  modelId: ChatModelId,
  messages: ChatMessage[],
  tools?: ToolDefinition[],
  temperature?: number,
  maxOutputTokens?: number
): Promise<GenerateResult> {
  // modelId can come straight from a request body (video script, marketing
  // skills): say "unavailable" instead of crashing on a missing slug entry.
  if (!isValidModelId(modelId)) throw new ModelUnavailableError(String(modelId));
  let result: GenerateResult;
  if (modelId === "gemini") {
    result = await geminiProvider.generate(messages, tools, temperature, maxOutputTokens);
  } else if (isGeminiDirect(modelId)) {
    result = await generateOnGeminiModel(geminiDirectModelCode(modelId), messages, tools, temperature, maxOutputTokens);
  } else {
    const apiKey = requireOpenRouterKey();
    const { envVar, slug } = OPENROUTER_MODEL_SLUGS[modelId];
    const model = envOr(envVar, slug);
    result = await generateOpenAICompatible({ baseUrl: OPENROUTER_BASE_URL, apiKey, model }, messages, tools, maxOutputTokens, temperature);
  }
  // Stamp which model actually produced this result so every logAiUsage
  // caller gets a real per-model cost line without changing their call.
  if (result.usage) result.usage.model = modelLabel(modelId);
  return result;
}

export async function generate(
  messages: ChatMessage[],
  tools?: ToolDefinition[],
  temperature?: number,
  maxOutputTokens?: number,
  tier: ModelTier = "chat"
): Promise<GenerateResult> {
  const modelId = tier === "chat" ? await getActiveChatModel() : await getTierModel(tier);
  return generateWithModel(modelId, messages, tools, temperature, maxOutputTokens);
}

export function embed(text: string): Promise<number[]> {
  return geminiProvider.embed(text);
}

export function generateImage(prompt: string, referenceImage?: { mimeType: string; base64: string }): Promise<GeneratedImage> {
  return geminiProvider.generateImage(prompt, referenceImage);
}
