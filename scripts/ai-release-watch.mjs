// Public metadata only. This scheduled check never sends lessons or asks a model a question.
import { readFileSync, writeFileSync, appendFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";

export function tutorCatalog(rows) {
  if (!Array.isArray(rows)) throw Error("Invalid model catalogue");
  const accepted = new Map();
  for (const m of rows) {
    if (
      !/^openai\/gpt-[0-9][a-z0-9.-]{0,58}$/.test(m?.id) ||
      /(?:audio|realtime|transcribe|image|cyber|codex|search|tts|research|moderation|preview|latest)/i.test(
        m.id
      ) ||
      !m.architecture?.input_modalities?.includes("text") ||
      !m.architecture?.output_modalities?.includes("text") ||
      !m.supported_parameters?.includes("tools") ||
      !m.supported_parameters?.includes("response_format")
    )
      continue;
    const quote = [m.pricing?.prompt, m.pricing?.completion];
    if (
      !quote.every(
        (p) =>
          typeof p === "string" &&
          /^\d+(?:\.\d+)?$/.test(p) &&
          +p >= 0 &&
          +p < 1
      ) ||
      !Number.isSafeInteger(m.created) ||
      m.created < 1
    )
      continue;
    accepted.set(m.id, {
      id: m.id,
      created: m.created,
      input: +(+quote[0] * 1e6).toFixed(5),
      output: +(+quote[1] * 1e6).toFixed(5),
    });
  }
  return [...accepted.values()].sort(
    (a, b) => b.created - a.created || a.id.localeCompare(b.id)
  );
}
export function openaiNews(xml) {
  const links = [];
  for (const [, item] of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
    const title = item.match(/<title>(.*?)<\/title>/)?.[1] || "";
    const link = item.match(
      /<link>(https:\/\/openai\.com\/index\/[a-zA-Z0-9-]{1,160})\/?<\/link>/
    )?.[1];
    if (
      link &&
      /\/(?:introducing-|announcing-|gpt-[0-9]|releasing-|new-models|new-chatgpt|chatgpt-[0-9])/i.test(
        link
      ) &&
      !/capabilit|demonstrat|benchmark|evaluat|science|cyber|safety|card|code-security|finance|coderabbit/i.test(
        link
      ) &&
      /(?:\bGPT[- ]?\d|\bChatGPT[- ]?\d|introducing (?:the )?new ChatGPT|introducing OpenAI o\d)/i.test(
        title
      ) &&
      !/system card|addendum|cyber|safety|benchmark|red team/i.test(title)
    )
      links.push(link);
  }
  return [...new Set(links)].slice(0, 6);
}
export function snapshot(rows, xml, old, now) {
  const models = tutorCatalog(rows).slice(0, 18);
  const news = openaiNews(xml);
  if (
    !models.length ||
    !news.length ||
    models.length < (old?.models?.length || 0) * 0.7
  )
    throw Error("Incomplete upstream feed. Keeping last known snapshot.");
  const content = { models, news };
  if (
    old &&
    JSON.stringify({ models: old.models, news: old.news }) ===
      JSON.stringify(content)
  )
    return old;
  return { updated: now, ...content };
}
const get = (url) =>
  execFileSync(
    "curl",
    ["-fsSL", "--proto", "=https", "--retry", "2", "--max-time", "45", url],
    { encoding: "utf8", maxBuffer: 12 * 1024 * 1024 }
  );
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const file = "ai-release-catalog.json";
  const old = JSON.parse(readFileSync(file, "utf8"));
  const current = snapshot(
    JSON.parse(get("https://openrouter.ai/api/v1/models")).data,
    get("https://openai.com/news/rss.xml"),
    old,
    new Date().toISOString().slice(0, 10)
  );
  const added = current.models.filter(
    (m) => !old.models?.some((o) => o.id === m.id)
  );
  console.log({
    changed: current !== old,
    newModelIds: added.map((m) => m.id),
  });
  if (current !== old)
    writeFileSync(file, JSON.stringify(current, null, 2) + "\n");
  if (process.env.GITHUB_OUTPUT)
    appendFileSync(
      process.env.GITHUB_OUTPUT,
      "changed=" + (current !== old) + "\n"
    );
  if (process.env.GITHUB_STEP_SUMMARY)
    appendFileSync(
      process.env.GITHUB_STEP_SUMMARY,
      "### TIGA piano tutor update\n" +
        (current === old
          ? "Catalogue unchanged. Skipped rebuild."
          : "Changed catalogue. Candidate routes only. No live model switch.") +
        "\n\n" +
        added
          .map(
            (m) =>
              "- " +
              m.id +
              " — $" +
              m.input +
              " / $" +
              m.output +
              " per million input / output tokens"
          )
          .join("\n") +
        "\n"
    );
}
