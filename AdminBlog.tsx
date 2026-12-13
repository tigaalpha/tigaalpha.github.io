import { useState, useEffect, useRef } from "react";
import { sb } from "./supabase-client";
import { BLOG_WRITE_NEW, BLOG2_ADMIN_ON, blog2Admin, fromNew } from "./supabase-blog2";
import { BlogBody, BlogPost, BLOG_CATS, catName, catLabel } from "./BlogPage";
import { BlogStatsCard } from "./AdminBlogStats";
import { blogImageStoragePath, isStorageObjectExistsError } from "./blog-cover-path";

import { pickT, ALL_LANGS, LANG_META, dirOf } from "./lang-extra";
/* Admin: write, edit, publish and delete blog articles in Thai / English / Mandarin / Japanese / Korean / Russian / Hindi / Spanish / French / Arabic / German (ja ko ru need supabase-blog-ja-ko-ru-migration.sql and hi es fr ar need
   supabase-blog-hi-es-fr-ar-migration.sql, de needs supabase-blog-de-migration.sql, otherwise the table refuses them), with a category, a cover picture, pictures inside the text and links. The language buttons and the filter are ALL_LANGS driven (ten, native names).
   The articles of ja ko ru hi es fr ar that ship as committed files (blog-src/, shown in the app from blog-data/) are not rows of the table until that migration seeds them, so they do not appear in this list before it.
   The screen's own words stay Thai / English / Chinese (admin screens are not translated); the fields an Arabic article is typed into are right-to-left (dir), the rest of the screen is not.
   Rendered only for admin_tier >= 3 (App.tsx); the table's and the image bucket's RLS (public.is_top_admin()) refuse anyone else even if this screen were reached.
   The list is paged on the server (BLOG_ADMIN_PAGE rows, newest first) for the language chip that is on, with a debounced ilike on slug and title. A single limit() over every language hid anything older than that window. */
const slugOf = (s: string) => (s || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
export const BLOG_ADMIN_PAGE = 50;
/* PostgREST `.or()` is a raw filter: "," splits clauses and ". : ( )" are grammar, so a search box must not send them.
   "%" "_" "\" are LIKE wildcards. What remains is matched against slug and title. Null means "no search". */
export function blogSearchOr(raw: string): string | null {
  const q = String(raw || "").replace(/[%_\\,.:()"]/g, " ").replace(/\s+/g, " ").trim().slice(0, 80);
  if (!q) return null;
  return `slug.ilike.%${q}%,title.ilike.%${q}%`;
}
const EMPTY = { id: "", lang: "th", category: "tips", slug: "", title: "", excerpt: "", body: "", cover_url: "", cover_alt: "", coverAltOn: false, published: false };
const BUCKET = "blog-images";
export function AdminBlog({ lang }: { lang: string }) {
  const T = (th, en, zh) => pickT(lang, th, en, zh);
  const [rows, setRows] = useState<BlogPost[] | null>(null);
  const [f, setF] = useState<any>(null);
  const [busy, setBusy] = useState(false), [msg, setMsg] = useState<{ t: string; ok: boolean } | null>(null), [prev, setPrev] = useState(false), [up, setUp] = useState(false);
  const [filt, setFilt] = useState("all");
  const [src, setSrc] = useState<"old" | "new">("old");   // which project the list shows: the main project first; "new" (the second project, until it is merged back) only while VITE_BLOG_WRITE_TARGET=new (see supabase-blog2.ts)
  const [q, setQ] = useState("");
  const [deb, setDeb] = useState("");
  const [page, setPage] = useState(0);
  const [total, setTotal] = useState<number | null>(null);
  const [counts, setCounts] = useState<Record<string, number> | null>(null);
  const [tick, setTick] = useState(0);
  const taRef = useRef<HTMLTextAreaElement>(null), coverRef = useRef<HTMLInputElement>(null), imgRef = useRef<HTMLInputElement>(null);
  const reqRef = useRef(0);
  const say = (t: string, ok = false) => setMsg({ t, ok });
  // 300 ms after the last keystroke. The page resets in render when `deb` changes, so the fetch below sees page 0 once.
  useEffect(() => { const t = setTimeout(() => setDeb(q.trim()), 300); return () => clearTimeout(t); }, [q]);
  const scope = src + "\0" + filt + "\0" + deb;
  const [seen, setSeen] = useState(scope);
  if (scope !== seen) { setSeen(scope); setPage(0); setRows(null); setTotal(null); }
  useEffect(() => {
    const gen = ++reqRef.current;
    let alive = true;
    if (src === "new") {   // the new project: through the server route (it checks the admin session on the old project)
      const from = page * BLOG_ADMIN_PAGE;
      blog2Admin("list", { lang: filt, q: deb, from, to: from + BLOG_ADMIN_PAGE - 1 }).then(({ data, error, count }: any) => {
        if (!alive || gen !== reqRef.current) return;
        if (error) { say(error.message); setRows([]); setTotal(0); return; }
        setRows(fromNew(data)); setTotal(typeof count === "number" ? count : null);
      });
      return () => { alive = false; };
    }
    let req: any = sb.from("blog_posts").select("*", { count: "exact" });
    if (filt !== "all") req = req.eq("lang", filt);
    const or = blogSearchOr(deb);
    if (or) req = req.or(or);
    const from = page * BLOG_ADMIN_PAGE;
    req.order("created_at", { ascending: false }).order("id", { ascending: false }).range(from, from + BLOG_ADMIN_PAGE - 1).then(({ data, error, count }: any) => {
      if (!alive || gen !== reqRef.current) return;
      if (error) { say(error.message.includes("blog_posts") ? T("ยังไม่มีตารางบล็อกในฐานข้อมูล — รัน supabase-blog-migration.sql ก่อน", "The blog table does not exist yet — run supabase-blog-migration.sql first", "数据库中还没有博客表 — 请先运行 supabase-blog-migration.sql") : error.message); setRows([]); setTotal(0); return; }
      setRows(data || []); setTotal(typeof count === "number" ? count : null);
    }, (e: any) => { if (!alive || gen !== reqRef.current) return; say(String(e && e.message || e)); setRows([]); setTotal(0); });
    return () => { alive = false; };
  }, [src, filt, deb, page, tick]);
  // One head count per language. Cheap (no rows) and the same RLS as the list. A missing table fails soft: the list query already says so.
  useEffect(() => {
    let alive = true;
    if (src === "new") { blog2Admin("counts").then(({ counts }: any) => { if (alive && counts) setCounts(counts); }); return () => { alive = false; }; }
    Promise.all(ALL_LANGS.map((l) => sb.from("blog_posts").select("id", { count: "exact", head: true }).eq("lang", l).then(({ count, error }: any) => (error || typeof count !== "number" ? null : [l, count] as const), () => null))).then((pairs) => {
      if (!alive) return;
      const o: Record<string, number> = {}; let any = false;
      for (const p of pairs) { if (p) { o[p[0]] = p[1]; any = true; } }
      if (any) setCounts(o);
    }, () => {});
    return () => { alive = false; };
  }, [tick, src]);
  const set = (k: string, v: any) => setF((x: any) => ({ ...x, [k]: v }));
  const inp: React.CSSProperties = { width: "100%", boxSizing: "border-box", padding: "11px 12px", borderRadius: 10, border: "1.5px solid var(--bd, #e2d8cf)", background: "var(--card)", color: "var(--text)", fontSize: 15, fontFamily: "inherit" };
  const lab: React.CSSProperties = { fontSize: 13, fontWeight: 700, color: "var(--text2, #6b5d52)", margin: "4px 0 -4px" };
  const tb: React.CSSProperties = { padding: "8px 12px", borderRadius: 8, border: "1px solid var(--bd, #e2d8cf)", background: "var(--card)", color: "var(--text)", fontSize: 14, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" };

  function insert(before: string, after = "", fallback = "") {
    const ta = taRef.current, body: string = f.body || ""; const s = ta ? ta.selectionStart : body.length, e = ta ? ta.selectionEnd : body.length;
    const mid = body.slice(s, e) || fallback, next = body.slice(0, s) + before + mid + after + body.slice(e); set("body", next);
    setTimeout(() => { if (ta) { ta.focus(); const p = s + before.length; ta.setSelectionRange(p, p + mid.length); } }, 0);
  }
  function addLink() {
    const url = window.prompt(T("วางลิงก์ (ขึ้นต้นด้วย https://)", "Paste the link (starts with https://)", "粘贴链接（以 https:// 开头）"), "https://");
    if (!url) return; if (!/^https:\/\/\S+$/i.test(url)) { say(T("ลิงก์ต้องขึ้นต้นด้วย https://", "The link must start with https://", "链接必须以 https:// 开头")); return; }
    insert("[", `](${url})`, T("ข้อความลิงก์", "link text", "链接文字"));
  }
  async function upload(file: File): Promise<string> {
    if (!/^image\/(jpeg|png|webp|gif)$/.test(file.type)) throw new Error(T("ใช้ได้เฉพาะรูป JPG, PNG, WebP, GIF", "Only JPG, PNG, WebP or GIF pictures", "仅支持 JPG、PNG、WebP、GIF 图片"));
    if (file.size > 5 * 1024 * 1024) throw new Error(T("รูปใหญ่เกิน 5 MB", "The picture is over 5 MB", "图片超过 5 MB"));
    // Hash the final uploaded bytes (after any future client-side conversion/compression).
    const bytes = await file.arrayBuffer();
    const path = await blogImageStoragePath(bytes, file.type);
    const { error } = await sb.storage.from(BUCKET).upload(path, file, { contentType: file.type, cacheControl: "31536000", upsert: false });
    if (error && !isStorageObjectExistsError(error)) throw new Error(error.message.includes("Bucket not found") ? T("ยังไม่มีที่เก็บรูป — รัน supabase-blog-migration.sql ก่อน", "The image storage does not exist yet — run supabase-blog-migration.sql first", "图片存储尚未创建 — 请先运行 supabase-blog-migration.sql") : error.message);
    return sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
  }
  async function pick(e: React.ChangeEvent<HTMLInputElement>, kind: "cover" | "body") {
    const file = e.target.files && e.target.files[0]; e.target.value = ""; if (!file) return;
    setUp(true); say(T("กำลังอัปโหลดรูป…", "Uploading the picture…", "正在上传图片…"), true);
    try { const url = await upload(file); if (kind === "cover") set("cover_url", url); else insert(`\n![${T("คำอธิบายรูป", "describe the picture", "图片说明")}](${url})\n`); say(T("อัปโหลดรูปแล้ว", "Picture uploaded", "图片已上传"), true); }
    catch (err: any) { say(String(err && err.message || err)); } finally { setUp(false); }
  }
  async function save(publish?: boolean) {
    if (!f || busy) return; setMsg(null);
    if (!f.title.trim()) { say(T("กรุณาใส่หัวข้อ", "Please enter a title", "请输入标题")); return; }
    if (publish && f.body.trim().length < 20) { say(T("เนื้อหาสั้นเกินไปสำหรับเผยแพร่", "The text is too short to publish", "正文太短，无法发布")); return; }
    setBusy(true);
    try {
      const { data: u } = await sb.auth.getUser();
      let slug = (f.slug.trim() ? slugOf(f.slug) : slugOf(f.title)) || "post-" + Date.now().toString(36);
      const row: any = { lang: f.lang, category: f.category, slug, title: f.title.trim(), excerpt: f.excerpt.trim(), body: f.body, cover_url: f.cover_url.trim() || null, published: publish === undefined ? f.published : publish, updated_at: new Date().toISOString() };
      const alt = (f.cover_alt || "").trim();
      // The live table has cover_alt (nullable text). Always send it. If a future environment lacks the column, retry without it so Publish is not blocked.
      row.cover_alt = alt || null;
      // Where this save goes: an article that was opened keeps its project (f._src); a NEW article goes to the new project only while VITE_BLOG_WRITE_TARGET=new, otherwise to the old one, as always.
      const toNew = f.id ? f._src === "new" : BLOG_WRITE_NEW;
      if (toNew && !f.id) {   // the old project wins on the same language + slug when the site reads both, so a new article must not reuse an old one's address
        const { data: clash } = await sb.from("blog_posts").select("id").eq("lang", row.lang).eq("slug", row.slug).limit(1);
        if (clash && clash.length) { say(T("มีบทความภาษานี้ที่ใช้ลิงก์สั้นนี้อยู่แล้วในโปรเจกต์หลัก ลองเปลี่ยนลิงก์สั้น", "An article in this language already uses this short link in the main project — change the short link", "主项目中已有使用该链接名的同语言文章，请更换链接名")); return; }
      }
      const write = (payload: any) => toNew
        ? (f.id ? blog2Admin("update", { id: f.id, row: payload }) : blog2Admin("insert", { row: payload }))
        : f.id ? sb.from("blog_posts").update(payload).eq("id", f.id) : sb.from("blog_posts").insert({ ...payload, author_id: u && u.user ? u.user.id : null });
      let { error } = await write(row);
      let altSkipped = false;
      if (error && Object.prototype.hasOwnProperty.call(row, "cover_alt") && /cover_alt/i.test(error.message)) {
        const { cover_alt: _drop, ...rest } = row;
        const again = await write(rest);
        error = again.error;
        altSkipped = !error;
      }
      // the file that widens blog_posts_lang_check for the language being saved: ja / ko / ru, or (2026-11-13) hi / es / fr / ar, or (2026-11-20) de
      const mig = f.lang === "de" ? "supabase-blog-de-migration.sql" : ["hi", "es", "fr", "ar"].includes(f.lang) ? "supabase-blog-hi-es-fr-ar-migration.sql" : "supabase-blog-ja-ko-ru-migration.sql";
      if (error) { say(/blog_posts_lang_check/i.test(error.message) ? T(`ฐานข้อมูลยังไม่รองรับภาษานี้ — รัน ${mig} ก่อน`, `The database does not accept this language yet — run ${mig} first`, `数据库尚未支持该语言 — 请先运行 ${mig}`) : /duplicate|unique/i.test(error.message) ? T("มีบทความภาษานี้ที่ใช้ลิงก์สั้นนี้แล้ว ลองเปลี่ยนลิงก์สั้น", "An article in this language already uses this slug — change the slug", "该语言下已有相同链接名的文章，请更换") : error.message); return; }
      const done = publish ? T("เผยแพร่แล้ว ✓", "Published ✓", "已发布 ✓") : T("บันทึกแล้ว ✓", "Saved ✓", "已保存 ✓");
      const note = altSkipped ? " " + T("(คำอธิบายรูปปกยังไม่ถูกบันทึก — คอลัมน์ cover_alt ยังไม่มี)", "(cover description was not saved — the cover_alt column is not there yet)", "（封面说明尚未保存——还没有 cover_alt 列）") : "";
      say(done + note, true); setF(null); setTick(t => t + 1);
    } catch (e: any) { say(String(e && e.message || e)); } finally { setBusy(false); }
  }
  async function del(id: string, from?: string) {
    if (!window.confirm(T("ลบบทความนี้ถาวร?", "Delete this article for good?", "永久删除这篇文章？"))) return;
    const { error } = from === "new" ? await blog2Admin("delete", { id }) : await sb.from("blog_posts").delete().eq("id", id); if (error) say(error.message); else { setF(null); say(T("ลบแล้ว", "Deleted", "已删除"), true); setTick(t => t + 1); }
  }
  const countOf = (l: string): number | null => {
    if (!counts) return null;
    if (l === "all") { let s = 0; for (const x of ALL_LANGS) { if (typeof counts[x] !== "number") return null; s += counts[x]; } return s; }
    return typeof counts[l] === "number" ? counts[l] : null;
  };
  const fromN = rows && rows.length ? page * BLOG_ADMIN_PAGE + 1 : 0;
  const toN = rows ? page * BLOG_ADMIN_PAGE + rows.length : 0;
  const more = total == null ? !!(rows && rows.length === BLOG_ADMIN_PAGE) : (page + 1) * BLOG_ADMIN_PAGE < total;
  return (
    <div className="adminscroll" data-admin-blog style={{ padding: 14, maxWidth: 760, margin: "0 auto" }}>
      <div style={{ fontWeight: 800, fontSize: 18, marginBottom: 10 }}>📝 {T("บล็อก", "Blog", "博客")}</div>
      {msg && <div role="status" style={{ background: msg.ok ? "#e7f5ec" : "#fdecea", color: msg.ok ? "#1e6b3a" : "#b3261e", borderRadius: 10, padding: "9px 12px", fontSize: 14, marginBottom: 12 }}>{msg.t}</div>}
      {!f ? (<>
        <BlogStatsCard lang={lang} range="30" own />
        <button className="songbtn" data-blog-new onClick={() => { setF({ ...EMPTY }); setPrev(false); setMsg(null); }} style={{ marginBottom: 12, width: "100%", padding: "14px 0", fontSize: 16 }}>＋ {T("เขียนบทความใหม่", "Write a new article", "写新文章")}</button>
        {BLOG2_ADMIN_ON && <div data-blog-src style={{ display: "flex", gap: 6, marginBottom: 10 }}>
          {([["old", T("โปรเจกต์หลัก (บทความใหม่บันทึกที่นี่)", "Main project (new articles are saved here)", "主项目（新文章保存在这里）")], ["new", T("โปรเจกต์ที่สอง (รอรวมกลับ แก้ไข/ลบได้)", "Second project (until the merge: edit or delete)", "第二项目（待合并：可编辑或删除）")]] as [string, string][]).map(([k, n]) => <button key={k} type="button" data-blog-src-pick={k} onClick={() => { setSrc(k as "old" | "new"); setCounts(null); }} className={src === k ? "songbtn" : "songbtn ghost"} style={{ flex: 1, padding: "8px 0", fontSize: 13 }}>{n}</button>)}
        </div>}
        <div style={{ display: "flex", gap: 6, marginBottom: 12, flexWrap: "wrap" }}>
          {([["all", T("ทั้งหมด", "All", "全部")], ...ALL_LANGS.map(l => [l, LANG_META[l].name])] as [string, string][]).map(([l, n]) => { const c = countOf(l); return <button key={l} type="button" data-blog-filter={l} data-blog-n={c == null ? "" : String(c)} onClick={() => setFilt(l)} className={filt === l ? "songbtn" : "songbtn ghost"} style={{ flex: "1 0 auto", padding: "8px 10px" }}>{n}{c == null ? "" : " · " + c}</button>; })}
        </div>
        <input data-blog-search value={q} onChange={e => setQ(e.target.value)} autoComplete="off" aria-label={T("ค้นหาลิงก์สั้นหรือหัวข้อ", "Search slug or title", "搜索链接名或标题")} placeholder={filt === "all" ? T("ค้นหาลิงก์สั้นหรือหัวข้อ ทุกภาษา", "Search slug or title, all languages", "搜索链接名或标题（全部语言）") : T("ค้นหาลิงก์สั้นหรือหัวข้อ ในภาษานี้", "Search slug or title in this language", "在此语言中搜索链接名或标题")} style={{ ...inp, marginBottom: 10 }} />
        {rows !== null && <div data-blog-pager style={{ display: "flex", gap: 8, alignItems: "center", justifyContent: "space-between", margin: "0 0 10px", fontSize: 13, color: "var(--muted)" }}>
          <span data-blog-range>{T(`${fromN}–${toN} จาก ${total == null ? "…" : total}`, `${fromN}–${toN} of ${total == null ? "…" : total}`, `${fromN}–${toN} / 共 ${total == null ? "…" : total}`)}</span>
          <span style={{ display: "flex", gap: 6 }}>
            <button type="button" data-blog-prev className="songbtn ghost" style={{ padding: "6px 12px" }} disabled={page <= 0} onClick={() => setPage(p => Math.max(0, p - 1))}>{T("ก่อนหน้า", "Previous", "上一页")}</button>
            <button type="button" data-blog-next className="songbtn ghost" style={{ padding: "6px 12px" }} disabled={!more} onClick={() => setPage(p => p + 1)}>{T("ถัดไป", "Next", "下一页")}</button>
          </span>
        </div>}
        {rows === null ? "…" : rows.length === 0 ? <div style={{ color: "var(--muted)", padding: 16, textAlign: "center" }}>{deb ? T("ไม่พบบทความที่ตรงกับคำค้น", "No articles match that search", "没有符合搜索的文章") : T("ยังไม่มีบทความ กด “เขียนบทความใหม่” เพื่อเริ่ม", "No articles yet — tap “Write a new article” to start", "暂无文章，点“写新文章”开始")}</div> : rows.map(r => (
          <div key={r.id} data-blog-row data-blog-slug={r.slug} style={{ display: "flex", gap: 10, alignItems: "center", background: "var(--card)", border: "1px solid var(--bd, #eadfd4)", borderRadius: 12, padding: "10px 12px", marginBottom: 8 }}>
            {r.cover_url ? <img src={r.cover_url} alt="" style={{ width: 52, height: 52, objectFit: "cover", borderRadius: 8 }} /> : <div style={{ width: 52, height: 52, borderRadius: 8, background: "var(--card2, #f4ece4)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>📄</div>}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.title}</div>
              <div style={{ fontSize: 12, color: "var(--muted)" }}>{r.lang.toUpperCase()} · {r.slug} · {catName(r.category || "tips", lang)}</div>
              <div style={{ fontSize: 12, fontWeight: 700, color: r.published ? "#1e6b3a" : "#a8651a" }}>{r.published ? "● " + T("เผยแพร่แล้ว", "Published", "已发布") : "○ " + T("ฉบับร่าง", "Draft", "草稿")}</div>
            </div>
            <button className="songbtn ghost" onClick={() => { setF({ ...EMPTY, ...r, category: r.category || "tips", cover_url: r.cover_url || "", cover_alt: r.cover_alt || "", coverAltOn: Object.prototype.hasOwnProperty.call(r, "cover_alt") }); setPrev(false); setMsg(null); }}>{T("แก้ไข", "Edit", "编辑")}</button>
          </div>
        ))}
      </>) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={lab}>1 · {T("ภาษาของบทความ", "Article language", "文章语言")}</div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {ALL_LANGS.map(l => <button key={l} type="button" data-blog-setlang={l} onClick={() => set("lang", l)} className={f.lang === l ? "songbtn" : "songbtn ghost"} style={{ flex: "1 0 auto" }}>{LANG_META[l].name}</button>)}
          </div>
          <div style={lab}>2 · {T("หมวดหมู่", "Category", "分类")}</div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {BLOG_CATS.map(c => <button key={c.id} type="button" onClick={() => set("category", c.id)} className={f.category === c.id ? "songbtn" : "songbtn ghost"} style={{ padding: "8px 12px" }}>{c.icon} {catLabel(c, lang)}</button>)}
          </div>
          <div style={lab}>3 · {T("หัวข้อ", "Title", "标题")}</div>
          <input dir={dirOf(f.lang)} style={{ ...inp, fontSize: 18, fontWeight: 700 }} placeholder={T("หัวข้อบทความ", "Article title", "文章标题")} value={f.title} onChange={e => set("title", e.target.value)} />
          <div style={lab}>4 · {T("คำโปรยสั้น ๆ (แสดงในรายการและ Google)", "Short summary (shown in the list and on Google)", "简短摘要（显示在列表和 Google 中）")}</div>
          <input dir={dirOf(f.lang)} style={inp} maxLength={200} value={f.excerpt} onChange={e => set("excerpt", e.target.value)} />
          <div style={lab}>5 · {T("รูปปก", "Cover picture", "封面图")}</div>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            {f.cover_url ? <img src={f.cover_url} alt="" style={{ width: 96, height: 64, objectFit: "cover", borderRadius: 8 }} /> : <div style={{ width: 96, height: 64, borderRadius: 8, background: "var(--card2, #f4ece4)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--muted)", fontSize: 12 }}>{T("ไม่มีรูป", "No picture", "无图片")}</div>}
            <button type="button" style={tb} disabled={up} onClick={() => coverRef.current && coverRef.current.click()}>📷 {f.cover_url ? T("เปลี่ยนรูป", "Change", "更换") : T("อัปโหลดรูปปก", "Upload cover", "上传封面")}</button>
            {f.cover_url && <button type="button" style={tb} onClick={() => set("cover_url", "")}>✕</button>}
            <input ref={coverRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden onChange={e => pick(e, "cover")} />
          </div>
          <input data-blog-cover-alt style={inp} maxLength={180} placeholder={T("คำอธิบายรูปปก สำหรับผู้ที่มองไม่เห็นรูป (ไม่บังคับ)", "Cover description, for people who cannot see the picture (optional)", "封面说明，给看不到图片的人（可选）")} value={f.cover_alt || ""} onChange={e => set("cover_alt", e.target.value)} />
          <div style={lab}>6 · {T("เนื้อหา", "Content", "正文")}</div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            <button type="button" style={tb} onClick={() => insert("\n# ", "\n", T("หัวข้อใหญ่", "Heading", "大标题"))}>H1</button>
            <button type="button" style={tb} onClick={() => insert("\n## ", "\n", T("หัวข้อรอง", "Subheading", "小标题"))}>H2</button>
            <button type="button" style={tb} onClick={() => insert("**", "**", T("ตัวหนา", "bold", "加粗"))}><b>B</b></button>
            <button type="button" style={tb} onClick={() => insert("\n- ", "", T("รายการ", "item", "列表项"))}>• {T("รายการ", "List", "列表")}</button>
            <button type="button" data-blog-link style={tb} onClick={addLink}>🔗 {T("ใส่ลิงก์", "Link", "链接")}</button>
            <button type="button" data-blog-img style={tb} disabled={up} onClick={() => imgRef.current && imgRef.current.click()}>🖼 {T("ใส่รูป", "Picture", "图片")}</button>
            <input ref={imgRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden onChange={e => pick(e, "body")} />
          </div>
          <textarea ref={taRef} data-blog-body dir={dirOf(f.lang)} style={{ ...inp, minHeight: 300, lineHeight: 1.7 }} placeholder={T("พิมพ์บทความที่นี่ — ใช้ปุ่มด้านบนเพื่อใส่หัวข้อ ตัวหนา ลิงก์ และรูปตรงตำแหน่งเคอร์เซอร์", "Write here — use the buttons above for headings, bold, links and pictures at the cursor", "在此写作 — 用上方按钮在光标处插入标题、加粗、链接和图片")} value={f.body} onChange={e => set("body", e.target.value)} />
          <div style={lab}>7 · {T("ลิงก์สั้นของบทความ (ไม่ต้องกรอกก็ได้)", "Article web address (optional)", "文章网址名（可选）")}</div>
          <input style={inp} placeholder="piano-posture" value={f.slug} onChange={e => set("slug", e.target.value)} />
          <div style={{ fontSize: 12, color: "var(--muted)", marginTop: -6 }}>{T("ใช้ตัวอักษรอังกฤษ ตัวเลข และ - เท่านั้น ถ้าเขียนบทความเดียวกันหลายภาษา ให้ใช้ลิงก์สั้นเดียวกัน ระบบจะเชื่อมภาษาให้อัตโนมัติ", "Letters, numbers and - only. Use the same address for the same article in other languages and they link up for search engines.", "仅限字母、数字和 -。同一篇文章的不同语言版本请使用相同网址名，搜索引擎会自动关联。")}</div>
          {/\{\{IMG:[^}]+\}\}/.test(f.body || "") && <div data-blog-img-token-warn style={{ fontSize: 13, color: "#b3261e" }}>{T("ตัวยึด {{IMG:…}} ในเนื้อหาจะไม่กลายเป็นรูปบนเว็บ โปรดลบออกแล้วใส่รูปด้วยปุ่ม Picture", "The {{IMG:…}} placeholder in the text will not become a picture on the site. Remove it and add the picture with the Picture button.", "正文里的 {{IMG:…}} 占位符不会在网站上变成图片。请删掉，然后用 Picture 按钮插入图片。")}</div>}
          <label style={{ fontSize: 14, display: "flex", gap: 8, alignItems: "center" }}><input type="checkbox" checked={prev} onChange={e => setPrev(e.target.checked)} style={{ width: 18, height: 18 }} /> 👁 {T("ดูตัวอย่างบทความ", "Preview the article", "预览文章")}</label>
          {prev && <div data-blog-preview dir={dirOf(f.lang)} style={{ border: "1px dashed var(--bd, #e2d8cf)", borderRadius: 12, padding: 14, background: "var(--card)" }}>{f.cover_url && <img src={f.cover_url} alt="" style={{ width: "100%", borderRadius: 10, marginBottom: 8 }} />}<h2 style={{ marginTop: 0 }}>{f.title}</h2><BlogBody text={f.body} /></div>}
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", position: "sticky", bottom: 0, background: "var(--bg, #faf6f1)", padding: "10px 0" }}>
            <button className="songbtn" disabled={busy || up} data-blog-publish onClick={() => save(true)} style={{ flex: 2 }}>{f.published ? T("อัปเดตและเผยแพร่", "Update & publish", "更新并发布") : T("เผยแพร่เลย", "Publish now", "立即发布")}</button>
            <button className="songbtn ghost" disabled={busy || up} data-blog-draft onClick={() => save(false)} style={{ flex: 1 }}>{T("เก็บเป็นฉบับร่าง", "Save draft", "存草稿")}</button>
            <button className="songbtn ghost" onClick={() => setF(null)}>{T("ยกเลิก", "Cancel", "取消")}</button>
            {f.id && <button className="songbtn ghost" style={{ color: "#b3261e", borderColor: "#b3261e" }} onClick={() => del(f.id, f._src)}>{T("ลบ", "Delete", "删除")}</button>}
          </div>
        </div>
      )}
    </div>
  );
}
