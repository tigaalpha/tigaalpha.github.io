// Regressions for preserving discovery when deduplicating static and live sitemaps.
import assert from "node:assert/strict";
import fs from "node:fs";
import { sitemapLangBuild } from "./blog-paths.mjs";
import { readStaticSitemapUrls } from "./blog-live.mjs";
const site = "https://www.tigaalpha.com";
const row = slug => ({slug,lang:"ja",published:true,created_at:"2026-12-01"});
const rows = ["file-post","live-post"].map(row);
const urls = xml => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
const staticUrls = new Set([site+"/blog/ja/file-post.html",site+"/blog/ja/"]);
const baseline = urls(sitemapLangBuild(rows,site,"ja").xml);
const partition = urls(sitemapLangBuild(rows,site,"ja",null,staticUrls).xml);
assert.deepEqual(partition,[site+"/blog/ja/live-post.html"]);
assert.deepEqual(new Set([...partition,...staticUrls]),new Set(baseline));
assert.equal(sitemapLangBuild(rows,site,"ja",null,staticUrls).dropped,0);
assert.deepEqual(readStaticSitemapUrls("/no-such-sitemap-manifest.json"),new Set());
for (const [path,question] of [
 ["learn-piano-online","เรียนเปียโนด้วยตัวเอง 7 วันแรก"],
 ["piano-course-online","ก่อนสมัครคอร์สสอนเปียโนออนไลน์"],
 ["piano-teaching-online","ครูเปียโนแบบไหนเหมาะ"],
 ["faq","สอนเปียโนด้วยแอปอย่าง TIGA ALPHA"]
]) {
 const h=fs.readFileSync(new URL("../public/"+path+"/index.html",import.meta.url),"utf8");
 const schema=JSON.parse(h.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
 const f=schema["@graph"].find(x=>x["@type"]==="FAQPage");
 const q=f.mainEntity.find(x=>x.name.startsWith(question));
 assert.ok(q && h.includes(q.name+"</") && h.includes(q.acceptedAnswer.text+"</p>"));
 assert.ok(h.includes("3 ครั้งต่อเบราว์เซอร์"));
}
console.log("SEO discovery: exact URL partition, missing-manifest fallback, four visible FAQ/schema disclosures passed");
