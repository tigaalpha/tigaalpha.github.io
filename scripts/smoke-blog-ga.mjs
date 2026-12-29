#!/usr/bin/env node
/* smoke-blog-ga.mjs — blog listing and article HTML carry the same GA4 snippet as / and /landing/.
   Checks the generator (indexHtml / articleHtml), the in-place patch for a kept page, and every committed blog/*.html.
   No network. Does not open a browser and does not say what Google records.
     node scripts/smoke-blog-ga.mjs */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log("  ✓", m); } else { fail++; console.log("  ✗ FAIL:", m); } };

const { BLOG_GA, withBlogGa, indexHtml, articleHtml } = await import(pathToFileURL(path.join(ROOT, "scripts/build-blog-pages.mjs")).href);
const ID = "G-5JW3ZGS88V";
const SRC = `https://www.googletagmanager.com/gtag/js?id=${ID}`;

function gaOk(html, label) {
  const srcs = [...html.matchAll(/<script[^>]+src=["']([^"']+)["']/g)].map((m) => m[1]);
  const gtagSrc = srcs.filter((s) => s.includes("googletagmanager.com/gtag/js"));
  const gaJs = srcs.filter((s) => s === "/ga.js" || s.endsWith("/ga.js"));
  ok(html.includes(SRC), label + ": gtag.js URL carries " + ID);
  ok(html.includes(`gtag('config', '${ID}'`), label + ": config call carries " + ID);
  ok((html.match(new RegExp(ID, "g")) || []).length === 2, label + ": " + ID + " appears twice, as on / and /landing/ (script URL and config)");
  ok(gtagSrc.length === 1 && gtagSrc[0] === SRC, label + ": one gtag.js script");
  ok(gaJs.length === 1, label + ": one /ga.js");
  ok(html.includes("function gtag(){dataLayer.push(arguments);}"), label + ": inline gtag stub");
  ok(html.indexOf(SRC) < html.indexOf('<script src="/ga.js" defer></script>'), label + ": gtag.js is before /ga.js, so ga.js does not load it again");
  ok(/<link rel="canonical" href="https:\/\/www\.tigaalpha\.com\/blog\//.test(html), label + ": canonical still points at the blog URL");
}

console.log("generator");
{
  const post = { lang: "th", slug: "ga-check", category: "tips", title: "หัวข้อ", excerpt: "x", body: "ย่อหน้าหนึ่ง", published: true, created_at: "2026-10-01T00:00:00Z", updated_at: "2026-10-01T00:00:00Z" };
  const article = articleHtml(post, { th: post }, []);
  const index = indexHtml("en", [{ ...post, lang: "en", slug: "ga-check", title: "Title" }], 1);
  gaOk(article, "articleHtml th");
  gaOk(index, "indexHtml en");
  ok(article.includes('rel="canonical" href="https://www.tigaalpha.com/blog/th/ga-check.html"'), "article canonical unchanged");
  ok(index.includes('rel="canonical" href="https://www.tigaalpha.com/blog/en/"'), "index canonical unchanged");
  const kept = '<html><head><link rel="canonical" href="https://www.tigaalpha.com/blog/th/old.html"><script src="/ga.js" defer></script></head><body>keep me</body></html>';
  const once = withBlogGa(kept);
  ok(once.includes("keep me") && once.includes('href="https://www.tigaalpha.com/blog/th/old.html"'), "withBlogGa keeps the body and the canonical");
  ok(withBlogGa(once) === once, "withBlogGa is idempotent");
  ok(withBlogGa(article) === article, "a freshly written article is not given a second snippet");
  ok(BLOG_GA.includes(ID) && BLOG_GA.includes("consent"), "BLOG_GA is the Consent Mode snippet");
}

console.log("committed blog HTML");
{
  const root = path.join(ROOT, "blog");
  let n = 0, bad = [];
  const walk = (dir) => {
    for (const name of fs.readdirSync(dir)) {
      const fp = path.join(dir, name);
      const st = fs.statSync(fp);
      if (st.isDirectory()) walk(fp);
      else if (name.endsWith(".html")) {
        n++;
        const html = fs.readFileSync(fp, "utf8");
        const ids = (html.match(new RegExp(ID, "g")) || []).length;
        const gtag = (html.match(/googletagmanager\.com\/gtag\/js\?id=G-5JW3ZGS88V/g) || []).length;
        const ga = (html.match(/<script src="\/ga\.js" defer><\/script>/g) || []).length;
        if (ids !== 2 || gtag !== 1 || ga !== 1 || !html.includes(`gtag('config', '${ID}'`)) bad.push(path.relative(ROOT, fp) + ` id=${ids} gtag=${gtag} ga=${ga}`);
      }
    }
  };
  walk(root);
  ok(n > 1000, "scanned " + n + " blog HTML files");
  ok(bad.length === 0, bad.length ? "pages missing a single GA4 snippet: " + bad.slice(0, 8).join("; ") : "every committed blog HTML file has one gtag.js load, one config, and one /ga.js");
}

console.log(fail ? `\n${fail} FAIL, ${pass} pass` : `\n${pass} pass`);
process.exit(fail ? 1 : 0);
