#!/usr/bin/env node
/* verify-funnel.mjs — the D4 funnel events (owner 2026-11-30): article_view, lesson_start, lesson_complete, save_progress_click, sign_up, login, trial_start, purchase.
   Headless Chromium with window.gtag stubbed (nothing leaves the machine). What it proves: the real analytics.ts (bundled with esbuild, not a copy) sends the eight events in the order called, each with
   article_id from ?aid= (kept in sessionStorage for the tab), never with an e-mail or a name field, and sends NOTHING for a driven browser or a crawler UA; handoffUrl() puts the article id back on an e-mail
   link; a real committed blog page sends article_view once with article_id "<lang>.<slug>" for a person and nothing for Googlebot, and its "try this lesson" links carry the same id. The call sites are
   checked in the source (they cannot be driven headlessly: a real drill needs a microphone or MIDI, a real sign-in a mailbox). It does NOT say anything about what GA4 shows: that needs the owner's property.
     node scripts/verify-funnel.mjs */
import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import http from "node:http"; import { createRequire } from "node:module"; import { fileURLToPath } from "node:url";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), require = createRequire(import.meta.url);
let pass = 0, fail = 0; const ok = (c, m) => { if (c) { pass++; console.log("  ✓", m); } else { fail++; console.log("  ✗ FAIL:", m); } };
const esbuild = require(path.join(ROOT, "node_modules/esbuild")); const { chromium } = require("playwright");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "funnel-"));
fs.writeFileSync(path.join(tmp, "entry.ts"), `import * as A from ${JSON.stringify(path.join(ROOT, "analytics.ts"))}; import { handoffUrl } from ${JSON.stringify(path.join(ROOT, "local-identity.ts"))}; (window as any).__an = { ...A, handoffUrl };`);
await esbuild.build({ entryPoints: [path.join(tmp, "entry.ts")], bundle: true, format: "iife", outfile: path.join(tmp, "an.js"), define: { "import.meta.env": "{}" }, logLevel: "silent" });
const NAMES = ["article_view", "lesson_start", "lesson_complete", "save_progress_click", "sign_up", "login", "trial_start", "purchase"];
const server = http.createServer((q, s) => {
  const u = decodeURIComponent(q.url.split("?")[0]);
  const f = u === "/" ? path.join(tmp, "page.html") : u === "/an.js" ? path.join(tmp, "an.js") : u.startsWith("/blog/") ? path.join(ROOT, u) : null;
  if (f && fs.existsSync(f)) { s.writeHead(200, { "content-type": f.endsWith(".js") ? "text/javascript" : "text/html; charset=utf-8" }); s.end(fs.readFileSync(f)); } else { s.writeHead(404); s.end(); }
});
fs.writeFileSync(path.join(tmp, "page.html"), `<!doctype html><meta charset=utf-8><title>t</title><script src="/an.js"></script>`);
await new Promise((r) => server.listen(0, "127.0.0.1", r)); const ORIGIN = "http://127.0.0.1:" + server.address().port;
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || (fs.existsSync("/opt/pw-browsers/chromium") ? "/opt/pw-browsers/chromium" : undefined) });
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36", BOTUA = "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";
async function ctxFor(ua, human = true) {
  const ctx = await browser.newContext({ userAgent: ua });
  await ctx.addInitScript((h) => { window.__ev = []; window.gtag = function () { const a = [...arguments]; if (a[0] === "event") window.__ev.push([a[1], a[2] || {}]); }; if (h) { try { Object.defineProperty(navigator, "webdriver", { get: () => false }); } catch (e) {} } }, human);
  return ctx;
}
console.log("analytics.ts");
{
  const ctx = await ctxFor(UA), page = await ctx.newPage(); const errs = []; page.on("pageerror", (e) => errs.push(e.message));
  await page.goto(ORIGIN + "/?aid=en.piano-posture&utm_source=blog&utm_medium=seo&utm_campaign=piano-posture");
  const ev = await page.evaluate((names) => { const A = window.__an; for (const n of names) A.track(n, n === "purchase" ? { value: 799, currency: "THB" } : n === "sign_up" || n === "login" || n === "trial_start" ? { method: "email_link" } : {}); return window.__ev; }, NAMES);
  ok(ev.map((e) => e[0]).join() === NAMES.join(), "the eight events leave in the order they are called");
  ok(ev.every((e) => e[1].article_id === "en.piano-posture"), "every one carries article_id from ?aid=");
  ok(ev.find((e) => e[0] === "purchase")[1].value === 799 && ev.find((e) => e[0] === "purchase")[1].currency === "THB", "purchase carries value and currency");
  ok(!/@/.test(JSON.stringify(ev)), "no '@' anywhere in what was sent");
  const dirty = await page.evaluate(() => { window.__ev.length = 0; window.__an.track("sign_up", { method: "google", email: "a@b.co", full_name: "Somchai", note: "me@x.com", phone: "081" }); return window.__ev[0][1]; });
  ok(!("email" in dirty) && !("full_name" in dirty) && !("phone" in dirty) && !("note" in dirty) && dirty.method === "google", "a name, an e-mail, a phone or an address-like string is dropped");
  await page.goto(ORIGIN + "/");   // a later page of the same tab: no ?aid=, the tab still knows
  const later = await page.evaluate(() => { window.__an.track("login", { method: "password" }); return [window.__ev[0][1].article_id, window.__an.handoffUrl("https://www.tigaalpha.com/", { via: "mail" })]; });
  ok(later[0] === "en.piano-posture", "the article id is kept for the tab (sessionStorage)");
  ok(new URL(later[1]).searchParams.get("aid") === "en.piano-posture", "handoffUrl puts it on an e-mail link, so another browser keeps it");
  ok(errs.length === 0, "no page errors" + (errs.length ? ": " + errs[0] : ""));
  await ctx.close();
  const c2 = await ctxFor(UA), p2 = await c2.newPage(); await p2.goto(ORIGIN + "/");
  const none = await p2.evaluate(() => { window.__an.track("lesson_start", { kind: "drill" }); return window.__ev[0][1]; });
  ok(!("article_id" in none), "no ?aid= ever: no article_id is invented");
  const bad = await (async () => { await p2.goto(ORIGIN + "/?aid=" + encodeURIComponent("x@y.com")); return p2.evaluate(() => { window.__an.track("lesson_start", {}); return window.__ev[0][1]; }); })();
  ok(!("article_id" in bad), "an ?aid= with an '@' or odd characters is ignored");
  await c2.close();
  for (const [label, ua, human] of [["a driven browser (navigator.webdriver)", UA, false], ["Googlebot", BOTUA, true]]) {
    const c = await ctxFor(ua, human), p = await c.newPage(); await p.goto(ORIGIN + "/?aid=en.piano-posture");
    const n = await p.evaluate((names) => { for (const x of names) window.__an.track(x, {}); return window.__ev.length; }, NAMES);
    ok(n === 0, label + ": no event at all (" + n + ")"); await c.close();
  }
}
console.log("a committed blog page");
{
  const dir = path.join(ROOT, "blog/en"), f = fs.readdirSync(dir).filter((x) => x.endsWith(".html") && x !== "index.html").find((x) => fs.readFileSync(path.join(dir, x), "utf8").includes("blog_hit"));
  const slug = f.slice(0, -5);
  const c = await ctxFor(UA), p = await c.newPage(); const errs = []; p.on("pageerror", (e) => errs.push(e.message));
  await p.route("**/rest/v1/rpc/**", (r) => r.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: "1" }));
  await p.goto(ORIGIN + "/blog/en/" + f); await p.waitForTimeout(700);
  const ev = await p.evaluate(() => window.__ev.filter((e) => e[0] === "article_view"));
  ok(ev.length === 1 && ev[0][1].article_id === "en." + slug && ev[0][1].lang === "en", "article_view fires once with article_id en." + slug);
  const hrefs = await p.$$eval(".tg-cta a", (as) => as.map((a) => a.getAttribute("href")));
  ok(hrefs.length === 2 && hrefs.every((h) => new URL(h).searchParams.get("aid") === "en." + slug), "both 'try this lesson' links carry the same aid");
  ok(errs.length === 0, "no page errors"); await c.close();
  const cb = await ctxFor(BOTUA), pb = await cb.newPage(); await pb.route("**/rest/v1/rpc/**", (r) => r.fulfill({ status: 200, body: "1" }));
  await pb.goto(ORIGIN + "/blog/en/" + f); await pb.waitForTimeout(500);
  ok((await pb.evaluate(() => window.__ev.length)) === 0, "Googlebot: no event from the blog page"); await cb.close();
}
console.log("call sites in the source");
{
  const src = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
  ok(/trackEvent\("lesson_start"/.test(src("use-practice-mode.ts")) && /trackEvent\("lesson_complete"/.test(src("use-practice-mode.ts")), "lesson_start / lesson_complete are sent by the practice engine (use-practice-mode.ts)");
  ok(/trackEvent\("lesson_start"/.test(src("use-play-along.ts")) && /trackEvent\("lesson_complete"/.test(src("use-play-along.ts")), "lesson_start / lesson_complete are also sent when a song run starts and finishes (use-play-along.ts)");
  ok(/trackEvent\("save_progress_click"/.test(src("App.tsx")) && /trackEvent\("sign_up"/.test(src("App.tsx")) && /trackEvent\("trial_start"/.test(src("App.tsx")) && /trackEvent\("login"/.test(src("App.tsx")), "save_progress_click, sign_up, trial_start and login are sent from App.tsx");
  ok(/trackEvent\("purchase"/.test(src("use-payment.ts")), "purchase is sent from use-payment.ts");
  ok(/authViaNow\(\) === "password"/.test(src("App.tsx")) && /markAuthVia\("password"\)/.test(src("app-shell.tsx")) && /"email_code"/.test(src("otp-code.tsx")), "sign_up.method is google | email_link | email_code | password");
}
await browser.close(); server.close(); fs.rmSync(tmp, { recursive: true, force: true });
console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
