import assert from "node:assert/strict";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { articleHtml, indexHtml, patchLearningGuide } from "./build-blog-pages.mjs";
const site = "https://www.tigaalpha.com";
const cases = {
  "learn-piano-online-first-30-days": "learn-piano-online",
  "choose-piano-teacher-questions": "piano-teaching-online",
  "what-is-tiga-alpha": "piano-course-online",
  "best-piano-app-comparison": "piano-course-online",
  "tiga-alpha-start-piano-at-fifty": "learn-piano-online",
  "practice-15-minutes-5-methods": "learn-piano-online",
  "tiga-alpha-free-trial-subscription-music-apps": "piano-course-online",
  "tiga-alpha-online-trial-lesson-before-visiting-studio": "piano-course-online",
  "tiga-alpha-teacher-and-ai-homework-split": "piano-teaching-online",
  "tiga-alpha-touchscreen-piano-apps-how-far-practice": "piano-teaching-online",
};
const routes = [...new Set(Object.values(cases))];
const marker = /<!--tg-learning-guide:v1-->[\s\S]*?<!--\/tg-learning-guide-->/g;
const example = { lang: "th", published: true, title: "ตัวอย่าง", category: "tips", body: "เนื้อหาเดิม", created_at: "2026-12-01T00:00:00Z" };
const matches = (html, route) => html.includes(`href="${site}/${route}/"`);
for (const [slug, route] of Object.entries(cases)) {
  const post = { ...example, slug };
  const fresh = articleHtml(post, { th: post });
  const guides = fresh.match(marker);
  assert.equal(guides?.length, 1, slug);
  assert.ok(matches(guides[0], route), slug);
  assert.ok(fresh.includes("<p>เนื้อหาเดิม</p>"), slug);
  assert.equal(patchLearningGuide(fresh, "th", slug), fresh);
  assert.equal(patchLearningGuide(fresh, "en", slug), fresh);
  const file = new URL(`../blog/th/${slug}.html`, import.meta.url);
  // On-demand articles have no committed HTML; the fresh renderer above is their production path.
  if (!existsSync(file)) {
    assert.ok(["learn-piano-online-first-30-days", "choose-piano-teacher-questions", "what-is-tiga-alpha"].includes(slug), `missing kept article: ${slug}`);
    continue;
  }
  const existing = readFileSync(file, "utf8");
  const patched = patchLearningGuide(existing, "th", slug);
  assert.equal(patched.match(marker)?.length, 1, slug);
  assert.ok(matches(patched.match(marker)[0], route), slug);
  assert.equal(patched.replace(marker, ""), existing.replace(marker, ""), "existing page preserved");
  assert.equal(patchLearningGuide(patched, "th", slug), patched);
  if (process.argv.includes("--patch-kept")) writeFileSync(file, patched);
  else assert.equal(existing, patched, "committed article includes the guide");
}
const unselected = { ...example, slug: "unselected" };
assert.ok(!articleHtml(unselected, { th: unselected }).includes("tg-learning-guide"));
for (const route of routes) {
  assert.ok(matches(indexHtml("th", []), route));
  assert.ok(!matches(indexHtml("en", []), route));
  assert.ok(matches(readFileSync(new URL("../App.tsx", import.meta.url), "utf8"), route));
  assert.ok(matches(readFileSync(new URL("../index.template.html", import.meta.url), "utf8").split("<noscript>")[0], route));
}
console.log("smoke-learning-guides: 10 article links, Thai blog index and pathway links OK");
