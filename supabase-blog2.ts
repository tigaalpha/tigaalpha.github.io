import { createClient } from "@supabase/supabase-js";
import { sb } from "./supabase-client";

/* ── The SECOND blog project (tiga-blog) — OFF unless configured ──
   Plan (owner 2026-12-06, Supabase free plan limits): the old project (supabase-client.ts) keeps every existing article; articles written after the switch go to the new project; the site reads both.
   Build-time variables (Vercel > Project > Settings > Environment Variables; none of them is a secret, they are compiled into the public bundle; see scripts/blog-sources.mjs for the server-side half):
     VITE_BLOG2_SUPABASE_URL        https://<ref>.supabase.co of the new project
     VITE_BLOG2_SUPABASE_ANON_KEY   its public (publishable / anon) key: RLS lets it read PUBLISHED rows only
     VITE_BLOG_WRITE_TARGET         "new" sends the admin's NEW articles to the new project; anything else (or nothing) = the old project, as before
   READING needs the first two only. Nothing is read from, or written to, the new project while they are empty. The new project's SERVICE-ROLE key is never in the bundle:
   admin writes go through /api/blog2-admin (api/blog2-admin.js), which checks the admin's session on the OLD project first. */
// try / catch: a few node-side checks load this file without import.meta.env. Vite replaces the literal reads below in the real build.
const envv = (get: () => unknown): string => { try { const v = get(); return typeof v === "string" ? v.trim() : ""; } catch (e) { return ""; } };
/* RETIRED (owner 2026-12-13): ONE Supabase project from now on, the old first one; the second project was merged into it. So the browser
   never reads the second project, whatever VITE_BLOG2_* still say; only an explicit VITE_BLOG2_RETIRED=0 would wake the dormant routing. */
export const BLOG2_RETIRED: boolean = envv(() => import.meta.env.VITE_BLOG2_RETIRED) !== "0";
export const BLOG2_URL: string = envv(() => import.meta.env.VITE_BLOG2_SUPABASE_URL).replace(/\/+$/, "");
export const BLOG2_ANON_KEY: string = envv(() => import.meta.env.VITE_BLOG2_SUPABASE_ANON_KEY);
/* Owner 2026-12-13: "avoid storing data in the new Supabase; we will merge back into the old one, so new work goes to the old (first) project".
   So NO new article is written to the second project any more, whatever VITE_BLOG_WRITE_TARGET says: BLOG_WRITE_NEW is always false.
   While that variable is still "new", the admin can still LIST, EDIT and DELETE the articles already in the second project (BLOG2_ADMIN_ON)
   until they are merged back into the old one; reading both projects (blog2, mergeBlog) is unchanged. */
export const BLOG2_ADMIN_ON: boolean = !BLOG2_RETIRED && envv(() => import.meta.env.VITE_BLOG_WRITE_TARGET).toLowerCase() === "new";
export const BLOG_WRITE_NEW: boolean = false;

// null = not configured: callers skip the second project completely
export const blog2: any = !BLOG2_RETIRED && /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(BLOG2_URL) && BLOG2_ANON_KEY
  ? createClient(BLOG2_URL, BLOG2_ANON_KEY, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } })
  : null;

// Tag a row as living in the new project (used to open, edit and delete it in the right place) — a client-side marker, never sent to a database
export const fromNew = <T extends object>(rows: T[] | null | undefined): (T & { _src: "new" })[] => (Array.isArray(rows) ? rows : []).map(r => ({ ...r, _src: "new" as const }));

// old rows first and untouched; a new row only fills a (lang, slug) the old project does not have (same rule as scripts/blog-sources.mjs)
export function mergeBlog<T extends { lang?: string; slug?: string }>(oldRows: T[], newRows: T[]): T[] {
  const out = (oldRows || []).slice(), seen = new Set(out.map(r => r.lang + "\u0001" + r.slug));
  for (const r of newRows || []) { if (!r || !r.lang || !r.slug) continue; const k = r.lang + "\u0001" + r.slug; if (seen.has(k)) continue; seen.add(k); out.push(r); }
  return out;
}

// Admin writes / reads of the new project through the server route; answers { data, error, count, counts } like the Supabase client (error is { message } or null). Never throws.
export async function blog2Admin(action: "list" | "counts" | "insert" | "update" | "delete", payload: Record<string, unknown> = {}): Promise<any> {
  try {
    const { data: s } = await sb.auth.getSession();
    const token = s && s.session ? s.session.access_token : "";
    if (!token) return { data: null, error: { message: "not signed in" } };
    const r = await fetch("/api/blog2-admin", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + token }, body: JSON.stringify({ action, ...payload }) });
    let j: any = null; try { j = await r.json(); } catch (e) { /* not JSON */ }
    if (!r.ok || !j || j.error) return { data: null, error: { message: (j && j.error) || "the second blog project answered " + r.status } };
    return { data: j.data === undefined ? null : j.data, count: typeof j.count === "number" ? j.count : null, counts: j.counts || null, error: null };
  } catch (e: any) { return { data: null, error: { message: String((e && e.message) || e) } }; }
}
