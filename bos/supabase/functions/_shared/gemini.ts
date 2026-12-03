// Thin Gemini REST wrapper (Deno-compatible, no SDK). This is the only file
// that knows Gemini's request/response shape — everything else talks to the
// AIProvider interface in ai-provider.ts.

import type { AIProvider, ChatMessage, GenerateResult, ToolDefinition } from "./ai-types.ts";
import { ModelUnavailableError } from "./openai-compatible.ts";

const BASE_URL = "https://generativelanguage.googleapis.com/v1beta/models";

interface GeminiPart {
  text?: string;
  functionCall?: { name: string; args: Record<string, unknown>; thoughtSignature?: string };
  functionResponse?: { name: string; response: Record<string, unknown> };
  inlineData?: { mimeType: string; data: string };
}

interface GeminiContent {
  role: "user" | "model";
  parts: GeminiPart[];
}

function apiKey(): string {
  return Deno.env.get("GEMINI_API_KEY")!;
}

// The friendly-message wrapper below only changes *what the user sees* on
// failure — it does nothing for *whether the request actually succeeds*.
// 429 (per-minute quota) and 5xx are frequently transient; a bare fetch
// with no retry means every one of those blips hard-fails the whole
// feature (chat reply, article/video/voiceover draft, embedding) even
// though the exact same request would likely succeed a second later.
// Capped at 2 retries with exponential backoff + jitter to stay well
// inside the edge function's execution time budget.
const MAX_RETRIES = 2;
const BASE_DELAY_MS = 500;
const RETRYABLE_STATUS = new Set([429, 500, 502, 503, 504]);

async function fetchWithRetry(url: string, init: RequestInit): Promise<Response> {
  for (let attempt = 0; ; attempt++) {
    const response = await fetch(url, init);
    if (response.ok || attempt >= MAX_RETRIES || !RETRYABLE_STATUS.has(response.status)) {
      return response;
    }
    await response.body?.cancel().catch(() => {});
    const delay = BASE_DELAY_MS * 2 ** attempt + Math.random() * 250;
    await new Promise((resolve) => setTimeout(resolve, delay));
  }
}

// Gemini's error bodies are raw Google API JSON (quota metrics, rpc types,
// retry info) — never fit for a user-facing chat bubble. Translate the
// common cases into plain Thai and fall back to a short generic message
// rather than ever surfacing the raw body to the frontend.
async function friendlyErrorMessage(response: Response, context: string): Promise<string> {
  const rawText = await response.text();

  if (response.status === 429) {
    return "ระบบ AI มีผู้ใช้งานเยอะในขณะนี้ (โควต้าเต็ม) กรุณาลองใหม่อีกครั้งในอีกสักครู่";
  }

  let apiMessage: string | undefined;
  try {
    const parsed = JSON.parse(rawText) as { error?: { message?: string } };
    apiMessage = parsed.error?.message;
  } catch {
    // not JSON — ignore, we'll use the generic fallback below
  }

  if (response.status >= 500) {
    return "ระบบ AI ขัดข้องชั่วคราว กรุณาลองใหม่อีกครั้ง";
  }

  return apiMessage
    ? `${context}: ${apiMessage}`
    : `${context} ล้มเหลว (${response.status}) กรุณาลองใหม่อีกครั้ง`;
}

function model(): string {
  return Deno.env.get("AI_MODEL") ?? "gemini-2.0-flash";
}

// ---- Context caching (cost optimization) -------------------------------
// The system prompt (sales assistant rules, agent role prompts, etc.) is
// re-sent on every generate() call — for a busy customer chat that is the
// bulk of input tokens. Gemini's cachedContents lets us pay the much
// cheaper cached-input rate for that repeated prefix. We only create a
// cache after the SAME prompt has been seen twice (creating one for a
// single-use prompt would cost more than it saves), key by a small hash
// (not the full prompt), and fall back to the normal uncached path on any
// cache error — caching must never break generation.
const CACHE_TTL_SECONDS = 3600;
const SYSTEM_CACHE_MAX_ENTRIES = 8;

function promptHash(text: string): string {
  let hash = 5381;
  for (let i = 0; i < text.length; i++) {
    hash = ((hash << 5) + hash + text.charCodeAt(i)) >>> 0;
  }
  return hash.toString(36);
}

interface SystemCacheEntry {
  model: string;
  name: string;
  expiresAt: number;
}

const systemCache: Map<string, SystemCacheEntry> = new Map();
const systemPromptSeen: Map<string, number> = new Map();

async function ensureSystemCache(systemText: string, modelName: string): Promise<string | null> {
  if (!systemText) return null;
  // Keyed by model as well as by prompt: the same system prompt can now be
  // asked on the default model and on a Gemini picked in the model list, and a
  // cachedContent resource only works for the model it was created for.
  const key = `${modelName}:${promptHash(systemText)}`;
  const currentModel = modelName;

  const existing = systemCache.get(key);
  if (existing && existing.model === currentModel && existing.expiresAt > Date.now()) return existing.name;

  const seen = (systemPromptSeen.get(key) ?? 0) + 1;
  systemPromptSeen.set(key, seen);
  if (seen < 2) return null; // don't pay to cache a single-use prompt

  try {
    const response = await fetchWithRetry(`${BASE_URL}/cachedContents?key=${apiKey()}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: `models/${currentModel}`,
        systemInstruction: { parts: [{ text: systemText }] },
        ttl: `${CACHE_TTL_SECONDS}s`,
      }),
    });
    if (!response.ok) return null;
    const data = (await response.json()) as { name?: string };
    if (!data.name) return null;
    if (systemCache.size >= SYSTEM_CACHE_MAX_ENTRIES) systemCache.clear();
    systemCache.set(key, { model: currentModel, name: data.name, expiresAt: Date.now() + CACHE_TTL_SECONDS * 1000 });
    return data.name;
  } catch {
    return null; // cache is best-effort; never fail generation over it
  }
}

function embeddingModel(): string {
  return Deno.env.get("AI_EMBEDDING_MODEL") ?? "gemini-embedding-001";
}

function imageModel(): string {
  return Deno.env.get("AI_IMAGE_MODEL") ?? "gemini-2.5-flash-image";
}

// knowledge_chunks.embedding is vector(768) — gemini-embedding-001 defaults to
// 3072 dims, so truncate via outputDimensionality. pgvector's <=> operator
// normalizes by vector norm, so truncation without re-normalizing is fine.
const EMBEDDING_DIMENSIONS = 768;

function toGeminiContents(messages: ChatMessage[]): GeminiContent[] {
  const contents: GeminiContent[] = [];

  for (const message of messages) {
    if (message.role === "system") continue;

    if (message.role === "tool") {
      contents.push({
        role: "user",
        parts: [{ functionResponse: { name: message.toolCallId ?? "tool", response: { content: message.content } } }],
      });
      continue;
    }

    if (message.role === "assistant") {
      const parts: GeminiPart[] = [];
      if (message.content) parts.push({ text: message.content });
      for (const call of message.toolCalls ?? []) {
        parts.push({ functionCall: { name: call.name, args: call.arguments, thoughtSignature: call.thoughtSignature } });
      }
      contents.push({ role: "model", parts });
      continue;
    }

    contents.push({ role: "user", parts: [{ text: message.content }] });
  }

  return contents;
}

// A Gemini picked by name in the model list (gemini-3.x, see
// generateOnModel below) differs from the AI_MODEL default path in two ways:
//  - Google's guidance for Gemini 3 is to leave the temperature at its default
//    of 1.0 (lower values can make it loop), so it is not sent;
//  - its thinking tokens count against maxOutputTokens, so the 1,024 a chat
//    reply asks for would be eaten by thinking and the answer cut off. The cap
//    is raised by this much; it does not make answers longer, it only stops
//    thinking from truncating them.
const THINKING_HEADROOM_TOKENS = 4096;

async function generate(
  messages: ChatMessage[],
  tools?: ToolDefinition[],
  temperature = 0.6,
  maxOutputTokens = 1024,
  modelOverride?: string
): Promise<GenerateResult> {
  const modelName = modelOverride ?? model();
  const systemMessages = messages.filter((m) => m.role === "system").map((m) => m.content);

  const body: Record<string, unknown> = {
    contents: toGeminiContents(messages),
    generationConfig: modelOverride
      ? { maxOutputTokens: maxOutputTokens + THINKING_HEADROOM_TOKENS }
      : { temperature, maxOutputTokens },
    // Explicitly disable all safety filters — Gemini's defaults aggressively
    // block harmless Thai-language business conversations (pricing, payments,
    // bookings) once the conversation context grows past ~2 turns. Every
    // category set to BLOCK_NONE so the model never returns an empty response
    // due to safety filtering.
    safetySettings: [
      { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_NONE" },
      { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_NONE" },
      { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_NONE" },
      { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_NONE" },
    ],
  };

  // Use the cached copy of the system instruction when one exists (it's
  // cheaper per input token); otherwise send it inline as usual.
  const systemText = systemMessages.join("\n\n---\n\n");
  const cacheName = await ensureSystemCache(systemText, modelName);
  if (cacheName) {
    body.cachedContent = cacheName;
  } else if (systemMessages.length > 0) {
    body.systemInstruction = { parts: [{ text: systemText }] };
  }

  if (tools && tools.length > 0) {
    body.tools = [
      {
        functionDeclarations: tools.map((tool) => ({
          name: tool.name,
          description: tool.description,
          parameters: tool.parameters,
        })),
      },
    ];
  }

  const response = await fetchWithRetry(`${BASE_URL}/${modelName}:generateContent?key=${apiKey()}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    // A model named in the list that Google does not serve (renamed, retired)
    // gets the same "switch model" message an unknown OpenRouter slug gets,
    // instead of a raw API sentence. The AI_MODEL default path is unchanged.
    if (modelOverride && response.status === 404) {
      await response.body?.cancel().catch(() => {});
      throw new ModelUnavailableError(modelName);
    }
    throw new Error(await friendlyErrorMessage(response, "AI ตอบกลับ"));
  }

  const data = (await response.json()) as {
    candidates?: Array<{ content?: { parts?: GeminiPart[] }; finishReason?: string }>;
    usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number };
    promptFeedback?: { blockReason?: string; safetyRatings?: Array<{ category: string; probability: string }> };
  };

  const candidate = data.candidates?.[0];
  const parts = candidate?.content?.parts ?? [];
  const text = parts.map((p) => p.text ?? "").join("").trim();

  // Gemini sometimes returns a candidate with finishReason "SAFETY" and
  // zero parts — the safety filter fired despite BLOCK_NONE (can happen
  // with cached content or specific model versions). Return the content as
  // empty so chat-core's isDegenerateReply / retry / fallback logic handles
  // it gracefully (throwing would crash the un-wrapped generate() call in
  // chat-core's while loop).

  const toolCalls = parts
    .filter((part): part is GeminiPart & { functionCall: NonNullable<GeminiPart["functionCall"]> } => Boolean(part.functionCall))
    .map((part, index) => ({
      id: `${part.functionCall.name}-${index}`,
      name: part.functionCall.name,
      arguments: part.functionCall.args,
      thoughtSignature: part.functionCall.thoughtSignature,
    }));

  return {
    message: { role: "assistant", content: text, toolCalls: toolCalls.length > 0 ? toolCalls : undefined },
    finishReason: toolCalls.length > 0 ? "tool_calls" : candidate?.finishReason === "MAX_TOKENS" ? "length" : "stop",
    usage: data.usageMetadata
      ? { promptTokens: data.usageMetadata.promptTokenCount ?? 0, completionTokens: data.usageMetadata.candidatesTokenCount ?? 0 }
      : undefined,
  };
}

async function embed(text: string): Promise<number[]> {
  const response = await fetchWithRetry(`${BASE_URL}/${embeddingModel()}:embedContent?key=${apiKey()}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: `models/${embeddingModel()}`,
      content: { parts: [{ text }] },
      outputDimensionality: EMBEDDING_DIMENSIONS,
    }),
  });

  if (!response.ok) {
    throw new Error(await friendlyErrorMessage(response, "การค้นหาข้อมูล"));
  }

  const data = (await response.json()) as { embedding?: { values?: number[] } };
  return data.embedding?.values ?? [];
}

interface GeneratedImage {
  mimeType: string;
  base64: string;
}

async function generateImage(prompt: string, referenceImage?: { mimeType: string; base64: string }): Promise<GeneratedImage> {
  // Every image here feeds vertical-video content (see Image Studio), so
  // request a 9:16 portrait render directly instead of generating square
  // and cropping afterward. When a reference image is given (e.g. a saved
  // Knowledge Base reference photo), it's passed as an input part alongside
  // the prompt -- gemini-2.5-flash-image supports this for subject-consistent
  // generation (keep this face, put them in the described scene).
  const parts: GeminiPart[] = referenceImage
    ? [{ inlineData: { mimeType: referenceImage.mimeType, data: referenceImage.base64 } }, { text: prompt }]
    : [{ text: prompt }];

  const response = await fetchWithRetry(`${BASE_URL}/${imageModel()}:generateContent?key=${apiKey()}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ role: "user", parts }],
      generationConfig: { imageConfig: { aspectRatio: "9:16" } },
    }),
  });

  if (!response.ok) {
    throw new Error(await friendlyErrorMessage(response, "การสร้างภาพ"));
  }

  const data = (await response.json()) as {
    candidates?: Array<{ content?: { parts?: GeminiPart[] } }>;
  };

  const imagePart = data.candidates?.[0]?.content?.parts?.find((p) => p.inlineData);
  if (!imagePart?.inlineData) {
    throw new Error("AI ไม่สามารถสร้างภาพจากคำสั่งนี้ได้ ลองปรับคำอธิบายแล้วลองใหม่อีกครั้ง");
  }

  return { mimeType: imagePart.inlineData.mimeType, base64: imagePart.inlineData.data };
}

// Vision understanding (screenshot -> text) is Gemini-specific and not part
// of the vendor-agnostic AIProvider interface (that's for the swappable
// text-chat path only) -- callers that need this import it directly from
// here, same as generateImage.
async function understandImage(mimeType: string, base64: string, instructionPrompt: string): Promise<string> {
  const response = await fetchWithRetry(`${BASE_URL}/${model()}:generateContent?key=${apiKey()}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [
        {
          role: "user",
          parts: [{ inlineData: { mimeType, data: base64 } }, { text: instructionPrompt }],
        },
      ],
      generationConfig: { temperature: 0.2, maxOutputTokens: 2048 },
    }),
  });

  if (!response.ok) {
    throw new Error(await friendlyErrorMessage(response, "การอ่านภาพ"));
  }

  const data = (await response.json()) as {
    candidates?: Array<{ content?: { parts?: GeminiPart[] } }>;
  };
  const text = (data.candidates?.[0]?.content?.parts ?? []).map((p) => p.text ?? "").join("").trim();
  if (!text) throw new Error("AI ไม่สามารถอ่านภาพนี้ได้ ลองใหม่อีกครั้ง");
  return text;
}

// Audio understanding (LINE voice messages -> transcript, feature #14) is
// Gemini-specific, same reasoning as understandImage/generateImage — it's not
// part of the swappable text-chat AIProvider interface.
async function transcribeAudio(mimeType: string, base64: string, languageHint = "th"): Promise<string> {
  const response = await fetchWithRetry(`${BASE_URL}/${model()}:generateContent?key=${apiKey()}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [
        {
          role: "user",
          parts: [
            { inlineData: { mimeType, data: base64 } },
            { text: `Transcribe the speech in this audio verbatim, in the original language (likely Thai). Output only the transcript text — no commentary, no timestamps, no quotes.` },
          ],
        },
      ],
      generationConfig: { temperature: 0.1, maxOutputTokens: 1024, language: languageHint },
    }),
  });

  if (!response.ok) {
    throw new Error(await friendlyErrorMessage(response, "การถอดเสียง"));
  }

  const data = (await response.json()) as { candidates?: Array<{ content?: { parts?: GeminiPart[] } }> };
  const text = (data.candidates?.[0]?.content?.parts ?? []).map((p) => p.text ?? "").join("").trim();
  if (!text) throw new Error("ไม่สามารถถอดเสียงได้ ลองพิมพ์ข้อความแทน");
  return text;
}

export interface WebResearchResult {
  text: string;
  sources: { title: string; url: string }[];
}

// Gemini's server-side Google Search grounding tool -- a different mechanism
// from the app's own function-calling `tools` array in generate() above
// (Gemini rejects a request that mixes google_search with function
// declarations in the same call), so this is a separate request shape.
// Gemini-specific and not part of the swappable AIProvider interface, same
// reasoning as generateImage/understandImage -- only Gemini exposes this
// particular grounding tool, and callers that need real external web
// research (e.g. Online Course Writer) import it directly from here.
async function researchWithSearch(query: string): Promise<WebResearchResult> {
  const response = await fetchWithRetry(`${BASE_URL}/${model()}:generateContent?key=${apiKey()}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: query }] }],
      tools: [{ google_search: {} }],
      generationConfig: { temperature: 0.3, maxOutputTokens: 2048 },
    }),
  });

  if (!response.ok) {
    throw new Error(await friendlyErrorMessage(response, "การค้นหาข้อมูลจากเว็บ"));
  }

  const data = (await response.json()) as {
    candidates?: Array<{
      content?: { parts?: GeminiPart[] };
      groundingMetadata?: { groundingChunks?: Array<{ web?: { uri?: string; title?: string } }> };
    }>;
  };

  const candidate = data.candidates?.[0];
  const text = (candidate?.content?.parts ?? []).map((p) => p.text ?? "").join("").trim();
  const sources = (candidate?.groundingMetadata?.groundingChunks ?? [])
    .map((chunk) => ({ title: chunk.web?.title ?? chunk.web?.uri ?? "", url: chunk.web?.uri ?? "" }))
    .filter((s) => s.url);

  if (!text) throw new Error("ไม่สามารถค้นหาข้อมูลจากเว็บได้ในขณะนี้ ลองใหม่อีกครั้ง");
  return { text, sources };
}

// generate() on a Gemini model chosen by name (ai-provider.ts GEMINI_DIRECT_MODELS)
// rather than the AI_MODEL secret. Same key, same request shape, same
// thoughtSignature round trip; only the model code differs.
function generateOnModel(
  modelName: string,
  messages: ChatMessage[],
  tools?: ToolDefinition[],
  temperature?: number,
  maxOutputTokens?: number
): Promise<GenerateResult> {
  return generate(messages, tools, temperature, maxOutputTokens, modelName);
}

export const geminiProvider: AIProvider = { generate, embed, generateImage };
export { understandImage, researchWithSearch, transcribeAudio, generateOnModel };
