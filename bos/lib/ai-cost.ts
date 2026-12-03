// Per-model cost estimates (USD per 1M tokens) used to turn ai_usage_log
// token counts into a rough $ figure on the AI Cost page. Prices are
// approximate public list prices — providers change them frequently, so the
// dashboard is explicitly labeled an estimate. When a model's price moves,
// update the numbers here (and add entries for any new model slugs from
// supabase/functions/_shared/ai-provider.ts OPENROUTER_MODEL_SLUGS).
//
// `model` values come from ai-provider.ts modelLabel(): "gemini" or the
// OpenRouter slug (e.g. "anthropic/claude-sonnet-5").
export interface ModelCost {
  /** USD per 1,000,000 input (prompt) tokens. */
  inputPer1M: number;
  /** USD per 1,000,000 output (completion) tokens. */
  outputPer1M: number;
  label: string;
}

export const MODEL_COSTS: Record<string, ModelCost> = {
  gemini: { inputPer1M: 0.3, outputPer1M: 1.5, label: "Gemini 2.0 Flash" },
  "anthropic/claude-sonnet-5": { inputPer1M: 2, outputPer1M: 10, label: "Claude Sonnet 5" },
  "openai/gpt-5.1": { inputPer1M: 1.25, outputPer1M: 10, label: "ChatGPT 5.1" },
  "qwen/qwen3-max": { inputPer1M: 1.2, outputPer1M: 6, label: "Qwen3 Max" },
  "moonshotai/kimi-k2": { inputPer1M: 1, outputPer1M: 8, label: "Kimi K2" },
  "z-ai/glm-4.6": { inputPer1M: 1.5, outputPer1M: 5, label: "GLM 4.6" },
  "x-ai/grok-4": { inputPer1M: 3, outputPer1M: 15, label: "Grok" },
  "deepseek/deepseek-v4-flash": { inputPer1M: 0.27, outputPer1M: 1.1, label: "DeepSeek V4 Flash" },
  /* Genuinely zero, not "cheap": OpenRouter's :free routes are rate-limited
     rather than billed. Without an entry here it would have fallen through to
     UNKNOWN_MODEL_COST and been reported as $1/$3 per million, which would
     make the one free model in the roster look like one of the pricier ones
     on every cost report. */
  "deepseek/deepseek-chat-v3-0324:free": { inputPer1M: 0, outputPer1M: 0, label: "DeepSeek V3 (ฟรี)" },
  /* The rest of the free ladder actually in use (piano-chat FREE_LADDER).
     Same reasoning as above, and same bug if they were missing: without an
     entry every one of them fell through to UNKNOWN_MODEL_COST ($1/$3 per
     million) — so the ONE route the app actually runs on, NEMOTRON, was the
     most expensive line on the cost report at roughly 3x a paid Gemini call. */
  "nvidia/nemotron-3-super-120b-a12b:free": { inputPer1M: 0, outputPer1M: 0, label: "NEMOTRON 3 Super (ฟรี)" },
  "nvidia/nemotron-3.5-lightning:free": { inputPer1M: 0, outputPer1M: 0, label: "NEMOTRON 3.5 Lightning (ฟรี)" },
  "nex-agi/nex-n2.5-pro:free": { inputPer1M: 0, outputPer1M: 0, label: "NEX N2.5 Pro (ฟรี)" },
  "google/gemma-4-26b-a4b-it:free": { inputPer1M: 0, outputPer1M: 0, label: "Gemma 4 26B (ฟรี)" },
  "openrouter/free": { inputPer1M: 0, outputPer1M: 0, label: "OpenRouter Free Router" },

  /* Models added to the picker on 2026-12-03 (ai-provider.ts). The prices are what
     OpenRouter's own catalogue listed that day (read by bos/scripts/check-model-slugs.mjs
     on GitHub's runners) -- list prices, estimates like the rest of this table; a vendor's
     own peak / off-peak or introductory price can differ. Where a model is called on its
     vendor's API instead (the two Gemini 3.x), the vendor's price is used and the higher
     of introductory / standard, so the dashboard errs on the side of over-reporting. */
  "anthropic/claude-fable-5.2": { inputPer1M: 8, outputPer1M: 40, label: "Claude Fable 5.2" },
  "anthropic/claude-opus-5.5": { inputPer1M: 4, outputPer1M: 20, label: "Claude Opus 5.5" },
  "anthropic/claude-sonnet-5.5": { inputPer1M: 2, outputPer1M: 10, label: "Claude Sonnet 5.5" },
  "anthropic/claude-haiku-5.5": { inputPer1M: 0.1, outputPer1M: 0.5, label: "Claude Haiku 5.5" },
  /* gemini-3.8-flash is $0.75 / $3.75 until 2026-12-31 and $1.50 / $7.50 from 2027-01-01 (the later one is used);
     the Pro price is the preview's. Called on Google's API: modelLabel() spells them google/<code>. */
  "google/gemini-3.8-flash": { inputPer1M: 1.5, outputPer1M: 7.5, label: "Gemini 3.8 Flash" },
  "google/gemini-3.1-pro-preview": { inputPer1M: 2, outputPer1M: 12, label: "Gemini 3.1 Pro (Preview)" },
  "google/gemini-4-carbon": { inputPer1M: 4, outputPer1M: 20, label: "Gemini 4 Carbon" },
  "google/gemini-4-neon": { inputPer1M: 3, outputPer1M: 15, label: "Gemini 4 Neon" },
  "google/gemini-4-hydrogen": { inputPer1M: 1.5, outputPer1M: 7.5, label: "Gemini 4 Hydrogen" },
  "openai/gpt-6.2-astra": { inputPer1M: 8, outputPer1M: 40, label: "GPT-6.2 Astra" },
  "openai/gpt-6.2-sol": { inputPer1M: 2, outputPer1M: 10, label: "GPT-6.2 Sol" },
  "meta/muse-wonder": { inputPer1M: 4, outputPer1M: 20, label: "Meta Muse Wonder" },
  "meta/muse-spark-1.3": { inputPer1M: 1.25, outputPer1M: 4.25, label: "Meta Muse Spark 1.3" },
  "meta/muse-spark-open": { inputPer1M: 1.25, outputPer1M: 4.25, label: "Meta Muse Spark Open" },
  "meta/muse-ember": { inputPer1M: 0.1, outputPer1M: 0.5, label: "Meta Muse Ember" },
  "deepseek/deepseek-v4-pro-0813": { inputPer1M: 0.275, outputPer1M: 4.3, label: "DeepSeek V4 Pro" },
  "~deepseek/deepseek-v4-flash-latest": { inputPer1M: 0.05, outputPer1M: 0.27, label: "DeepSeek Flash (ล่าสุดอัตโนมัติ)" },
  "~z-ai/glm-latest": { inputPer1M: 1.4, outputPer1M: 4.4, label: "GLM ล่าสุด (อัตโนมัติ)" },
  "z-ai/glm-5.4": { inputPer1M: 1.4, outputPer1M: 4.4, label: "GLM 5.4" },
  "z-ai/glm-5.3": { inputPer1M: 0.07, outputPer1M: 1.4, label: "GLM 5.3" },
  "z-ai/glm-5.3-flash": { inputPer1M: 0.15, outputPer1M: 0.5, label: "GLM 5.3 Flash" },
  "z-ai/glm-5.2": { inputPer1M: 0.007, outputPer1M: 5.8, label: "GLM 5.2" },
  "z-ai/glm-5.1": { inputPer1M: 1.4, outputPer1M: 4.4, label: "GLM 5.1" },
  "minimax/minimax-m3.1-flash": { inputPer1M: 0.15, outputPer1M: 0.6, label: "MiniMax M3.1 Flash" },
  "minimax/minimax-m3": { inputPer1M: 0.3, outputPer1M: 1.2, label: "MiniMax M3" },
  "moonshotai/kimi-k3.1-pro": { inputPer1M: 0.253, outputPer1M: 8.8, label: "Kimi K3.1 Pro" },
  "moonshotai/kimi-k3": { inputPer1M: 0.192, outputPer1M: 16, label: "Kimi K3" },
  "moonshotai/kimi-k2.6": { inputPer1M: 0.65, outputPer1M: 3.41, label: "Kimi K2.6" },
  "qwen/qwen4-max": { inputPer1M: 1.42, outputPer1M: 4.27, label: "Qwen4 Max" },
  "qwen/qwen3.8-max-0902": { inputPer1M: 2, outputPer1M: 6, label: "Qwen3.8 Max" },
  "qwen/qwen3.8-flash": { inputPer1M: 0.15, outputPer1M: 0.47, label: "Qwen3.8 Flash" },
  "xiaomi/mimo-v2.6-flash": { inputPer1M: 0.14, outputPer1M: 0.28, label: "MiMo v2.6 Flash (Xiaomi)" },
  "x-ai/grok-4.7": { inputPer1M: 2, outputPer1M: 6, label: "Grok 4.7" },
  "x-ai/grok-4.3": { inputPer1M: 1.25, outputPer1M: 2.5, label: "Grok 4.3" },
  /* The free routes added on 2026-12-03. Gemma 4 26B, Nemotron 3.5 Lightning and the
     free router were already priced in the block above. Zero, not "cheap" -- see there. */
  "google/gemma-4-31b-it:free": { inputPer1M: 0, outputPer1M: 0, label: "Google Gemma 4 31B (ฟรี)" },
  "nvidia/nemotron-3-ultra-550b-a55b:free": { inputPer1M: 0, outputPer1M: 0, label: "NVIDIA Nemotron 3 Ultra (ฟรี)" },
  "nvidia/nemotron-3.5-super-vl:free": { inputPer1M: 0, outputPer1M: 0, label: "NVIDIA Nemotron 3.5 Super VL (ฟรี)" },
  "baidu/ernie-5.5-flash-preview:free": { inputPer1M: 0, outputPer1M: 0, label: "Baidu ERNIE 5.5 Flash Preview (ฟรี)" },
};

/** Fallback for models without an entry — conservative mid-range estimate. */
export const UNKNOWN_MODEL_COST: ModelCost = { inputPer1M: 1, outputPer1M: 3, label: "Unknown model" };

export function modelCost(model: string): ModelCost {
  return MODEL_COSTS[model] ?? UNKNOWN_MODEL_COST;
}

export function estimateCost(model: string, promptTokens: number, completionTokens: number): number {
  const cost = modelCost(model);
  return (promptTokens / 1_000_000) * cost.inputPer1M + (completionTokens / 1_000_000) * cost.outputPer1M;
}
