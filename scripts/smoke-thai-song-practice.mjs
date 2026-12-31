// Verify the exact eleven approved Thai pilot pages after building; no network or DB calls.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { THAI_SONG_PRACTICE as practice, renderThaiSongPractice as render } from "./thai-song-practice.mjs";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const site = "https://www.tigaalpha.com";
const expected = ["scale","canon_d","prelude_c","turkish_march","moonlight","c_schumann_was_weinst_du_blumlein","hensel_das_heimweh","mendelssohn_venetian_gondola_song_30_6","tarrega_lagrima_prelude","gymnopedie","twinkle"];
const read = (lang, slug) => fs.readFileSync(path.join(root, "songs", lang, slug + ".html"), "utf8");
const blocks = new Set();
assert.deepEqual(Object.keys(practice).sort(), [...expected].sort());
for (const slug of expected) {
  const entry = practice[slug];
  const block = render("th", slug, site);
  assert.ok(block.includes('class="song-practice"'));
  assert.equal(entry.steps.length, 3);
  assert.ok(block.includes('href="' + site + entry.guide + '"'));
  assert.equal((block.match(/<a href=/g) || []).length, 1);
  assert.equal((block.match(/<li>/g) || []).length, 3);
  if (slug === "scale") assert.ok(block.includes("3 ครั้งต่อเบราว์เซอร์") && block.includes("ไม่ใช่การเล่นฟรีไม่จำกัด"));
  assert.ok(!blocks.has(block)); blocks.add(block);
  const html = read("th", slug);
  assert.ok(html.includes(block), slug + " generated advice");
  assert.equal((html.match(/class="song-practice"/g) || []).length, 1);
  assert.ok(html.includes('rel="canonical" href="' + site + '/songs/th/' + slug + '.html"'));
  for (const [lang, hreflang] of [["th", "th"], ["en", "en"], ["zh", "zh-Hans"], ["en", "x-default"]]) {
    assert.ok(html.includes('rel="alternate" hreflang="' + hreflang + '" href="' + site + '/songs/' + lang + '/' + slug + '.html"'));
  }
  const id = slug === "gymnopedie" ? encodeURIComponent("gymnopedié") : slug;
  assert.ok(html.includes('/?song=' + id + '&amp;utm_source=songpage&amp;utm_medium=organic&amp;utm_campaign=th'));
  for (const lang of ["en", "zh"]) {
    assert.equal(render(lang, slug, site), "");
    assert.ok(!read(lang, slug).includes('class="song-practice"'));
  }
}
assert.equal(new Set(Object.values(practice).map(x => x.goal)).size, 11);
assert.equal(new Set(Object.values(practice).map(x => x.guide)).size, 11);
for (const slug of ["minuet_g", "home_road"]) {
  assert.equal(render("th", slug, site), "");
  assert.ok(!read("th", slug).includes('class="song-practice"'));
}
const actual = fs.readdirSync(path.join(root, "songs/th")).filter(file => file.endsWith(".html") && fs.readFileSync(path.join(root, "songs/th", file), "utf8").includes('class="song-practice"')).map(file => file.slice(0, -5));
assert.deepEqual(actual.sort(), [...expected].sort());
console.log("Thai song practice pilot: eleven distinct pages, exact guide links, canonical/hreflang/player URLs and unchanged controls.");
