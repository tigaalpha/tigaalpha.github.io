// Admin writes into the second (new) blog project. OFF unless BLOG_WRITE_TARGET=new on the server; see scripts/blog2-admin.mjs for the checks (old-project admin session, whitelisted fields).
// Never reads or writes the old project's blog_posts: it only asks the old project who the caller is.
import fs from "node:fs";
import { handleBlog2Admin } from "../scripts/blog2-admin.mjs";

const src = fs.readFileSync(new URL("../supabase-client.ts", import.meta.url), "utf8");
const OLD = { url: (/SUPABASE_URL = "([^"]+)"/.exec(src) || [])[1], key: (/SUPABASE_ANON_KEY = "([^"]+)"/.exec(src) || [])[1] };

export default async function handler(req, res) {
  const out = await handleBlog2Admin({ method: req.method, headers: req.headers || {}, body: req.body }, process.env, fetch, OLD);
  res.statusCode = out.status;
  res.setHeader("content-type", "application/json; charset=utf-8");
  res.setHeader("cache-control", "no-store");
  res.setHeader("cdn-cache-control", "no-store");
  res.setHeader("vercel-cdn-cache-control", "no-store");
  res.end(JSON.stringify(out.body));
}
