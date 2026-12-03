// Mirrors CHAT_MODELS in supabase/functions/_shared/ai-provider.ts — Deno
// can't read this frontend file, so the list is duplicated, and
// lib/chat-models.test.ts fails when the two drift apart (ids, labels, the key
// each one needs). This is the model TIGA AI AGENT (and the rest of the
// assistant's chat/tool-calling — customer chat) actually calls, not the
// Strategy Room's side-by-side compare. Used by the Settings > Integrations
// card, the AI Automation Chat and the Floating Assistant's model switchers.
//
// Every model but the Gemini ones is reached through one OpenRouter connection
// (see supabase/functions/_shared/openrouter.ts) — statusKey/secretName/
// signupUrl are the same for all of them so the owner tops up once instead of
// hunting down a separate paid account per model vendor. The Gemini ones use
// the owner's own Google key.
//
// An id that has ever been saved as the chosen model must stay in this list:
// removing one would leave a stored setting pointing at nothing. New models are
// added; old ones are kept (newest or strongest first inside a vendor). When a
// vendor retires the model behind an old id, the id is repointed to its successor
// in ai-provider.ts and relabelled here, never deleted.

export type ChatModelVendor =
  | "google"
  | "anthropic"
  | "openai"
  | "meta"
  | "deepseek"
  | "zhipu"
  | "minimax"
  | "moonshot"
  | "alibaba"
  | "xiaomi"
  | "xai"
  | "free";

export interface ChatModelOption {
  id: string;
  label: string;
  /** Which group of the picker the model sits in (see CHAT_MODEL_GROUPS). */
  vendor: ChatModelVendor;
  statusKey: "gemini" | "openrouter";
  secretName: string;
  signupUrl: string;
}

export interface ChatModelGroup {
  vendor: ChatModelVendor;
  label: string;
}

// Order of the groups in every picker. "free" is last and says what the owner
// needs to know before choosing one: OpenRouter rate-limits free routes, and the
// provider behind a free route may keep the messages it is sent.
export const CHAT_MODEL_GROUPS: ChatModelGroup[] = [
  { vendor: "google", label: "Google · Gemini" },
  { vendor: "anthropic", label: "Anthropic · Claude" },
  { vendor: "openai", label: "OpenAI · GPT" },
  { vendor: "meta", label: "Meta · Muse" },
  { vendor: "deepseek", label: "DeepSeek (จีน)" },
  { vendor: "zhipu", label: "Zhipu · GLM (จีน)" },
  { vendor: "minimax", label: "MiniMax (จีน)" },
  { vendor: "moonshot", label: "Moonshot · Kimi (จีน)" },
  { vendor: "alibaba", label: "Alibaba · Qwen (จีน)" },
  { vendor: "xiaomi", label: "Xiaomi · MiMo (จีน)" },
  { vendor: "xai", label: "xAI · Grok" },
  { vendor: "free", label: "ฟรี · จำกัดอัตรา / ผู้ให้บริการอาจเก็บข้อความ" },
];

const GOOGLE_KEY = { secretName: "GEMINI_API_KEY", signupUrl: "https://aistudio.google.com/apikey" } as const;
const OPENROUTER_KEY = { secretName: "OPENROUTER_API_KEY", signupUrl: "https://openrouter.ai/keys" } as const;

const viaGoogle = (id: string, label: string): ChatModelOption => ({ id, label, vendor: "google", statusKey: "gemini", ...GOOGLE_KEY });
const viaOpenRouter = (id: string, label: string, vendor: ChatModelVendor): ChatModelOption => ({
  id,
  label,
  vendor,
  statusKey: "openrouter",
  ...OPENROUTER_KEY,
});

export const CHAT_MODELS: ChatModelOption[] = [
  viaOpenRouter("gemini4-carbon", "Gemini 4 Carbon", "google"),
  viaOpenRouter("gemini4-neon", "Gemini 4 Neon", "google"),
  viaOpenRouter("gemini4-hydrogen", "Gemini 4 Hydrogen", "google"),
  viaGoogle("gemini-flash", "Gemini 3.8 Flash"),
  viaGoogle("gemini-pro", "Gemini 3.1 Pro (Preview)"),
  viaGoogle("gemini", "Gemini 2.0 Flash"),
  viaOpenRouter("claude-fable", "Claude Fable 5.2", "anthropic"),
  viaOpenRouter("claude-opus", "Claude Opus 5.5", "anthropic"),
  viaOpenRouter("claude-sonnet", "Claude Sonnet 5.5", "anthropic"),
  viaOpenRouter("claude-haiku", "Claude Haiku 5.5", "anthropic"),
  viaOpenRouter("claude", "Claude Sonnet 5", "anthropic"),
  viaOpenRouter("gpt6", "GPT-6.2 Astra", "openai"),
  viaOpenRouter("gpt6-sol", "GPT-6.2 Sol", "openai"),
  viaOpenRouter("gpt", "ChatGPT 5.1", "openai"),
  viaOpenRouter("muse-wonder", "Meta Muse Wonder", "meta"),
  viaOpenRouter("muse", "Meta Muse Spark 1.3", "meta"),
  viaOpenRouter("muse-open", "Meta Muse Spark Open", "meta"),
  viaOpenRouter("muse-ember", "Meta Muse Ember", "meta"),
  viaOpenRouter("deepseek-pro", "DeepSeek V4 Pro", "deepseek"),
  viaOpenRouter("deepseek-flash-latest", "DeepSeek Flash (ล่าสุดอัตโนมัติ)", "deepseek"),
  viaOpenRouter("deepseek", "DeepSeek V4 Flash", "deepseek"),
  viaOpenRouter("glm-latest", "GLM ล่าสุด (อัตโนมัติ)", "zhipu"),
  viaOpenRouter("glm54", "GLM 5.4", "zhipu"),
  viaOpenRouter("glm53", "GLM 5.3", "zhipu"),
  viaOpenRouter("glm53-flash", "GLM 5.3 Flash", "zhipu"),
  viaOpenRouter("glm52", "GLM 5.2", "zhipu"),
  viaOpenRouter("glm", "GLM 5.1", "zhipu"),
  viaOpenRouter("minimax-m31-flash", "MiniMax M3.1 Flash", "minimax"),
  viaOpenRouter("minimax-m3", "MiniMax M3", "minimax"),
  viaOpenRouter("kimi-k31-pro", "Kimi K3.1 Pro", "moonshot"),
  viaOpenRouter("kimi-k3", "Kimi K3", "moonshot"),
  viaOpenRouter("kimi", "Kimi K2.6", "moonshot"),
  viaOpenRouter("qwen", "Qwen4 Max", "alibaba"),
  viaOpenRouter("qwen38", "Qwen3.8 Max", "alibaba"),
  viaOpenRouter("qwen-flash", "Qwen3.8 Flash", "alibaba"),
  viaOpenRouter("mimo", "MiMo v2.6 Flash (Xiaomi)", "xiaomi"),
  viaOpenRouter("grok", "Grok 4.7", "xai"),
  viaOpenRouter("grok43", "Grok 4.3", "xai"),
  viaOpenRouter("gemma-31-free", "Google Gemma 4 31B (ฟรี)", "free"),
  viaOpenRouter("gemma-26-free", "Google Gemma 4 26B (ฟรี)", "free"),
  viaOpenRouter("nemotron-ultra-free", "NVIDIA Nemotron 3 Ultra (ฟรี)", "free"),
  viaOpenRouter("nemotron-vl-free", "NVIDIA Nemotron 3.5 Super VL (ฟรี)", "free"),
  viaOpenRouter("nemotron-lightning-free", "NVIDIA Nemotron 3.5 Lightning (ฟรี)", "free"),
  viaOpenRouter("ernie-flash-free", "Baidu ERNIE 5.5 Flash Preview (ฟรี)", "free"),
  viaOpenRouter("auto-free", "OpenRouter Free Router (ฟรี)", "free"),
  viaOpenRouter("deepseek-v3-free", "DeepSeek V3 (ฟรี) — เลิกให้บริการแล้ว", "free"),
];

export const DEFAULT_CHAT_MODEL_ID = "gemini";

export function chatModelLabel(id: string): string {
  return CHAT_MODELS.find((m) => m.id === id)?.label ?? id;
}

/** A free route: no bill, but rate-limited, and the provider may keep the messages. */
export function isFreeChatModel(id: string): boolean {
  return CHAT_MODELS.find((m) => m.id === id)?.vendor === "free";
}

/** CHAT_MODELS split into the groups a picker shows, in CHAT_MODEL_GROUPS order (empty groups left out). */
export function groupedChatModels(): { group: ChatModelGroup; models: ChatModelOption[] }[] {
  return CHAT_MODEL_GROUPS.map((group) => ({ group, models: CHAT_MODELS.filter((m) => m.vendor === group.vendor) })).filter(
    (g) => g.models.length > 0
  );
}
