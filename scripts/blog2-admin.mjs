// Admin writes into the NEW blog project (tiga-blog), behind the switch BLOG_WRITE_TARGET=new (scripts/blog-sources.mjs). Called by api/blog2-admin.js; pure of globals so a test can drive it with a fake fetch.
//
// Why a server route: the admin signs in to the OLD project (supabase-client.ts), so that session means nothing to the new one, and the new project's service-role key must never reach a browser.
// Design: the browser sends its OLD-project access token; this code asks the OLD project, with that token, who it is and whether public.is_top_admin() is true (the same function the old RLS policies use),
// and only then writes into the NEW project with BLOG2_SUPABASE_SERVICE_ROLE_KEY (a server-only secret). No token, a bad token, a non-admin: 401 / 403 and nothing is sent to the new project.
// Fields are whitelisted and checked here (the service key bypasses RLS, so this is the gate): lang, category, slug, title, excerpt, body, cover_url, cover_alt, published (+ author_id = the verified admin, updated_at = now).
import { blog2ServiceConfig, blogWriteTarget } from "./blog-sources.mjs";

export const LANGS = ["th", "en", "zh", "ja", "ko", "ru", "hi", "es", "fr", "ar", "de"];
export const CATS = ["tips", "theory", "songs", "news", "story"];
export const MAX_BODY = 900_000;   // characters; a Vercel function takes at most ~4.5 MB of request body
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MAX_PAGE = 100;
const out = (status, body) => ({ status, body });
const err = (status, message) => out(status, { error: message });

// the same clean-up as blogSearchOr() in AdminBlog.tsx: no PostgREST grammar and no LIKE wildcard may come from a search box
export function searchOr(raw) {
  const q = String(raw || "").replace(/[%_\\,.:()"]/g, " ").replace(/\s+/g, " ").trim().slice(0, 80);
  return q ? `slug.ilike.%${q}%,title.ilike.%${q}%` : null;
}

// the checked row for an insert or update, or { error }
export function cleanRow(input, { partial = false } = {}) {
  const r = input && typeof input === "object" ? input : {};
  const row = {};
  const str = (k, max, required) => {
    if (r[k] === undefined && partial) return null;
    const v = r[k] == null ? "" : r[k];
    if (typeof v !== "string") return k + " must be text";
    if (required && !v.trim()) return k + " is required";
    if (v.length > max) return k + " is too long";
    row[k] = v;
    return null;
  };
  for (const [k, max, req] of [["title", 500, true], ["excerpt", 2000, false], ["body", MAX_BODY, false]]) { const e = str(k, max, req); if (e) return { error: e }; }
  if (r.lang !== undefined || !partial) { if (!LANGS.includes(r.lang)) return { error: "lang is not one of " + LANGS.join(",") }; row.lang = r.lang; }
  if (r.category !== undefined || !partial) { if (!CATS.includes(r.category)) return { error: "category is not one of " + CATS.join(",") }; row.category = r.category; }
  if (r.slug !== undefined || !partial) { if (typeof r.slug !== "string" || r.slug.length > 200 || !SLUG.test(r.slug)) return { error: "slug must be lowercase letters, digits and single hyphens" }; row.slug = r.slug; }
  if (r.published !== undefined || !partial) { if (typeof r.published !== "boolean") return { error: "published must be true or false" }; row.published = r.published; }
  for (const k of ["cover_url", "cover_alt"]) {
    if (r[k] === undefined) continue;
    if (r[k] !== null && (typeof r[k] !== "string" || r[k].length > 2000)) return { error: k + " must be text or null" };
    if (k === "cover_url" && r[k] && !/^(https:\/\/|\/)[^\s"'<>]+$/i.test(r[k])) return { error: "cover_url must be an https address or a path of this site" };
    row[k] = r[k] || null;
  }
  return { row };
}

/* req = { method, headers: { authorization }, body }, env = process.env, fetchImpl = fetch, old = { url, key } (the OLD project's URL and public key, read from supabase-client.ts by the caller).
   Returns { status, body }. Actions: list { lang?, q?, from, to } | counts | insert { row } | update { id, row } | delete { id }. */
export async function handleBlog2Admin(req, env, fetchImpl, old) {
  if (!req || req.method !== "POST") return err(405, "POST only");
  if (blogWriteTarget(env) !== "new") return err(404, "the second blog project is switched off (BLOG_WRITE_TARGET is not \"new\")");
  const cfg = blog2ServiceConfig(env, old.url);
  if (!cfg) return err(503, "the second blog project is not configured (BLOG2_SUPABASE_URL / BLOG2_SUPABASE_SERVICE_ROLE_KEY missing on the server)");
  const auth = String((req.headers && (req.headers.authorization || req.headers.Authorization)) || "");
  const token = /^Bearer\s+([A-Za-z0-9._-]{20,4000})$/.exec(auth);
  if (!token) return err(401, "sign in as the admin first");
  const body = req.body && typeof req.body === "object" ? req.body : null;
  if (!body || typeof body.action !== "string") return err(400, "bad request");

  // who is this, according to the OLD project, and is it a top admin (the old RLS policies use the same function)
  const oldHeaders = { apikey: old.key, Authorization: "Bearer " + token[1], "Content-Type": "application/json" };
  let userId = null, isAdmin = false;
  try {
    const [u, a] = await Promise.all([
      fetchImpl(old.url + "/auth/v1/user", { headers: oldHeaders, signal: AbortSignal.timeout(8000) }),
      fetchImpl(old.url + "/rest/v1/rpc/is_top_admin", { method: "POST", headers: oldHeaders, body: "{}", signal: AbortSignal.timeout(8000) }),
    ]);
    if (u.status === 401 || a.status === 401) return err(401, "the sign-in has expired: sign in again");
    if (!u.ok || !a.ok) return err(502, "could not check the sign-in with the main project (" + (!u.ok ? u.status : a.status) + ")");
    const user = await u.json();
    userId = user && typeof user.id === "string" && UUID.test(user.id) ? user.id : null;
    isAdmin = (await a.json()) === true;
  } catch (e) { return err(502, "could not check the sign-in with the main project"); }
  if (!userId || !isAdmin) return err(403, "only the top admin may write articles");

  const nh = { apikey: cfg.serviceKey, Authorization: "Bearer " + cfg.serviceKey, "Content-Type": "application/json", Accept: "application/json" };
  const rest = (query, init = {}) => fetchImpl(`${cfg.url}/rest/v1/blog_posts${query}`, { ...init, headers: { ...nh, ...(init.headers || {}) }, signal: AbortSignal.timeout(15000) });
  const fail = async (r) => { let m = ""; try { const j = await r.json(); m = (j && (j.message || j.error)) || ""; } catch {} return err(r.status >= 500 ? 502 : 400, m || "the second blog project refused the request (" + r.status + ")"); };
  try {
    if (body.action === "insert") {
      const c = cleanRow(body.row); if (c.error) return err(400, c.error);
      const r = await rest("", { method: "POST", headers: { Prefer: "return=representation" }, body: JSON.stringify({ ...c.row, author_id: userId, updated_at: new Date().toISOString() }) });
      if (!r.ok) return fail(r);
      const data = await r.json();
      return out(200, { data: Array.isArray(data) ? data[0] || null : data });
    }
    if (body.action === "update") {
      if (typeof body.id !== "string" || !UUID.test(body.id)) return err(400, "bad id");
      const c = cleanRow(body.row, { partial: true }); if (c.error) return err(400, c.error);
      const r = await rest("?id=eq." + body.id, { method: "PATCH", headers: { Prefer: "return=representation" }, body: JSON.stringify({ ...c.row, updated_at: new Date().toISOString() }) });
      if (!r.ok) return fail(r);
      const data = await r.json();
      return Array.isArray(data) && data.length ? out(200, { data: data[0] }) : err(404, "no such article in the second blog project");
    }
    if (body.action === "delete") {
      if (typeof body.id !== "string" || !UUID.test(body.id)) return err(400, "bad id");
      const r = await rest("?id=eq." + body.id, { method: "DELETE", headers: { Prefer: "return=minimal" } });
      return r.ok ? out(200, { ok: true }) : fail(r);
    }
    if (body.action === "list") {
      const from = Math.max(0, Math.min(1e6, Number(body.from) || 0)), to = Math.max(from, Math.min(from + MAX_PAGE - 1, Number(body.to) || from + 49));
      let q = "?select=*&order=created_at.desc,id.desc";
      if (body.lang !== undefined && body.lang !== null && body.lang !== "all") { if (!LANGS.includes(body.lang)) return err(400, "bad lang"); q += "&lang=eq." + body.lang; }
      const or = searchOr(body.q); if (or) q += "&or=(" + encodeURIComponent(or) + ")";
      const r = await rest(q, { headers: { Prefer: "count=exact", Range: `${from}-${to}`, "Range-Unit": "items" } });
      if (!r.ok && r.status !== 206) return fail(r);
      const data = await r.json();
      const m = /\/(\d+)$/.exec(r.headers && r.headers.get ? r.headers.get("content-range") || "" : "");
      return out(200, { data: Array.isArray(data) ? data : [], count: m ? Number(m[1]) : null });
    }
    if (body.action === "counts") {
      const counts = {};
      await Promise.all(LANGS.map(async (l) => {
        const r = await rest("?select=id&lang=eq." + l, { method: "HEAD", headers: { Prefer: "count=exact" } });
        const m = /\/(\d+)$/.exec(r.headers && r.headers.get ? r.headers.get("content-range") || "" : "");
        if ((r.ok || r.status === 206) && m) counts[l] = Number(m[1]);
      }));
      return out(200, { counts });
    }
  } catch (e) { return err(502, "the second blog project did not answer"); }
  return err(400, "unknown action");
}
