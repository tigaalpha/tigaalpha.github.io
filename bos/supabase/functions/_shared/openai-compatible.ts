// Generic adapter for any provider that ships an OpenAI-compatible
// /chat/completions endpoint — covers GPT (OpenAI), Grok (xAI), Qwen
// (Alibaba DashScope), DeepSeek, Kimi (Moonshot), and GLM (Zhipu/Z.ai) with
// the same request/response shape, differing only in base URL / API key /
// model name.

import type { ChatMessage, GenerateResult, ToolDefinition } from "./ai-types.ts";

export interface SimpleChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface OpenAICompatibleConfig {
  baseUrl: string;
  apiKey: string;
  model: string;
}

export interface SimpleCompletionResult {
  content: string;
  usage?: { promptTokens: number; completionTokens: number };
}

// Thrown when the provider says the requested model slug doesn't exist / is
// no longer served (OpenRouter 404 "This model is unavailable..."). Surfaced
// to the caller as-is so the user gets an actionable hint (switch models)
// instead of the generic system-error message.
export class ModelUnavailableError extends Error {
  constructor(model: string) {
    super(`โมเดล AI "${model}" ไม่พร้อมใช้งานบนผู้ให้บริการแล้ว — กรุณาเปลี่ยนโมเดลที่มุมขวาบนแล้วลองใหม่อีกครั้ง`);
    this.name = "ModelUnavailableError";
  }
}

// Structured error carrying an HTTP status and a safe, actionable Thai message
// for the user while keeping the raw technical string on `.message` for logs.
export class ProviderError extends Error {
  readonly httpStatus: number;
  readonly userMessage: string;

  constructor(httpStatus: number, userMessage: string, detail?: string) {
    super(detail ?? userMessage);
    this.name = "ProviderError";
    this.httpStatus = httpStatus;
    this.userMessage = userMessage;
  }
}

const REQUEST_TIMEOUT_MS = 35_000;
const MAX_RETRIES = 2;
const BASE_DELAY_MS = 600;
const MAX_RETRY_AFTER_MS = 3_000;
const RETRYABLE_STATUS = new Set([429, 500, 502, 503, 504]);

function parseRetryAfterMs(header: string | null): number | null {
  if (!header) return null;
  const seconds = Number(header);
  if (Number.isFinite(seconds) && seconds >= 0) {
    return Math.min(seconds * 1000, MAX_RETRY_AFTER_MS);
  }
  return null;
}

async function fetchWithRetry(url: string, init: RequestInit, model: string): Promise<Response> {
  for (let attempt = 0; ; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    let response: Response;
    try {
      response = await fetch(url, { ...init, signal: controller.signal });
    } catch (err) {
      clearTimeout(timer);
      const isAbort = err instanceof DOMException && err.name === "AbortError";
      if (isAbort) {
        throw new ProviderError(
          504,
          `โมเดล "${model}" ตอบช้าเกินเวลา (timeout) — กรุณาลองส่งใหม่อีกครั้งหรือเปลี่ยนโมเดลที่มุมขวาบน`,
          `${url} timed out after ${REQUEST_TIMEOUT_MS}ms`
        );
      }
      if (attempt >= MAX_RETRIES) {
        throw new ProviderError(
          502,
          "เชื่อมต่อผู้ให้บริการ AI ไม่สำเร็จชั่วคราว — กรุณาลองส่งใหม่อีกครั้ง",
          `${url} network error: ${err instanceof Error ? err.message : String(err)}`
        );
      }
      const delay = BASE_DELAY_MS * 2 ** attempt + Math.random() * 250;
      await new Promise((resolve) => setTimeout(resolve, delay));
      continue;
    }
    clearTimeout(timer);

    if (response.ok || attempt >= MAX_RETRIES || !RETRYABLE_STATUS.has(response.status)) {
      return response;
    }
    const retryAfter = parseRetryAfterMs(response.headers.get("retry-after"));
    await response.body?.cancel().catch(() => {});
    const delay = retryAfter ?? BASE_DELAY_MS * 2 ** attempt + Math.random() * 250;
    await new Promise((resolve) => setTimeout(resolve, delay));
  }
}

function extractVendorErrorText(body: string): string {
  try {
    const parsed = JSON.parse(body) as { error?: { message?: string; code?: unknown } | string; message?: string };
    if (typeof parsed?.error === "string") return parsed.error;
    if (parsed?.error && typeof parsed.error === "object" && typeof parsed.error.message === "string") {
      return parsed.error.message;
    }
    if (typeof parsed?.message === "string") return parsed.message;
  } catch {
    // not JSON
  }
  return body.slice(0, 300);
}

function throwProviderHttpError(config: OpenAICompatibleConfig, status: number, body: string): never {
  const vendorMsg = extractVendorErrorText(body);
  const lower = `${body} ${vendorMsg}`.toLowerCase();
  const detail = `${config.baseUrl} returned ${status} (${config.model}): ${vendorMsg.slice(0, 300)}`;

  if (lower.includes("support tool") || lower.includes("tool_use") || lower.includes("tools is not supported") || (status === 400 && lower.includes("tool"))) {
    throw new ProviderError(
      400,
      `โมเดล "${config.model}" ไม่รองรับการเรียกเครื่องมือของระบบ — กรุณาเปลี่ยนโมเดลที่มุมขวาบน (เช่น Gemini) แล้วลองใหม่อีกครั้ง`,
      detail
    );
  }
  if (status === 404 && (lower.includes("unavailable") || lower.includes("no endpoints") || lower.includes("not a valid model") || lower.includes("model_not_found"))) {
    throw new ModelUnavailableError(config.model);
  }
  if (status === 429) {
    throw new ProviderError(
      429,
      `โมเดล "${config.model}" ถูกจำกัดจำนวนคำขอชั่วคราว (rate limit) — รอสักครู่แล้วกดลองใหม่ หรือเปลี่ยนโมเดลที่มุมขวาบน`,
      detail
    );
  }
  if (status === 402) {
    throw new ProviderError(
      502,
      "เครดิต OpenRouter ไม่พอ — กรุณาเติมเครดิตหรือเปลี่ยนไปใช้โมเดล Gemini / โมเดลฟรีที่มุมขวาบน",
      detail
    );
  }
  if (status === 401 || status === 403) {
    throw new ProviderError(
      503,
      "API key ของผู้ให้บริการ AI ไม่ถูกต้องหรือไม่มีสิทธิ์ใช้งาน — กรุณาตรวจสอบ OPENROUTER_API_KEY ใน Supabase Secrets",
      detail
    );
  }
  if (status === 400 && (lower.includes("context length") || lower.includes("too many tokens") || lower.includes("maximum context"))) {
    throw new ProviderError(
      400,
      `บทสนทนาหรือคำสั่งยาวเกินขีดจำกัดของโมเดล "${config.model}" — ลองเปลี่ยนโมเดลที่มุมขวาบนหรือเริ่มคำสั่งให้กระชับขึ้น`,
      detail
    );
  }
  if (status >= 500 || status === 408) {
    throw new ProviderError(
      502,
      `ผู้ให้บริการโมเดล "${config.model}" ขัดข้องชั่วคราว (${status}) — กรุณาลองส่งใหม่อีกครั้งหรือเปลี่ยนโมเดลที่มุมขวาบน`,
      detail
    );
  }
  throw new ProviderError(
    502,
    `เรียกใช้โมเดล "${config.model}" ไม่สำเร็จ (${status}) — กรุณาลองเปลี่ยนโมเดลที่มุมขวาบนหรือส่งใหม่อีกครั้ง`,
    detail
  );
}

/**
 * Safely parse tool-call arguments from OpenAI-compatible providers.
 * Free routes (e.g. Nemotron) occasionally emit malformed/truncated JSON or
 * wrap arguments in markdown fences; returning `{ ok: false }` lets chat-core
 * recover cleanly instead of throwing an uncaught SyntaxError (HTTP 500).
 */
export function parseToolArguments(raw: unknown): { ok: true; args: Record<string, unknown> } | { ok: false; error: string } {
  if (raw === null || raw === undefined || raw === "") {
    return { ok: true, args: {} };
  }
  if (typeof raw === "object" && !Array.isArray(raw)) {
    return { ok: true, args: raw as Record<string, unknown> };
  }
  if (typeof raw !== "string") {
    return { ok: false, error: `Invalid tool arguments type: ${typeof raw}` };
  }
  let text = raw.trim();
  if (!text) return { ok: true, args: {} };
  // Strip optional ```json ... ``` wrapper
  if (text.startsWith("```")) {
    text = text.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
  }
  try {
    const parsed: unknown = JSON.parse(text);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return { ok: true, args: parsed as Record<string, unknown> };
    }
    return { ok: false, error: "Tool arguments must be a JSON object" };
  } catch (err) {
    return { ok: false, error: `Malformed JSON arguments: ${err instanceof Error ? err.message : String(err)}` };
  }
}

// Plain text completion, no tool calling — used by the Strategy Room, which
// only needs a single free-text answer per advisor.
export async function callOpenAICompatible(config: OpenAICompatibleConfig, messages: SimpleChatMessage[]): Promise<SimpleCompletionResult> {
  const response = await fetchWithRetry(
    `${config.baseUrl}/chat/completions`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model: config.model,
        messages,
        temperature: 0.7,
        max_tokens: 2048,
      }),
    },
    config.model
  );

  if (!response.ok) {
    const body = await response.text();
    throwProviderHttpError(config, response.status, body);
  }

  const data = (await response.json()) as {
    error?: { message?: string; code?: number | string };
    choices?: Array<{ message?: { content?: string } }>;
    usage?: { prompt_tokens?: number; completion_tokens?: number };
  };
  if (data.error) {
    const status = typeof data.error.code === "number" ? data.error.code : 502;
    throwProviderHttpError(config, status, JSON.stringify(data));
  }
  const content = data.choices?.[0]?.message?.content;
  if (!content) {
    throw new ProviderError(
      502,
      `โมเดล "${config.model}" ส่งคำตอบว่างกลับมา — กรุณาลองใหม่อีกครั้งหรือเปลี่ยนโมเดล`,
      `${config.baseUrl} returned no completion content`
    );
  }
  return { content, usage: data.usage ? { promptTokens: data.usage.prompt_tokens ?? 0, completionTokens: data.usage.completion_tokens ?? 0 } : undefined };
}

interface OpenAIToolCall {
  id?: string;
  type?: "function";
  function?: { name?: string; arguments?: unknown };
}

interface OpenAIMessage {
  role: "system" | "user" | "assistant" | "tool";
  content: string | null;
  tool_calls?: Array<{ id: string; type: "function"; function: { name: string; arguments: string } }>;
  tool_call_id?: string;
}

export function toOpenAIMessages(messages: ChatMessage[]): OpenAIMessage[] {
  const out: OpenAIMessage[] = [];
  let pendingToolIds = new Set<string>();

  for (const m of messages) {
    if (m.role === "tool") {
      const id = m.toolCallId ?? "";
      // Drop orphan tool results whose call id isn't part of the active tool batch
      if (!id || !pendingToolIds.has(id)) continue;
      pendingToolIds.delete(id);
      out.push({ role: "tool", content: m.content, tool_call_id: id });
      continue;
    }

    // Close any unmatched tool call ids before starting a non-tool message
    if (pendingToolIds.size > 0) {
      for (const missingId of pendingToolIds) {
        out.push({ role: "tool", content: JSON.stringify({ error: "Tool call did not return a result" }), tool_call_id: missingId });
      }
      pendingToolIds = new Set();
    }

    if (m.role === "assistant" && m.toolCalls?.length) {
      const calls = m.toolCalls.map((c, idx) => ({
        id: c.id || `call_fallback_${idx}`,
        type: "function" as const,
        function: { name: c.name, arguments: JSON.stringify(c.arguments ?? {}) },
      }));
      pendingToolIds = new Set(calls.map((c) => c.id));
      out.push({
        role: "assistant",
        content: m.content || null,
        tool_calls: calls,
      });
      continue;
    }

    out.push({ role: m.role, content: m.content ?? "" });
  }

  return out;
}

// Full tool-calling completion — used by TIGA AI AGENT (chat-core.ts) via
// ai-provider.ts's swappable generate(), same request shape as
// callOpenAICompatible plus the standard OpenAI `tools`/`tool_calls` fields
// that every provider registered in ai-provider.ts's CHAT_MODELS also speaks.
export async function generateOpenAICompatible(
  config: OpenAICompatibleConfig,
  messages: ChatMessage[],
  tools?: ToolDefinition[],
  maxOutputTokens = 1024,
  temperature = 0.6
): Promise<GenerateResult> {
  const body: Record<string, unknown> = {
    model: config.model,
    messages: toOpenAIMessages(messages),
    temperature,
    max_tokens: maxOutputTokens,
  };
  if (tools && tools.length > 0) {
    body.tools = tools.map((t) => ({ type: "function", function: { name: t.name, description: t.description, parameters: t.parameters } }));
  }

  const response = await fetchWithRetry(
    `${config.baseUrl}/chat/completions`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${config.apiKey}` },
      body: JSON.stringify(body),
    },
    config.model
  );

  if (!response.ok) {
    const bodyText = await response.text();
    throwProviderHttpError(config, response.status, bodyText);
  }

  const data = (await response.json()) as {
    error?: { message?: string; code?: number | string };
    choices?: Array<{ message?: { content?: string | null; tool_calls?: OpenAIToolCall[] }; finish_reason?: string }>;
    usage?: { prompt_tokens?: number; completion_tokens?: number };
  };
  if (data.error) {
    const status = typeof data.error.code === "number" ? data.error.code : 502;
    throwProviderHttpError(config, status, JSON.stringify(data));
  }
  const choice = data.choices?.[0];
  const message = choice?.message;
  const rawCalls = Array.isArray(message?.tool_calls) ? message.tool_calls : [];
  const toolCalls = rawCalls
    .filter((tc) => typeof tc?.function?.name === "string" && tc.function.name.trim().length > 0)
    .map((tc, idx) => {
      const parsed = parseToolArguments(tc.function?.arguments);
      return {
        id: (typeof tc.id === "string" && tc.id.trim()) ? tc.id : `call_${Date.now()}_${idx}`,
        name: tc.function!.name!.trim(),
        arguments: parsed.ok ? parsed.args : {},
        ...(parsed.ok ? {} : { parseError: parsed.error }),
      };
    });

  return {
    message: { role: "assistant", content: message?.content ?? "", toolCalls: toolCalls.length > 0 ? toolCalls : undefined },
    finishReason: toolCalls.length > 0 ? "tool_calls" : choice?.finish_reason === "length" ? "length" : "stop",
    usage: data.usage ? { promptTokens: data.usage.prompt_tokens ?? 0, completionTokens: data.usage.completion_tokens ?? 0 } : undefined,
  };
}
