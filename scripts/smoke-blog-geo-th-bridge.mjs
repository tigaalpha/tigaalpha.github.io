import assert from "node:assert/strict";
import fs from "node:fs";
import { GEO_BING_LINK_PAIRS, GEO_TH_SLUGS, GEO_FOREIGN_PATHS, GEO_GOOGLE_AI_PAIRS, patchGeoThBridge, stripGeoThBridge } from "./blog-geo-th-bridge.mjs";
import { articleHtml } from "./build-blog-pages.mjs";
const site = "https://www.tigaalpha.com";
const marker = "<!--tg-geo-th:v1-->";
const fixture = { lang: "th", published: true, title: "ตัวอย่าง", category: "tips", body: "เนื้อหาต้นฉบับ\n\n## ส่วนอธิบาย\n\nคำอธิบายเดิม", created_at: "2026-12-01T00:00:00Z" };
for (const slug of GEO_TH_SLUGS) {
  const p = {...fixture,slug};
  const h = articleHtml(p,{th:p});
  assert.equal(h.split(marker).length,2,slug);
  assert.ok(h.includes('href="'+site+'/?aid=th.'+slug+'"'));
  assert.ok(h.includes("เนื้อหาต้นฉบับ") && h.includes("คำอธิบายเดิม"));
  assert.ok(h.indexOf(marker) < h.indexOf('class="tg-locked"') || !h.includes('class="tg-locked"'));
  assert.equal(patchGeoThBridge(h,"th",slug),h);
  assert.ok(!stripGeoThBridge(h).includes(marker));
}
for (const slug of GEO_GOOGLE_AI_PAIRS) {
  const th = {...fixture,slug};
  const en = {...th,lang:"en",title:"Example"};
  const h = articleHtml(th,{th,en});
  assert.equal(h.split(marker).length,2,slug);
  assert.ok(h.includes('<link rel="alternate" hreflang="en" href="'+site+'/blog/en/'+slug+'.html">'));
  assert.ok(h.includes('<a lang="en" hreflang="en" href="'+site+'/blog/en/'+slug+'.html">'));
  assert.ok(h.includes("เนื้อหาต้นฉบับ") && h.includes("คำอธิบายเดิม"));
  assert.equal(patchGeoThBridge(h,"th",slug),h);
  const withoutEn = articleHtml(th,{th});
  assert.ok(withoutEn.includes('<link rel="alternate" hreflang="en" href="'+site+'/blog/en/'+slug+'.html">'));
  assert.equal(patchGeoThBridge(withoutEn,"th",slug),withoutEn);
  assert.equal(patchGeoThBridge(h,"fr",slug),h);
}
for (const path of GEO_FOREIGN_PATHS) {
  const [lang,slug] = path.split("/");
  const file = new URL("../blog/"+path+".html",import.meta.url);
  // These two verified equivalents are served on demand, not committed as static files.
  const runtimeOnly = /^(ar|fr)\/fixed-do-movable-do-solfege-difference-(ar|fr)$/.test(path);
  if (runtimeOnly && !fs.existsSync(file)) {
    const th = {...fixture,slug:"fixed-do-movable-do-solfege-difference"};
    const post = {...th,lang,slug};
    const h = articleHtml(post,{th,[lang]:post});
    assert.equal(h.split(marker).length,2,path);
    assert.equal(h.match(/<link rel="alternate" hreflang="th"[^>]*>/g)?.length,1,path);
    assert.ok(h.includes('href="'+site+'/blog/th/'+th.slug+'.html"'));
    assert.equal(patchGeoThBridge(h,lang,slug),h);
    continue;
  }
  const h = fs.readFileSync(file,"utf8");
  const out = patchGeoThBridge(h,lang,slug);
  assert.equal(out.split(marker).length,2,path);
  assert.equal(out.match(/<link rel="alternate" hreflang="th"[^>]*>/g)?.length,1,path);
  assert.match(out, /<a lang="th" hreflang="th" href="https:\/\/www\.tigaalpha\.com\/blog\/th\/[^"]+">/);
  assert.equal(patchGeoThBridge(out,lang,slug),out);
  if (process.argv.includes("--patch-kept")) fs.writeFileSync(file,out);
  else assert.equal(out,h);
}
for (const [path,thSlug] of GEO_BING_LINK_PAIRS) {
  const [lang,slug] = path.split("/");
  const th = {...fixture,slug:thSlug};
  const other = {...fixture,lang,slug};
  const thai = articleHtml(th,{th});
  assert.ok(thai.includes(site+"/blog/"+path+".html"),path);
  assert.equal(patchGeoThBridge(thai,"th",thSlug),thai);
  const generated = articleHtml(other,{[lang]:other});
  assert.ok(generated.includes(site+"/blog/th/"+thSlug+".html"),path);
  assert.equal(patchGeoThBridge(generated,lang,slug),generated);
  const file=new URL("../blog/"+path+".html",import.meta.url);
  if(fs.existsSync(file)){
    const kept=fs.readFileSync(file,"utf8");
    assert.equal(patchGeoThBridge(kept,lang,slug),kept,path);
  }
}
assert.ok(!articleHtml({...fixture,slug:"irrelevant"},{}).includes(marker));
const adult = articleHtml({...fixture,slug:"adult-beginner-piano-first-weeks"},{});
const month = articleHtml({...fixture,slug:"learn-piano-online-first-30-days"},{});
assert.ok(adult.includes("ผู้ใหญ่เริ่มเรียนเปียโนอย่างไร ถ้าไม่มีพื้นฐาน"));
assert.ok(adult.includes("tiga-alpha-start-piano-at-fifty.html"));
assert.ok(month.includes("เรียนเปียโนด้วยตัวเอง 30 วันแรก ควรฝึกอะไรบ้าง"));
assert.ok(month.includes("adult-first-month-piano-goals.html"));
assert.equal(month.split('href="'+site+'/learn-piano-online/"').length,2,"existing guide appears once");
assert.ok(!month.includes("/null/"));
assert.ok(!articleHtml({...fixture,lang:"en",slug:"adult-beginner-piano-first-weeks"},{}).includes(marker));
console.log(`GEO Thai bridge: ${GEO_TH_SLUGS.length} Thai summaries, ${GEO_GOOGLE_AI_PAIRS.length} Google AI pairs, and ${GEO_FOREIGN_PATHS.length} exact foreign pages passed`);
