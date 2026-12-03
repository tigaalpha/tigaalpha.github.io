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

  /* Models added to the picker on 2026-12-03 (ai-provider.ts). List prices as
     reported that day, mostly by OpenRouter / vendor pages seen through web
     search -- estimates, like the rest of this table. Where a vendor has a
     peak/off-peak or introductory price the higher figure is used so the dashboard
     errs on the side of over-reporting. Anthropic's four are from Anthropic's own
     price table (Haiku 5.5: prompts up to 100K tokens; $0.50 / $2.50 beyond). */
  "anthropic/claude-fable-5.2": { inputPer1M: 8, outputPer1M: 40, label: "Claude Fable 5.2" },
  "anthropic/claude-opus-5.5": { inputPer1M: 4, outputPer1M: 20, label: "Claude Opus 5.5" },
  "anthropic/claude-sonnet-5.5": { inputPer1M: 2, outputPer1M: 10, label: "Claude Sonnet 5.5" },
  "anthropic/claude-haiku-5.5": { inputPer1M: 0.1, outputPer1M: 0.5, label: "Claude Haiku 5.5" },
  /* The two Gemini picked by name are called on Google's API; modelLabel() spells
     them google/<code>, the same as OpenRouter would. gemini-3.8-flash is $0.75 /
     $3.75 until 2026-12-31 and $1.50 / $7.50 from 2027-01-01 (the later one is used). */
  "google/gemini-3.8-flash": { inputPer1M: 1.5, outputPer1M: 7.5, label: "Gemini 3.8 Flash" },
  "google/gemini-3.1-pro-preview": { inputPer1M: 2, outputPer1M: 12, label: "Gemini 3.1 Pro (Preview)" },
  "openai/gpt-6-astra": { inputPer1M: 10, outputPer1M: 50, label: "GPT-6 Astra" },
  "meta/muse-spark-1.3": { inputPer1M: 1.25, outputPer1M: 4.25, label: "Meta Muse Spark 1.3" },
  /* No price was found for Muse Spark Open: these are the UNKNOWN_MODEL_COST
     numbers under its own name, so the report shows the right label. */
  "meta/muse-spark-open": { inputPer1M: 1, outputPer1M: 3, label: "Meta Muse Spark Open (ราคาประมาณ)" },
  "deepseek/deepseek-v4-pro": { inputPer1M: 1.32, outputPer1M: 3.96, label: "DeepSeek V4 Pro" },
  "~deepseek/deepseek-v4-flash-latest": { inputPer1M: 0.15, outputPer1M: 0.6, label: "DeepSeek Flash (ล่าสุดอัตโนมัติ)" },
  "z-ai/glm-5.3": { inputPer1M: 1.4, outputPer1M: 4.4, label: "GLM 5.3" },
  "~z-ai/glm-latest": { inputPer1M: 1.4, outputPer1M: 4.4, label: "GLM ล่าสุด (อัตโนมัติ)" },
  "minimax/minimax-m3.1-flash": { inputPer1M: 0.15, outputPer1M: 0.6, label: "MiniMax M3.1 Flash" },
  "minimax/minimax-m3": { inputPer1M: 0.3, outputPer1M: 1.2, label: "MiniMax M3" },
  "moonshotai/kimi-k3": { inputPer1M: 2.8, outputPer1M: 14, label: "Kimi K3" },
  "qwen/qwen3.8-max": { inputPer1M: 2, outputPer1M: 6, label: "Qwen3.8 Max" },
  "x-ai/grok-4.3": { inputPer1M: 1.25, outputPer1M: 2.5, label: "Grok 4.3" },
  "minimax/minimax-m3:free": { inputPer1M: 0, outputPer1M: 0, label: "MiniMax M3 (ฟรี)" },
  "nvidia/nemotron-3-ultra-550b-a55b:free": { inputPer1M: 0, outputPer1M: 0, label: "NVIDIA Nemotron 3 Ultra (ฟรี)" },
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
