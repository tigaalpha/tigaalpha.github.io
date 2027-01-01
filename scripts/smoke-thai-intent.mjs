import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { articleHtml, indexHtml } from "./build-blog-pages.mjs";
import { INTENT_SLUGS, patchThaiIntent, stripThaiIntent, renderThaiIntentHub } from "./blog-th-intent.mjs";
const root = "https://www.tigaalpha.com";
const mark = /<!--tg-th-intent:v1-->[\s\S]*?<!--\/tg-th-intent-->/g;
for (const slug of INTENT_SLUGS) {
  const source = readFileSync(new URL("../blog/th/" + slug + ".html", import.meta.url), "utf8");
  const patch = patchThaiIntent(source, "th", slug);
  assert.equal(patch, source, slug + ": kept article current");
  assert.equal(patch.match(mark)?.length, 1, slug);
  assert.equal(patchThaiIntent(source, "en", slug), source);
  const post = { lang: "th", slug, published: true, category: "tips", title: "ทดสอบ", body: "เนื้อหาเดิมหนึ่งย่อหน้า\n\n## ฝึก\n\nทุกคนใช้แพ็กเกจพรีเมียมฟรี 7 วัน แล้วต่อเดือนละ 799 บาท", created_at: "2026-12-01T00:00:00Z" };
  const fresh = articleHtml(post, { th: post });
  assert.equal(fresh.match(mark)?.length, 1);
  assert.equal(patchThaiIntent(fresh, "th", slug), fresh);
  assert.ok(fresh.includes("เนื้อหาเดิมหนึ่งย่อหน้า"));
  assert.ok(fresh.includes("aid=th." + slug + "#pathway"));
  assert.ok(fresh.includes("/piano-course-online/#pricing"));
  assert.ok(!fresh.includes("ทุกคนใช้แพ็กเกจพรีเมียมฟรี 7 วัน"));
  assert.ok(!stripThaiIntent(fresh).includes("tg-th-intent"));
}
const hub = renderThaiIntentHub("th", 1, null);
assert.equal((hub.match(/\/blog\/th\//g) || []).length, 6);
assert.ok(indexHtml("th", []).includes(hub));
assert.ok(!indexHtml("en", []).includes(hub));
assert.equal(renderThaiIntentHub("th", 2, null), "");
assert.equal(renderThaiIntentHub("th", 1, "tips"), "");
for (const slug of INTENT_SLUGS) assert.ok(hub.includes(root + "/blog/th/" + slug + ".html"));
for (const path of ["learn-piano-online", "piano-course-online", "piano-teaching-online", "faq/en"]) {
  const html = readFileSync(new URL("../public/" + path + "/index.html", import.meta.url), "utf8");
  const ld = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  if (path === "faq/en") {
    assert.ok(!/Everyone gets 7 days|without limits/i.test(html));
    assert.ok(ld["@graph"].find(n => n["@type"] === "SoftwareApplication").offers.description.includes("Eligible new accounts"));
  } else {
    assert.ok(html.includes("3 ครั้งต่อเบราว์เซอร์"));
    assert.ok(html.includes("#pathway"));
    assert.ok(!html.includes("ทุกคนใช้แพ็กเกจพรีเมียม"));
    const ai = ld["@graph"].find(n => n["@id"]?.endsWith("#course-ai"));
    assert.equal(ai.offers.price, "799");
    assert.ok(ai.offers.description.includes("บัญชีใหม่ที่มีสิทธิ์"));
  }
}
console.log("smoke-thai-intent: 6 fresh/kept article conversion blocks, one Thai hub, 4 guide/FAQ offer checks OK");
