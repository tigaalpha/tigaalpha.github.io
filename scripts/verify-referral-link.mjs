#!/usr/bin/env node
/* verify-referral-link.mjs — Step 3.4: share links back to www.tigaalpha.com with the referral code, and the ?ref= capture.
     node scripts/verify-referral-link.mjs        (no browser; transpiles the REAL share-links.ts and local-identity.ts with esbuild and runs them against a fake browser)
   (a) buildShareUrl: the real domain, utm_source=share, utm_medium, utm_campaign, and ref=<code> only when the currently authenticated profile owns the code;
   (b) no user-visible share point still prints the old github.io host (share points are named; comments and the studio / OTA / edge-function files are not share points);
   (c) ?ref= is stored (tg_ref, 30 days), an invalid code is not, an old one expires, and the code rides handoffUrl; nothing here needs the landing page to work differently (it only calls attributionEvent). */
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath, pathToFileURL } from "node:url";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const { build } = await import(pathToFileURL(path.join(ROOT, "node_modules/esbuild/lib/main.js")).href);
const tmp = path.join(ROOT, "node_modules/.cache"); fs.mkdirSync(tmp, { recursive: true });
const load = async (entry, name) => { const r = await build({ entryPoints: [path.join(ROOT, entry)], bundle: true, format: "esm", write: false, platform: "node", logLevel: "silent" }); const f = path.join(tmp, name + ".mjs"); fs.writeFileSync(f, r.outputFiles[0].text); return import(pathToFileURL(f).href + "?t=" + Date.now()); };
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.error("FAIL", m); } else console.log("ok  ", m); };
const store = {}; let search = "", href = "https://www.tigaalpha.com/";
globalThis.localStorage = { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } };
globalThis.window = { location: { get search() { return search; }, get href() { return href; }, origin: "https://www.tigaalpha.com", pathname: "/" }, history: { state: null, replaceState() {} } };
Object.defineProperty(globalThis, "navigator", { value: { userAgent: "Mozilla/5.0 (Linux; Android 13) Chrome/120 Mobile Safari/537.36", language: "en-US" }, configurable: true });
globalThis.document = { referrer: "" };
const S = await load("share-links.ts", "share-links-ref");
const u0 = new URL(S.buildShareUrl({ medium: "line", campaign: "song" }));
ok(u0.origin === "https://www.tigaalpha.com" && u0.pathname === "/landing/" && u0.searchParams.get("utm_source") === "share" && u0.searchParams.get("utm_medium") === "line" && u0.searchParams.get("utm_campaign") === "song" && !u0.searchParams.has("ref"), "buildShareUrl: real domain, utm_source=share, medium, campaign, no ref while the code is unknown");
store["tg_my_ref"] = "AB3K9XZ";
ok(!S.buildShareUrl({ medium: "copy" }).includes("ref="), "legacy stored code never used by the share builder");
S.setShareAccount("account-a");
ok(!store["tg_my_ref"], "legacy persisted code cleared");
S.setShareReferral("account-a", "ab3k9xz");
const u1 = new URL(S.buildShareUrl({ medium: "native" }));
ok(u1.searchParams.get("ref") === "AB3K9XZ" && !u1.searchParams.has("utm_campaign"), "only matching current profile code rides as ref");
ok(S.shareUrl("copy").includes("ref=AB3K9XZ") && S.shareUrl("copy").includes("utm_medium=copy"), "existing shareUrl points use the same verified builder");
ok(!S.buildShareUrl({ medium: "copy", accountId: null }).includes("ref="), "guest share with explicit null account does not use member code");
S.setShareAccount("account-b");
ok(!S.shareUrl("copy").includes("ref="), "account switch clears the prior code immediately");
S.setShareReferral("account-a", "AB3K9XZ");
ok(!S.shareUrl("copy").includes("ref="), "late profile response from a previous account cannot restore prior code");
S.setShareReferral("account-b", "<script>x");
ok(!S.shareUrl("copy").includes("ref="), "invalid code is never sanitized into a false referral");
S.setShareReferral("account-b", "BC4M9XY");
let sent = null, copied = null;
Object.defineProperty(globalThis, "navigator", { configurable: true, value: { share: async d => { sent=d; }, clipboard: { writeText: async v => { copied=v; } } } });
ok((await S.shareAppInvite("account-b")).status === "shared" && sent.url.includes("ref=BC4M9XY") && sent.url.includes("utm_medium=native"), "native sheet mock receives current verified referral, no external share");
Object.defineProperty(globalThis, "navigator", { configurable: true, value: { share: async () => { throw Object.assign(new Error("cancel"), { name: "AbortError" }); }, clipboard: { writeText: async v => { copied=v; } } } });
ok((await S.shareAppInvite("account-b")).status === "cancelled" && copied === null, "dismissed native sheet does not silently copy");
Object.defineProperty(globalThis, "navigator", { configurable: true, value: { clipboard: { writeText: async v => { copied=v; } } } });
ok((await S.shareAppInvite(null)).status === "copied" && !copied.includes("ref=") && copied.includes("utm_medium=copy"), "guest clipboard fallback has only share attribution");
Object.defineProperty(globalThis, "navigator", { configurable: true, value: { clipboard: { writeText: async () => { throw Error("denied"); } } } });
ok((await S.shareAppInvite("account-b")).status === "manual", "clipboard denial offers manual-copy fallback");
S.setShareAccount(null);
ok(!S.shareUrl("line").includes("ref="), "signout clears share code");
const guestPath = S.sharedGuestPath("?ref=AB3K9XZ&utm_source=share&utm_medium=native&utm_campaign=invite&wall=signup&song=invalid");
const gp = new URL(guestPath, "https://www.tigaalpha.com/");
ok(gp.pathname === "/" && gp.hash === "#pathway" && gp.searchParams.get("ref") === "AB3K9XZ" && gp.searchParams.get("utm_campaign") === "invite" && !gp.searchParams.has("wall") && !gp.searchParams.has("song"), "shared arrival routes to the existing guest Pathway with original attribution but no gate/song flags");
ok(S.sharedGuestPath("?utm_source=ad") === null, "non-share landing visitor is unchanged");
Object.defineProperty(globalThis, "navigator", { value: { userAgent: "Mozilla/5.0 (Linux; Android 13) Chrome/120 Mobile Safari/537.36", language: "en-US" }, configurable: true });
// (b) share points
const shareFiles = ["App.tsx", "SongPlayOverlay.tsx", "ReferralDashboard.tsx", "adventure.tsx", "share-links.ts", "PianoLevelQuiz.tsx"];
for (const f of shareFiles) { const t = fs.readFileSync(path.join(ROOT, f), "utf8").split("\n").filter((l) => /tigaalpha\.github\.io/.test(l) && !/^\s*(\/\/|\/\*|\*)/.test(l) && !/\/\*.*tigaalpha\.github\.io/.test(l)); ok(t.length === 0, f + ": no user-visible old-domain text (" + t.length + ")"); }
const cat = fs.readFileSync(path.join(ROOT, "i18n-src/catalog.json"), "utf8"); ok(!/tigaalpha\.github\.io/.test(cat), "the translation catalog has no old-domain text");
// (c) ?ref=
const L = await load("local-identity.ts", "local-identity-ref");
for (const k of Object.keys(store)) delete store[k];
search = "?ref=ab3k9xz&utm_source=share"; L.captureRef();
ok(L.readRef() === "AB3K9XZ", "?ref= is stored (upper-case) and read back");
for (const k of Object.keys(store)) delete store[k]; search = "?ref=<b>"; L.captureRef(); ok(L.readRef() === null, "an invalid code is not stored");
search = "?ref=ABCDEFG"; L.captureRef(); const j = JSON.parse(store["tg_ref"]); j.at = Date.now() - 31 * 864e5; store["tg_ref"] = JSON.stringify(j); ok(L.readRef() === null, "a code older than 30 days is ignored");
search = "?ref=ABCDEFG"; L.captureRef(); const h = L.handoffUrl("https://www.tigaalpha.com/", { lg: "en", via: "mail" }); ok(/[?&]ref=ABCDEFG/.test(h), "the code rides the magic-link / handoff address");
L.clearRef(); ok(L.readRef() === null, "clearRef removes it");
const sql = fs.readFileSync(path.join(ROOT, "supabase-referral-migration.sql"), "utf8");
ok(/reward_enabled": false/.test(sql) && /on conflict \(key\) do nothing/.test(sql), "the SQL file ships the reward switched OFF and does not overwrite an existing setting");
ok(/referee_id uuid not null unique/.test(sql) && /v_created < now\(\) - interval '7 days'/.test(sql) && /v_ref = me/.test(sql), "the SQL file: one claim per account, accounts older than 7 days and your own code are refused");
console.log(fail ? `\n${fail} FAILED` : "\nall passed"); process.exit(fail ? 1 : 0);
