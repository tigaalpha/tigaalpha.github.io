import { ES_INTENT_CTA, FR_PATHWAY_CTA } from "./blog-cta-map.mjs";
/* blog-gate.mjs — the blog's "try it now" blocks (D3, owner 2026-11-30). It replaces the preview gate (30% free, 70% behind a log-in, 2026-11-21): the whole article is in the page for every reader and every
   crawler, nothing is hidden, nothing asks for an account before the text. cutPoint() still finds the block boundary that used to be the cut (about FREE_SHARE of the text); ctaTail() puts a
   "Try this lesson now, no sign-up" block there and another after the last body block. patchArticle() brings a page rendered earlier to the same state in place (it strips the old cut and any
   earlier block first, so it is idempotent); OLD_CUT strips the old unlock card. faqLd() builds the FAQPage JSON-LD from the FAQ that is visible in the page (question = a bold-only line, answer = the lines after it). */

export const FREE_SHARE = 0.30;                 // the share of an article (by characters of text) a reader without a session can read: the one number to change
const MIN_GATED_CHARS = 600;                    // an article shorter than this is not worth gating
const MIN_PREVIEW_CHARS = 120;                  // a preview must hold at least this much text (one line is no preview)
const MIN_PREVIEW_SHARE = 0.12;                 // a first usable cut far below the target (a huge block follows) would say "you have read 3%": leave the page whole instead
const MAX_PREVIEW_SHARE = 0.6;                  // when the only possible cut shows more than this (a first block that is most of the article), the page is left whole instead of claiming "30%"
const MIN_LOCKED_SHARE = 0.2;                   // and something worth unlocking must stay behind the cut
export const CUT_MARK = "<!--tg-cut:v1-->", CUT_END = "<!--/tg-cut-->";
export const CUT_CLOSE = "</div>" + CUT_END;
// crawlers and audit tools are never gated and never counted (the same list the reader script uses)
export const BOT_SRC = "googlebot|bingbot|baiduspider|yandex|duckduckbot|applebot|slurp|crawler|spider|lighthouse|headlesschrome|prerender|facebookexternalhit|ahrefsbot|semrushbot|gptbot|claudebot|petalbot|bytespider"
  + "|google-inspectiontool|googleother|adsbot|mediapartners-google|storebot|google-read-aloud|feedfetcher|apis-google|bingpreview|msnbot|yeti|seznambot|naverbot|twitterbot|linkedinbot|slackbot|telegrambot|discordbot|whatsapp|pinterestbot|redditbot|skypeuripreview|embedly"
  + "|siteauditbot|ahrefs|semrush|sitebulb|deepcrawl|lumar|botify|oncrawl|gtmetrix|pingdom|archive.org_bot|heritrix|perplexitybot|oai-searchbot|chatgpt-user|claude-user|claude-searchbot|amazonbot";
const esc = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// characters of visible text in a piece of HTML (an entity counts as one character)
export const textLen = (html) => [...String(html).replace(/<[^>]*>/g, "").replace(/&(?:[a-z]+|#\d+|#x[0-9a-f]+);/gi, "x").replace(/\s+/g, " ").trim()].length;

// A block the preview must not END on, because the reader would be left with an opening and no body: a heading, a line that is only bold (the pseudo-heading many articles use), a line that ends with a colon
// (it introduces a list or an example), or a picture on its own. The cut moves on to the next boundary instead.
const BOLD_ONLY = /^<p>\s*<strong>[^<]*<\/strong>\s*[:：]?\s*<\/p>$/, IMG_ONLY = /^<p>\s*(?:<img[^>]*>\s*)+<\/p>$/;
export const isOpener = (block) => /^<h[1-6][\s>]/.test(block) || BOLD_ONLY.test(block) || IMG_ONLY.test(block) || /[:：]\s*$/.test(String(block).replace(/<[^>]*>/g, "").trim());

/* The block boundary for the preview. `blocks` are the rendered body blocks. Returns { k, pct } (k blocks are shown, pct is their real share of the text, rounded) or null when the article is left whole. */
export function cutPoint(blocks, share = FREE_SHARE) {
  const lens = blocks.map(textLen), total = lens.reduce((a, b) => a + b, 0);
  if (blocks.length < 3 || total < MIN_GATED_CHARS) return null;
  const target = share * total;
  let best = null, cum = 0;
  for (let k = 1; k <= blocks.length - 1; k++) {
    cum += lens[k - 1];
    if (isOpener(blocks[k - 1])) continue;                                   // never end the preview on a heading, a bold-only line, a line ending with a colon or a lone picture
    if (cum < MIN_PREVIEW_CHARS) continue;                                   // a preview of one line is no preview
    const d = Math.abs(cum - target);
    if (!best || d < best.d) best = { k, d, cum };
    if (cum > target) break;                                                 // later cuts only get farther from the target
  }
  if (!best) return null;
  if (best.cum < MIN_PREVIEW_SHARE * total || best.cum > MAX_PREVIEW_SHARE * total || total - best.cum < MIN_LOCKED_SHARE * total) return null;
  return { k: best.k, pct: Math.min(99, Math.max(1, Math.round(100 * best.cum / total))) };
}


const CTA_MARK = "<!--tg-cta:v1-->", CTA_END = "<!--/tg-cta-->";
export const CTA_T = {
  th: "ลองบทเรียนนี้เลย ไม่ต้องสมัคร", en: "Try this lesson now, no sign-up needed", zh: "马上试试这节课，无需注册", ja: "このレッスンを今すぐ試す（登録不要）", ko: "지금 이 레슨을 체험해 보세요 (가입 필요 없음)",
  ru: "Попробуйте этот урок прямо сейчас, без регистрации", hi: "यह पाठ अभी आज़माएँ, साइन-अप की ज़रूरत नहीं", es: "Prueba esta lección ahora, sin registrarte", fr: "Essayez cette leçon maintenant, sans inscription",
  ar: "جرّب هذا الدرس الآن دون الحاجة إلى التسجيل", de: "Probiere diese Lektion jetzt aus, ganz ohne Anmeldung",
};
export const CTA_CSS = `.tg-cta{margin:26px 0;padding:16px 18px;border:1px solid #eadfd4;border-radius:14px;background:#fff7f1;text-align:center}.tg-cta a{display:inline-block;min-height:44px;box-sizing:border-box;padding:11px 18px;border-radius:12px;background:#b4492a;color:#fff;font-weight:700;font-size:16px;line-height:1.4;text-decoration:none}.tg-cta a:focus-visible{outline:3px solid #2a211b;outline-offset:3px}@media print{.tg-cta{display:none}}`;
export function ctaHtml(lang, href, where) {
  const esIntent = lang === "es" && Object.keys(ES_INTENT_CTA).some(slug => href.includes("utm_campaign="+encodeURIComponent(slug)+"&"));
  const frIntent = lang === "fr" && FR_PATHWAY_CTA.some(slug => href.includes("utm_campaign="+encodeURIComponent(slug)+"&"));
  const label = lang === "th" && href.endsWith("#pathway")
    ? "เปิดเส้นทางเรียนเปียโน เลือกแบบฝึกได้โดยไม่ต้องสมัคร"
    : esIntent && href.endsWith("#pathway") ? "Abre la ruta de aprendizaje: 3 actividades por navegador antes de registrarte"
    : frIntent && href.endsWith("#pathway") ? "Ouvrez le parcours d’apprentissage : 3 activités par navigateur avant de vous inscrire"
    : esIntent && href.includes("?song=scale&") ? "Practica la escala básica: 3 actividades por navegador antes de registrarte"
    : CTA_T[lang] || CTA_T.en;
  return `${CTA_MARK}<aside class="tg-cta" data-cta="${where}"><a href="${esc(href)}">${esc(label)}</a></aside>${CTA_END}`;
}
// everything an earlier build wrote: the old unlock card / cut, and an earlier CTA block
export const OLD_CUT = /<!--tg-cut:v\d+-->[\s\S]*?<div class="tg-locked"[^>]*>/;
const stripOld = (inner) => String(inner).replace(OLD_CUT, "").replace(/<\/div><!--\/tg-cut-->/, "").replace(/<!--tg-cta:v\d+-->[\s\S]*?<!--\/tg-cta-->\n?/g, "");
export const ungateInner = stripOld;

/* `tail` is everything of an article after the date line and the cover: the body blocks (one per line), then the related-articles list and the old call-to-action when there are any.
   Returns { html, gated (a mid-article block was placed), pct }. The text itself is never cut or hidden. */
export function ctaTail(tail, { lang, href }) {
  const t = stripOld(tail);
  const m = /<nav class="rel"|<p><a class="cta"/.exec(t);
  const bodyHtml = m ? t.slice(0, m.index) : t, rest = m ? t.slice(m.index) : "";
  const blocks = bodyHtml.split("\n").filter((b) => b.trim());
  const cp = cutPoint(blocks);
  const mid = cp ? blocks.slice(0, cp.k).join("\n") + "\n" + ctaHtml(lang, href, "mid") + "\n" + blocks.slice(cp.k).join("\n") : blocks.join("\n");
  return { html: mid + "\n" + ctaHtml(lang, href, "end") + "\n" + rest, gated: !!cp, pct: cp ? cp.pct : 0 };
}

/* A page rendered earlier, brought to the current state in place: { html, state: "cta" | "skipped", why }. */
export function patchArticle(html, { lang, href }) {
  const a = html.indexOf("<article>"), z = html.lastIndexOf("</article>");
  if (a < 0 || z < a) return { html, state: "skipped", why: "no <article>" };
  const inner = stripOld(html.slice(a + 9, z)), t = inner.indexOf("</time></p>");
  if (t < 0) return { html, state: "skipped", why: "no date line" };
  let s = t + "</time></p>".length;
  if (inner.startsWith("<img", s)) { const e = inner.indexOf(">", s); if (e < 0) return { html, state: "skipped", why: "unclosed cover image" }; s = e + 1; }
  const g = ctaTail(inner.slice(s), { lang, href });
  return { html: html.slice(0, a + 9) + inner.slice(0, s) + g.html + html.slice(z), state: "cta" };
}

/* FAQPage JSON-LD from the FAQ that is on the page. The FAQ is the part after an <h2>/<h3> whose text names it (FAQ / frequently asked / the same words in the other languages);
   a question is a bold-only line, its answer the plain lines up to the next bold-only line or heading. Leading "Q:" / "A:" style labels are dropped from the JSON-LD only. Returns null when there are fewer than 2 pairs. */
const FAQ_HEAD = /faq|frequently asked|คำถามที่พบบ่อย|常见问题|常見問題|よくある質問|자주 묻는|часто задаваем|частые вопросы|अक्सर पूछे|preguntas frecuentes|questions fréquentes|foire aux questions|الأسئلة الشائعة|أسئلة شائعة|häufig gestellte|häufige fragen/i;
const plain = (h) => String(h).replace(/<[^>]*>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/\s+/g, " ").trim();
const LABEL = /^\s*(?:Q|A|P|R|Q\.|A\.|ถาม|ตอบ|问|答|質問|回答|질문|답변|Вопрос|Ответ|प्रश्न|उत्तर|Pregunta|Respuesta|Question|Réponse|Reponse|Frage|Antwort|سؤال|جواب)\s*[:：.]\s*/i;
export function faqPairs(articleHtml) {
  const lines = String(articleHtml).split("\n"), out = [];
  let on = false, q = null, a = [];
  const flush = () => { if (q && a.length) out.push([q, a.join(" ")]); q = null; a = []; };
  for (const raw of lines) {
    const l = raw.trim();
    if (!l) continue;
    const h = /^<h([1-6])[\s>]/.exec(l);
    if (h) { flush(); on = FAQ_HEAD.test(plain(l)); continue; }
    if (!on) continue;
    if (/^<p>\s*<strong>[\s\S]*<\/strong>\s*<\/p>$/.test(l)) { flush(); q = plain(l).replace(LABEL, ""); continue; }
    if (/^<(nav|aside|div|!--)/.test(l)) { flush(); continue; }
    if (q && /^<p>/.test(l)) a.push(plain(l).replace(LABEL, ""));
  }
  flush();
  return out.filter(([x, y]) => x && y);
}
export function faqLd(articleHtml) {
  const pairs = faqPairs(articleHtml);
  if (pairs.length < 2) return null;
  return { "@type": "FAQPage", mainEntity: pairs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
}
