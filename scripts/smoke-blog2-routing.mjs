#!/usr/bin/env node
/* smoke-blog2-routing.mjs — the two-project blog routing (scripts/blog-sources.mjs, blog-live.mjs, blog2-admin.mjs, blog-translation-insert.mjs, AdminBlog.tsx). No network: every fetch is a fake.
     node scripts/smoke-blog2-routing.mjs */
import fs from "node:fs"; import os from "node:os"; import path from "node:path";
import { spawnSync } from "node:child_process"; import { fileURLToPath, pathToFileURL } from "node:url";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OLD = "https://gsaqgbracxnucdmtmcxz.supabase.co", NEW = "https://fqbcibccgseizktjacgm.supabase.co", NEWKEY = "sb_publishable_test", SVC = "new-service-role-secret-0000000000";
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log("  ok  " + m); } else { fail++; console.log("  ✗ FAIL: " + m); } };
const SRC_ENV = ["BLOG2_SUPABASE_URL", "BLOG2_SUPABASE_ANON_KEY", "BLOG2_SUPABASE_SERVICE_ROLE_KEY", "VITE_BLOG2_SUPABASE_URL", "VITE_BLOG2_SUPABASE_ANON_KEY", "VITE_BLOG_WRITE_TARGET", "BLOG_WRITE_TARGET", "BLOG_SUPABASE_URL", "BLOG_SUPABASE_ANON_KEY"];
const setEnv = (e) => { for (const k of SRC_ENV) delete process.env[k]; Object.assign(process.env, e); };
// BLOG2_RETIRED: "0" wakes the dormant two-project routing so its logic stays tested; without it everything is the old project (owner 2026-12-13)
const CFG_ON = { BLOG2_RETIRED: "0", BLOG2_SUPABASE_URL: NEW, BLOG2_SUPABASE_ANON_KEY: NEWKEY };
const SW_ON = { ...CFG_ON, BLOG_WRITE_TARGET: "new", BLOG2_SUPABASE_SERVICE_ROLE_KEY: SVC };

// fake database: old holds th/a, th/b (old text), en/a ; new holds th/b (new text, same address as old), th/c, th/d(draft)
const row = (p, lang, slug, from, extra = {}) => ({ id: from + "-" + lang + "-" + slug, lang, slug, title: from + " " + slug, excerpt: "", category: "tips", created_at: p, updated_at: p, published: true, body: "x", cover_url: null, ...extra });
const DB = {
  [OLD]: [row("2026-11-01T00:00:00Z", "th", "a", "old"), row("2026-11-03T00:00:00Z", "th", "b", "old"), row("2026-11-02T00:00:00Z", "en", "a", "old")],
  [NEW]: [row("2026-12-05T00:00:00Z", "th", "b", "new"), row("2026-12-06T00:00:00Z", "th", "c", "new"), row("2026-12-06T01:00:00Z", "th", "d", "new", { published: false })],
};
function fakeFetch(log, opts = {}) {
  return async (url, init = {}) => {
    const u = new URL(url), base = u.origin, method = (init.method || "GET").toUpperCase();
    log.push({ base, method, path: u.pathname, key: (init.headers && (init.headers.apikey || init.headers.Authorization)) || "" });
    const res = (status, body, headers = {}) => ({ ok: status >= 200 && status < 300, status, headers: { get: (k) => headers[k.toLowerCase()] || null }, json: async () => body, text: async () => JSON.stringify(body) });
    if (base === NEW && opts.newDown) return res(503, { message: "down" });
    if (base === OLD && opts.oldDown) return res(402, { message: "restricted" });
    if (u.pathname === "/auth/v1/user") return res(200, { id: "11111111-1111-4111-8111-111111111111" });
    if (u.pathname === "/rest/v1/rpc/is_top_admin") return res(200, opts.admin === false ? false : true);
    if (u.pathname !== "/rest/v1/blog_posts") return res(404, {});
    if (method === "POST") { const b = JSON.parse(init.body); return res(201, [{ id: "22222222-2222-4222-8222-222222222222", ...b }]); }
    if (method === "PATCH") return res(200, [{ id: u.searchParams.get("id").slice(3), ...JSON.parse(init.body) }]);
    let rows = (DB[base] || []).filter((r) => u.searchParams.get("published") !== "eq.true" || r.published);
    const eq = (k) => { const v = u.searchParams.get(k); return v && v.startsWith("eq.") ? v.slice(3) : null; };
    if (eq("lang")) rows = rows.filter((r) => r.lang === eq("lang"));
    if (eq("slug")) rows = rows.filter((r) => r.slug === eq("slug"));
    const ne = (k) => { const v = u.searchParams.get(k); return v && v.startsWith("neq.") ? v.slice(4) : null; };
    if (ne("slug")) rows = rows.filter((r) => r.slug !== ne("slug"));
    if (eq("category")) rows = rows.filter((r) => r.category === eq("category"));
    if (ne("category")) rows = rows.filter((r) => r.category !== ne("category"));
    const inn = u.searchParams.get("slug"); if (inn && inn.startsWith("in.(")) { const set = inn.slice(4, -1).split(","); rows = rows.filter((r) => set.includes(r.slug)); }
    return res(200, rows);
  };
}
const hits = (log, base) => log.filter((l) => l.base === base);
const imp = (n) => import(pathToFileURL(path.join(ROOT, "scripts", n)).href + "?t=" + Math.random());

// ── 1. pure rules ──
console.log("blog-sources");
{
  const S = await imp("blog-sources.mjs");
  ok(S.blog2Config({}, OLD) === null, "nothing set → new project not configured");
  ok(S.blog2Config({ BLOG2_SUPABASE_URL: NEW }, OLD) === null, "URL without key → not configured");
  ok(S.blog2Config({ BLOG2_RETIRED: "0", VITE_BLOG2_SUPABASE_URL: NEW, VITE_BLOG2_SUPABASE_ANON_KEY: "k" }, OLD) !== null, "VITE_ spelling accepted");
  // owner 2026-12-13: ONE Supabase project. With the variables still set (as they are on Vercel) and no explicit override, nothing reads or writes the second project
  ok(S.blog2Config({ VITE_BLOG2_SUPABASE_URL: NEW, VITE_BLOG2_SUPABASE_ANON_KEY: "k", BLOG2_SUPABASE_URL: NEW, BLOG2_SUPABASE_ANON_KEY: "k" }, OLD) === null
    && S.blog2ServiceConfig({ BLOG2_SUPABASE_URL: NEW, BLOG2_SUPABASE_SERVICE_ROLE_KEY: SVC, BLOG_WRITE_TARGET: "new" }, OLD) === null, "retired: the second project is neither read nor written while its variables are still set");
  ok(S.blog2Config({ BLOG2_SUPABASE_URL: OLD, BLOG2_SUPABASE_ANON_KEY: "k" }, OLD) === null, "the same project as the old one → not configured");
  ok(S.blog2Config({ BLOG2_SUPABASE_URL: "http://evil.example", BLOG2_SUPABASE_ANON_KEY: "k" }, OLD) === null, "a non-supabase / non-https URL is refused");
  ok(S.blogWriteTarget({}) === "old" && S.blogWriteTarget({ BLOG_WRITE_TARGET: "yes" }) === "old" && S.blogWriteTarget({ BLOG_WRITE_TARGET: "new" }) === "new", "write target is new only for the exact value new");
  ok(S.blog2ServiceConfig({ ...CFG_ON }, OLD) === null && S.blog2ServiceConfig({ ...SW_ON }, OLD).serviceKey === SVC, "service config needs the service key (the anon key is not enough)");
  const m = S.mergeBlogRows(DB[OLD].filter((r) => r.lang === "th"), DB[NEW]);
  ok(m.length === 4 && m.filter((r) => r.slug === "b").length === 1 && m.find((r) => r.slug === "b").id.startsWith("old-"), "merge: deduped by lang+slug, the old row wins");
  ok(S.mergeBlogRows([{ lang: "th", slug: "a" }], [{ lang: "en", slug: "a" }]).length === 2, "same slug in another language is a different article");
}

// ── 2. reads ──
async function readAll(env, newDown) {
  setEnv(env);
  const L = await imp("blog-live.mjs"), log = [], f = fakeFetch(log, { newDown });
  const list = await L.fetchLangRows("th", f), slug = await L.fetchSlug("b", f, "th"), rel = await L.fetchRelated("th", "tips", "a", f);
  return { L, log, list, slug, rel };
}
console.log("reads, new project not configured");
{
  const r = await readAll({});
  ok(r.L.BLOG2 === null, "BLOG2 is null");
  ok(hits(r.log, NEW).length === 0 && hits(r.log, OLD).length > 0, "every read goes to the old project, none to the new");
  ok(r.list.length === 2 && r.list.every((x) => x.id.startsWith("old-")), "list = old rows only");
}
console.log("reads, new project configured, switch off (merged reads, writes still old)");
{
  const r = await readAll(CFG_ON);
  ok(r.L.BLOG2 && r.L.BLOG2.url === NEW, "BLOG2 is configured");
  ok(r.list.length === 3 && r.list.map((x) => x.slug).sort().join() === "a,b,c", "list = old a,b + new c (the draft d is not read: published only)");
  ok(r.list.find((x) => x.slug === "b").id.startsWith("old-"), "the old project wins on th/b");
  ok(r.slug.filter((x) => x.slug === "b").length === 1 && r.slug[0].id.startsWith("old-"), "single article read: one th/b, the old one");
  ok(r.rel.some((x) => x.slug === "c") && r.rel.filter((x) => x.slug === "b").length === 1, "related rows merged and deduped");
  ok(hits(r.log, NEW).every((l) => l.method === "GET" && l.key.includes(NEWKEY)), "new project is only read, with its own public key");
  ok(hits(r.log, OLD).every((l) => l.method === "GET" && !JSON.stringify(l).includes(NEWKEY)), "old project reads use the old key only");
  const oldCalls = hits(r.log, OLD).map((l) => l.method + l.path).length, base = await readAll({});
  ok(oldCalls === hits(base.log, OLD).length, "the old project gets exactly the same number of requests as without the new one");
}
console.log("reads, the new project fails");
{
  const r = await readAll(CFG_ON, true);
  ok(r.list.length === 2 && r.slug.length >= 1 && r.slug[0].id.startsWith("old-"), "a failing new project is ignored: old answers stand");
  ok(r.rel.length > 0, "related still answers");
}
console.log("reads, the old project fails, new project configured");
{
  setEnv(CFG_ON);
  const L = await imp("blog-live.mjs"), log = [], f = fakeFetch(log, { oldDown: true });
  const slug = await L.fetchSlug("c", f, "th");
  ok(slug.some((x) => x.slug === "c" && x.id.startsWith("new-")), "old project down: a new-project article is still served");
  let oldOnlyThrew = false; try { await L.fetchSlug("a", f, "th"); } catch { oldOnlyThrew = true; }
  ok(oldOnlyThrew, "old project down: a slug only in the old project fails the read (503, not 404)");
  let unknownThrew = false; try { await L.fetchSlug("no-such-article", f, "th"); } catch { unknownThrew = true; }
  ok(unknownThrew, "old project down: an unknown slug fails the read (cannot tell it from an old article)");
  let listThrew = false; try { await L.fetchLangRows("th", f); } catch { listThrew = true; }
  ok(listThrew, "language list still fails when the old project is down (index stays 503)");
}
console.log("serveBlog: old project down vs both answering");
{
  setEnv(CFG_ON);
  const L = await imp("blog-live.mjs");
  const down = fakeFetch([], { oldDown: true }), up = fakeFetch([]);
  const neu = await L.serveBlog({ lang: "th", rest: "c.html" }, down);
  ok(neu.status === 200 && String(neu.body).includes("new c"), "old down: a new-project article is 200");
  const oldOnly = await L.serveBlog({ lang: "th", rest: "a.html" }, down);
  ok(oldOnly.status === 503 && oldOnly.headers["cache-control"] === "no-store" && oldOnly.headers["retry-after"] === L.RETRY_AFTER_SEC && oldOnly.headers["x-robots-tag"] === "noindex", "old down, slug only in the old project: 503 no-store Retry-After");
  const unknownDown = await L.serveBlog({ lang: "th", rest: "no-such-article.html" }, down);
  ok(unknownDown.status === 503 && unknownDown.headers["retry-after"] === L.RETRY_AFTER_SEC, "old down, unknown slug: 503 (cannot tell a genuine miss from an old article)");
  const bothHit = await L.serveBlog({ lang: "th", rest: "c.html" }, up);
  ok(bothHit.status === 200, "both up: new-only article is 200");
  const bothMiss = await L.serveBlog({ lang: "th", rest: "no-such-article.html" }, up);
  ok(bothMiss.status === 404 && !bothMiss.headers["retry-after"] && bothMiss.headers["cache-control"] === "no-store", "both up, unknown slug: 404 no-store, no Retry-After");
}
console.log("reads, the old project fails, new project not configured");
{
  setEnv({});
  const L = await imp("blog-live.mjs"), log = [], f = fakeFetch(log, { oldDown: true });
  let threw = false; try { await L.fetchSlug("a", f, "th"); } catch { threw = true; }
  ok(threw, "without the new project, a down old project still fails the article read");
}

// ── 3. admin route ──
console.log("admin route (api/blog2-admin.js → scripts/blog2-admin.mjs)");
{
  const A = await imp("blog2-admin.mjs");
  const OLDC = { url: OLD, key: "old-anon-key" }, TOKEN = "Bearer " + "a".repeat(40), req = (body, auth = TOKEN) => ({ method: "POST", headers: { authorization: auth }, body });
  const ROW = { lang: "th", category: "tips", slug: "hello", title: "Hello", excerpt: "e", body: "b", cover_url: null, published: true };
  let log = [], r = await A.handleBlog2Admin(req({ action: "insert", row: ROW }), { ...CFG_ON }, fakeFetch(log), OLDC);
  ok(r.status === 404 && log.length === 0, "switch off → 404 and no request at all");
  log = []; r = await A.handleBlog2Admin(req({ action: "insert", row: ROW }), { BLOG_WRITE_TARGET: "new" }, fakeFetch(log), OLDC);
  ok(r.status === 503 && log.length === 0, "switch on but not configured → 503, never falls back to the old project");
  log = []; r = await A.handleBlog2Admin(req({ action: "insert", row: ROW }, ""), { ...SW_ON }, fakeFetch(log), OLDC);
  ok(r.status === 401 && log.length === 0, "no token → 401, nothing sent");
  log = []; r = await A.handleBlog2Admin(req({ action: "insert", row: ROW }), { ...SW_ON }, fakeFetch(log, { admin: false }), OLDC);
  ok(r.status === 403 && hits(log, NEW).length === 0, "signed in but not top admin → 403, nothing sent to the new project");
  log = []; r = await A.handleBlog2Admin(req({ action: "insert", row: ROW }), { ...SW_ON }, fakeFetch(log), OLDC);
  const post = hits(log, NEW).filter((l) => l.method === "POST");
  ok(r.status === 410 && post.length === 0, "admin insert → 410 and nothing sent to the NEW project (owner 2026-12-13: new articles go to the main project)");
  ok(hits(log, OLD).every((l) => l.path === "/auth/v1/user" || l.path === "/rest/v1/rpc/is_top_admin") && !JSON.stringify(log.filter((l) => l.base === OLD)).includes(SVC), "the old project is only asked who the caller is; blog_posts of the old project is never touched, the new secret never goes there");
  // the field checks are now exercised through "update" (the one write left on the second project, for its existing articles)
  const ID = "33333333-3333-4333-8333-333333333333";
  log = []; r = await A.handleBlog2Admin(req({ action: "update", id: ID, row: { ...ROW, lang: "xx" } }), { ...SW_ON }, fakeFetch(log), OLDC);
  ok(r.status === 400 && hits(log, NEW).length === 0, "a bad language is refused before any write");
  log = []; r = await A.handleBlog2Admin(req({ action: "update", id: ID, row: { ...ROW, slug: "Bad Slug", id: "x", author_id: "y" } }), { ...SW_ON }, fakeFetch(log), OLDC);
  ok(r.status === 400 && hits(log, NEW).length === 0, "a bad slug is refused");
  log = []; r = await A.handleBlog2Admin(req({ action: "update", id: ID, row: { ...ROW, evil: 1, id: "forced", author_id: "forced" } }), { ...SW_ON }, fakeFetch(log), OLDC);
  const sent = (r.body && r.body.data) || {};
  ok(r.status === 200 && !("evil" in sent) && sent.id === ID && !("author_id" in sent), "unknown fields dropped; the id and the author cannot be forced through an update");
  log = []; r = await A.handleBlog2Admin(req({ action: "update", id: "33333333-3333-4333-8333-333333333333", row: ROW }), { ...SW_ON }, fakeFetch(log), OLDC);
  ok(r.status === 200 && hits(log, NEW).some((l) => l.method === "PATCH"), "update of a new-project article → PATCH on the new project");
}

// ── 4. admin UI routing (source) ──
console.log("AdminBlog.tsx routing");
{
  const s = fs.readFileSync(path.join(ROOT, "AdminBlog.tsx"), "utf8");
  ok(/const toNew = f\.id \? f\._src === "new" : BLOG_WRITE_NEW;/.test(s), "an opened article keeps its project; a brand-new one follows the switch");
  const toNew = (id, src, sw) => (id ? src === "new" : sw);
  ok(toNew("1", undefined, true) === false && toNew("1", "new", false) === true && toNew("", undefined, false) === false && toNew("", undefined, true) === true, "old-article edit stays old even with the switch on; new article: old when off, new when on");
  ok(/toNew\s*\n?\s*\? \(f\.id \? blog2Admin\("update"[^)]*\) : blog2Admin\("insert"/.test(s) && /sb\.from\("blog_posts"\)\.update\(payload\)/.test(s) && /sb\.from\("blog_posts"\)\.insert\(/.test(s), "write(): new → blog2Admin insert/update, otherwise the old sb.from('blog_posts')");
  const w = fs.readFileSync(path.join(ROOT, "supabase-blog2.ts"), "utf8");
  ok(/BLOG_WRITE_NEW: boolean = false;/.test(w) && /BLOG2_ADMIN_ON: boolean = !BLOG2_RETIRED && envv\(\(\) => import\.meta\.env\.VITE_BLOG_WRITE_TARGET\)\.toLowerCase\(\) === "new"/.test(w) && /export const blog2: any = !BLOG2_RETIRED && /.test(w), "owner 2026-12-13: a new article is never written to the second project; the admin switch only opens its existing articles");
  ok(/useState<"old" \| "new">\("old"\)/.test(s) && /\{BLOG2_ADMIN_ON && <div data-blog-src/.test(s), "the admin list opens on the main project; the second project's tab shows only while the variable is set");
  ok(!/SERVICE_ROLE/.test(w.replace(/never in the bundle|SERVICE-ROLE key is never/g, "")), "browser switch defaults off; the service key is not referenced by the bundle code");
}

// ── 5. translation insert (temp copy of the script, fake fetch preloaded) ──
console.log("blog-translation-insert.mjs");
{
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "blog2-ins-"));
  const w = (p, c) => { fs.mkdirSync(path.dirname(path.join(tmp, p)), { recursive: true }); fs.writeFileSync(path.join(tmp, p), c); };
  for (const f of ["blog-translation-insert.mjs", "blog-sources.mjs", "blog-cover-urls.mjs"]) w("scripts/" + f, fs.readFileSync(path.join(ROOT, "scripts", f), "utf8"));
  w("supabase-client.ts", `export const SUPABASE_URL = "${OLD}";\nexport const SUPABASE_ANON_KEY = "old-anon";\n`);
  w("scripts/blog-translation-check.mjs", `console.log("foo");\n`);
  w("data/blog-cover-migration/manifest.json", "{}");
  w("data/blog-snapshot/index.json", JSON.stringify([{ lang: "en", slug: "foo", category: "tips", cover_url: null, created_at: "2026-11-01T00:00:00Z" }]));
  w("data/blog-translation/de/foo.json", JSON.stringify({ title: "T", excerpt: "E", body: "B" }));
  const logf = path.join(tmp, "fetch.log");
  w("preload.mjs", `import fs from "node:fs"; globalThis.fetch = async (u, i) => { fs.appendFileSync(${JSON.stringify(logf)}, JSON.stringify({ url: String(u), auth: i.headers.Authorization }) + "\\n"); return { ok: true, status: 201, json: async () => JSON.parse(i.body).map((r) => ({ slug: r.slug })), text: async () => "" }; };`);
  const run = (env) => { fs.rmSync(logf, { force: true }); fs.rmSync(path.join(tmp, "data/blog-translation/inserted-de.json"), { force: true });
    const r = spawnSync(process.execPath, ["--import", path.join(tmp, "preload.mjs"), path.join(tmp, "scripts/blog-translation-insert.mjs"), "de", "5"], { env: { PATH: process.env.PATH, ...env }, encoding: "utf8" });
    return { code: r.status, err: r.stderr, calls: fs.existsSync(logf) ? fs.readFileSync(logf, "utf8").trim().split("\n").map((l) => JSON.parse(l)) : [] }; };
  let r = run({ SUPABASE_SERVICE_ROLE_KEY: "old-service-key" });
  ok(r.code === 0 && r.calls.length === 1 && r.calls[0].url.startsWith(OLD + "/rest/v1/blog_posts") && r.calls[0].auth === "Bearer old-service-key", "unset: the insert goes to the OLD project with the old key (as before)");
  r = run({ SUPABASE_SERVICE_ROLE_KEY: "old-service-key", ...CFG_ON });
  ok(r.code === 0 && r.calls.length === 1 && r.calls[0].url.startsWith(OLD), "new configured, switch off: still the old project");
  r = run({ SUPABASE_SERVICE_ROLE_KEY: "old-service-key", ...SW_ON });
  ok(r.code === 2 && r.calls.length === 0, "switch on: stops (exit 2), nothing sent to either project (owner 2026-12-13: the second project takes no new rows)");
  r = run({ SUPABASE_SERVICE_ROLE_KEY: "old-service-key", BLOG_WRITE_TARGET: "new", BLOG2_SUPABASE_URL: NEW });
  ok(r.code === 2 && r.calls.length === 0, "switch on without the new service key: stops (exit 2), nothing sent, no fallback to the old project");
  r = run({ SUPABASE_SERVICE_ROLE_KEY: "old-service-key", BLOG_TRANSLATION_SLUGS: "not-foo" });
  ok(r.code === 0 && r.calls.length === 0, "slugs filter with no match: nothing sent");
  r = run({ SUPABASE_SERVICE_ROLE_KEY: "old-service-key", BLOG_TRANSLATION_SLUGS: "foo" });
  ok(r.code === 0 && r.calls.length === 1 && r.calls[0].url.startsWith(OLD), "slugs filter foo: the matching file is sent to the main (old) project");
  fs.rmSync(tmp, { recursive: true, force: true });
}

setEnv({});
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
