-- supabase/blog2/schema.sql — the blog table of the SECOND blog project (Supabase project "tiga-blog", ref fqbcibccgseizktjacgm).
-- NOT applied anywhere yet. Apply once, by hand: Supabase dashboard -> project tiga-blog -> SQL Editor -> paste this whole file -> Run. It is idempotent (safe to run twice) and touches only the public.blog_posts table
-- and three helper functions it owns in THIS project; it never reads or changes the old project (tiga-piano-ai, gsaqgbracxnucdmtmcxz).
--
-- It mirrors public.blog_posts of the old project as it is today (columns, defaults, constraints, indexes, the two BEFORE triggers), read through information_schema / pg_indexes / pg_constraint /
-- pg_policies / pg_get_functiondef on 2026-12-06 (metadata only, no row was read). Differences, on purpose:
--   * author_id has NO foreign key: the new project has its own auth.users, which does not contain the admin's old-project id. The id is kept as a plain uuid (the server route fills it with the verified admin).
--   * ACCESS: the old table lets "top admin" (is_top_admin(), a session of that project) insert / update / delete. Here NOBODY but the service role can write: the admin's login lives in the OLD project,
--     so a policy keyed on a new-project session could never be satisfied. Writes go through api/blog2-admin.js (it verifies the old-project admin session, then writes with BLOG2_SUPABASE_SERVICE_ROLE_KEY,
--     which bypasses RLS) and through the GitHub workflow blog-translation-insert (same key). Public (anon / authenticated) may SELECT PUBLISHED rows only; drafts are invisible to the browser,
--     so the admin list of the new project is read by the server route as well.
--   * The page-view counters (blog_hit / blog_view_counts / blog_stats and their tables) stay in the OLD project; they do not know new articles yet (blog_hit answers -1 for a slug it does not hold), so new
--     articles show no view count until those functions are copied here. Not needed to publish.

create table if not exists public.blog_posts (
  id          uuid        primary key default gen_random_uuid(),
  lang        text        not null,
  slug        text        not null,
  title       text        not null,
  excerpt     text        not null default '',
  body        text        not null default '',
  category    text        not null default 'tips',
  cover_url   text,
  published   boolean     not null default false,
  author_id   uuid,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  live_only   boolean     not null default false,
  cover_alt   text,
  constraint blog_posts_lang_slug_key  unique (lang, slug),
  constraint blog_posts_category_check check (category = any (array['tips','theory','songs','news','story'])),
  constraint blog_posts_lang_check     check (lang = any (array['th','en','zh','ja','ko','ru','hi','es','fr','ar','de']))
);

create index if not exists blog_posts_lang_pub_idx on public.blog_posts using btree (lang, published, created_at desc);
create index if not exists blog_posts_slug_idx     on public.blog_posts using btree (slug);

-- ── helper functions, copied verbatim from the old project (price text safety net + old-host link guard); the triggers below call them on every insert / update of body or lang ──
create or replace function public.blog_fix_price_text(p_lang text, p_body text)
 returns text language plpgsql immutable
as $function$
declare b text := p_body; nb text := chr(160);
begin
  if b is null or p_lang is not distinct from 'th' then return b; end if;
  if p_lang = 'zh' then
    b := regexp_replace(b, '(^|[^0-9])799 ?泰铢', '\1¥176', 'g');
    b := regexp_replace(b, '(^|[^0-9])799[ ' || nb || ']?THB', '\1¥176', 'g');
  else
    b := regexp_replace(b, '(^|[^0-9])799[ ' || nb || ']?THB', '\1US$24.99', 'g');
    b := regexp_replace(b, '(^|[^0-9])THB[ ' || nb || ']?799(?![0-9])', '\1US$24.99', 'g');
    b := regexp_replace(b, '(^|[^0-9])฿[ ' || nb || ']?799(?![0-9])', '\1US$24.99', 'g');
    b := regexp_replace(b, '(^|[^0-9])799(?![0-9])[ ' || nb || ']?(baht|Baht|BAHT)', '\1US$24.99', 'g');
    b := regexp_replace(b, '(^|[^0-9])799タイバーツ', '\1US$24.99', 'g');
    b := regexp_replace(b, '(^|[^0-9])799バーツ', '\1US$24.99', 'g');
    b := regexp_replace(b, '(^|[^0-9])799바트', '\1US$24.99', 'g');
  end if;
  return b;
end $function$;

create or replace function public.blog_normalize_price()
 returns trigger language plpgsql
as $function$
begin
  new.body := public.blog_fix_price_text(new.lang, new.body);
  return new;
end $function$;

create or replace function public.blog_host_guard()
 returns trigger language plpgsql
as $function$
begin
  if new.body like '%tigaalpha.github.io%' then
    new.body := regexp_replace(new.body, 'https://tigaalpha\.github\.io/(landing[a-z-]*/?)(?![?a-z0-9_.~%/-])', 'https://www.tigaalpha.com/\1?utm_source=blog&utm_medium=seo&utm_campaign=' || new.slug, 'g');
    new.body := replace(new.body, 'https://tigaalpha.github.io/', 'https://www.tigaalpha.com/');
  end if;
  return new;
exception when others then
  return new;
end $function$;

drop trigger if exists blog_posts_normalize_price on public.blog_posts;
create trigger blog_posts_normalize_price before insert or update of body, lang on public.blog_posts for each row execute function public.blog_normalize_price();
drop trigger if exists trg_blog_host_guard on public.blog_posts;
create trigger trg_blog_host_guard before insert or update of body on public.blog_posts for each row execute function public.blog_host_guard();

-- ── row level security ──
alter table public.blog_posts enable row level security;

drop policy if exists blog_read_published on public.blog_posts;
create policy blog_read_published on public.blog_posts for select to anon, authenticated using (published);
-- no insert / update / delete policy on purpose: only the service role (which bypasses RLS) can write.

revoke all on public.blog_posts from anon, authenticated;
grant select on public.blog_posts to anon, authenticated;
grant all on public.blog_posts to service_role;

-- ── after running it, in the same editor ──
--   select count(*) from public.blog_posts;                                             -- 0
--   select policyname, cmd, roles, qual from pg_policies where tablename = 'blog_posts';   -- one row: blog_read_published, SELECT
--   select relrowsecurity from pg_class where oid = 'public.blog_posts'::regclass;         -- true
