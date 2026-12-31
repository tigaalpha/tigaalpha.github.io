// Scoped regression checks for Thai tool/guide discovery. No network or DB calls.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { renderThaiPracticeDiscovery, patchThaiPracticeDiscovery, stripThaiPracticeDiscovery } from "./blog-th-practice-discovery.mjs";
import { renderThaiSongPractice } from "./thai-song-practice.mjs";
import { articleHtml } from "./build-blog-pages.mjs";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const site = "https://www.tigaalpha.com";
const read = p => fs.readFileSync(path.join(root, p), "utf8");
const checkLinks = (html, links) => {
  for (const link of links) assert.equal(html.split('href="' + link + '"').length - 1, 1, link);
};
const best = "best-piano-app-comparison";
const scale = "scale-practice-purpose-routine";
const accent = "tiga-alpha-scale-accent-rotation-practice";
const guideTargets = ["microphone-vs-midi-how-an-app-hears-piano", "wired-usb-and-wireless-midi-connection", "tiga-alpha-touchscreen-piano-apps-how-far-practice"].map(s => site + "/blog/th/" + s + ".html");
const scaleTarget = site + "/songs/th/scale.html";
const sample = "<html><article><p>Existing body</p><a href=\"/?song=scale\">CTA</a></article></html>";
for (const slug of [best,scale,accent]) {
  const expected = renderThaiPracticeDiscovery("th",slug,site);
  const patched = patchThaiPracticeDiscovery(sample,"th",slug,site);
  assert.ok(patched.includes(expected));
  assert.equal(stripThaiPracticeDiscovery(patched), sample);
  assert.equal(patchThaiPracticeDiscovery(patched,"th",slug,site), patched);
  checkLinks(expected, slug === best ? guideTargets : [scaleTarget]);
  assert.equal((expected.match(/<a href=/g) || []).length, slug === best ? 3 : 1);
  const fixture = {slug,lang:"th",title:"Smoke",body:"Test paragraph.",category:"tips",created_at:"2026-12-31",updated_at:"2026-12-31"};
  const fresh = articleHtml(fixture, []);
  assert.ok(fresh.includes(expected), slug + " fresh generation");
  assert.equal((fresh.match(/<!--tg-th-practice-discovery:v1-->/g)||[]).length,1);
  assert.equal(patchThaiPracticeDiscovery(sample,"en",slug,site), sample);
}
for (const slug of ["what-is-tiga-alpha","adult-beginner-piano-first-weeks","canon_d"]) assert.equal(patchThaiPracticeDiscovery(sample,"th",slug,site),sample);
for (const slug of [best,accent]) {
  const html = read("blog/th/" + slug + ".html");
  assert.ok(html.includes(renderThaiPracticeDiscovery("th",slug,site)), slug + " kept HTML");
  assert.equal((html.match(/<!--tg-th-practice-discovery:v1-->/g)||[]).length,1);
}
const learning = read("public/learn-piano-online/index.html");
checkLinks(learning,["practice-15-minutes-5-methods","learn-piano-online-first-30-days","wired-usb-and-wireless-midi-connection"].map(s => "/blog/th/" + s + ".html"));
assert.ok(learning.includes('"dateModified":"2027-01-01"'));
const song = read("songs/th/scale.html");
assert.ok(song.includes(renderThaiSongPractice("th","scale",site)));
assert.ok(song.includes('href="' + site + '/?song=scale&amp;utm_source=songpage&amp;utm_medium=organic&amp;utm_campaign=th"'));
assert.ok(song.includes('rel="canonical" href="' + scaleTarget + '"'));
assert.equal((song.match(/class="song-practice"/g)||[]).length,1);
assert.ok(song.includes("3 ครั้งต่อเบราว์เซอร์"));
assert.equal(renderThaiSongPractice("en","scale",site),"");
assert.ok(read("sitemap-pages.xml").includes("<loc>" + site + "/learn-piano-online/</loc><lastmod>2027-01-01</lastmod>"));
console.log("Thai discovery pilot: three article targets, existing learning guide and scale page, unchanged controls.");
