// Two Supabase projects hold the blog (owner plan 2026-12-06, free plan limits): the OLD one (supabase-client.ts, project tiga-piano-ai) keeps every existing article,
// the NEW one (project tiga-blog) takes the articles written after the switch. Everything here is pure (no network, no repo files) so the routing can be tested with plain objects.
//
// OFF BY DEFAULT. Nothing changes until the NEW project is configured:
//   READ  the new project is read as well (and merged) only when BLOG2_SUPABASE_URL and BLOG2_SUPABASE_ANON_KEY are set. The VITE_ spellings of the same two names are accepted, so ONE pair of
//         Vercel variables serves the browser bundle (admin / in-app blog) and these scripts. The key is the project's public (publishable / anon) key: RLS lets it read published rows only.
//   WRITE new articles go to the new project only when BLOG_WRITE_TARGET=new (VITE_BLOG_WRITE_TARGET=new in the browser). Any other value, or nothing, means "old".
//         Writes into the new project use its SERVICE-ROLE key (secret BLOG2_SUPABASE_SERVICE_ROLE_KEY), held only by server code: the Vercel function api/blog2-admin.js and the GitHub workflow.
// Merge rule: the same (lang, slug) in both projects is ONE article and the OLD project wins, so an old article can never be shadowed or changed by the new project.
const clean = (v) => String(v == null ? "" : v).trim().replace(/\/+$/, "");

// { url, key } of the new project, or null when it is not configured (or is the very same project as `oldUrl`).
/* RETIRED (owner 2026-12-13): "from now on we use ONE Supabase, the old first one; the second project has been merged into it".
   Every article of the second project (tiga-blog) now lives in the old project, so nothing reads or writes the second project any more,
   whatever the BLOG2_* / VITE_BLOG2_* variables still say. The two-project routing below is kept, dormant, and only wakes with the explicit
   override BLOG2_RETIRED=0 (used by scripts/smoke-blog2-routing.mjs to keep testing it). */
export const blog2Retired = (env = process.env) => String((env && env.BLOG2_RETIRED) || "").trim() !== "0";
export function blog2Config(env = process.env, oldUrl = "") {
  if (blog2Retired(env)) return null;
  const url = clean(env.BLOG2_SUPABASE_URL || env.VITE_BLOG2_SUPABASE_URL);
  const key = String(env.BLOG2_SUPABASE_ANON_KEY || env.VITE_BLOG2_SUPABASE_ANON_KEY || "").trim();
  if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(url) || !key) return null;
  if (oldUrl && clean(oldUrl).toLowerCase() === url.toLowerCase()) return null;
  return { url, key };
}

// "new" only for the exact value "new" (any case); everything else, including nothing, is "old". A caller that gets "new" must then find the new project's URL and service key (blog2ServiceConfig) and
// STOP with an error when they are missing: it must never fall back to writing into the old project, and never use the old project's key against the new one.
export function blogWriteTarget(env = process.env) {
  return String(env.BLOG_WRITE_TARGET || env.VITE_BLOG_WRITE_TARGET || "").trim().toLowerCase() === "new" ? "new" : "old";
}

// { url, serviceKey } for server-side writes into the new project, or null. The service-role key is a SECRET (Vercel / GitHub secret BLOG2_SUPABASE_SERVICE_ROLE_KEY): never a VITE_ variable, never in the repo.
export function blog2ServiceConfig(env = process.env, oldUrl = "") {
  if (blog2Retired(env)) return null;
  const url = clean(env.BLOG2_SUPABASE_URL || env.VITE_BLOG2_SUPABASE_URL);
  const serviceKey = String(env.BLOG2_SUPABASE_SERVICE_ROLE_KEY || "").trim();
  if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(url) || !serviceKey) return null;
  if (oldUrl && clean(oldUrl).toLowerCase() === url.toLowerCase()) return null;
  return { url, serviceKey };
}

const rowKey = (r) => (r && r.lang) + "\u0001" + (r && r.slug);

// old rows first and untouched; a new row is added only when its (lang, slug) is not in the old list. Order inside each list is kept. Rows without lang or slug are dropped from the NEW side.
export function mergeBlogRows(oldRows, newRows) {
  const out = Array.isArray(oldRows) ? oldRows.slice() : [];
  const seen = new Set(out.map(rowKey));
  for (const r of Array.isArray(newRows) ? newRows : []) {
    if (!r || !r.lang || !r.slug) continue;
    const k = rowKey(r);
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(r);
  }
  return out;
}

// the same, newest first (created_at desc, then slug), for lists that were sorted by the database before the merge
export function mergeBlogRowsByTime(oldRows, newRows) {
  return mergeBlogRows(oldRows, newRows).sort((a, b) => (new Date(b.created_at) - new Date(a.created_at)) || String(a.slug).localeCompare(String(b.slug)));
}
