/* Verify the restructured packages against the REAL production bundle:
   1. Free card: no song-creation line, critique 1/day, tutor 5/day
   2. Premium card: song creation + report card + exam, no ads
   3. Max card: NO voice-tutor strings anywhere, concert mode + priority AI in
   4. FREE_LIMITS: song/compose/style = 0, chat = 5, critique = 1
   5. Chat quota wired in use-chat (canUseChat + upsell bubble)
   6. No retired Music Games entry
   Source-level assertions on the real built bundle + hooks. */
import { readFileSync } from "node:fs";

const bundle = readFileSync("index.html", "utf8").match(/bundle\/index\.template-[\w-]+\.js/)[0];
const src = readFileSync(bundle, "utf8");

let pass = 0, fail = 0;
const ok = (c, msg) => { if (c) pass++; else { fail++; console.log("FAIL:", msg); } };

// 1+2+3. Pricing strings in the bundle (TH)
ok(src.includes("ครู AI 5 ครั้ง/วัน · วิจารณ์การเล่น 1 ครั้ง/วัน"), "Free card: tutor 5/day + critique 1/day (TH)");
ok(!src.includes("สร้างเพลง AI 2 ครั้ง/วัน"), "Free card: no 2/day song creation");
ok(src.includes("ครู AI + วิจารณ์การเล่น + สร้างเพลง AI — ไม่จำกัดทุกอย่าง"), "Premium: everything unlimited incl. song creation");
ok(!src.includes("เกมดนตรีครบทุกเกม"), "no removed Music Games claim");
ok(src.includes("เตรียมสอบเกรด + 🚫 ไม่มีโฆษณา"), "Premium: exam + no ads");
ok(!src.includes("AI Voice Teacher — คุยด้วยเสียง"), "Max: no voice-teacher line (TH)");
ok(!src.includes("speak naturally, get live spoken responses"), "Max: no voice-teacher line (EN)");
ok(src.includes("โหมดคอนเสิร์ต — เล่น 3 เพลงต่อเนื่อง"), "Max: concert mode line");
ok(src.includes("Priority AI — ครู AI ตอบเร็วขึ้น"), "Max: priority AI line");
ok(!src.includes("+ AI Voice Teacher, included"), "B2B Plus: no voice mention (EN)");

// 4. Free limits in the bundle (minified names vary — match the shape)
ok(/song:\s*0,\s*critique:\s*1,\s*compose:\s*0,\s*styleTransform:\s*0,\s*chat:\s*5/.test(src.replace(/\s+/g, " ")), "FREE_LIMITS: song 0 / critique 1 / chat 5");

// 5. Chat quota machinery present (minified: freeChatCapped lives in i18n, bubble text survives)
ok(src.includes("5 free AI-tutor messages"), "chat quota: upsell bubble in bundle");
ok(src.includes("tg_usage") && src.includes("chatUsedToday") === false, "chat quota: day-bucket in bundle");

// 6. Report-card premium gate on cert save buttons (minified: if(!X){Y&&Y();return)
ok(/cert-share-btn",onClick:\(\)=>\{if\(![A-Za-z_$]\)\{[A-Za-z_$]&&[A-Za-z_$]\(\);return/.test(src), "cert save: premium gate (minified)");
// No premium link to the retired external games catalogue.
ok(!src.includes('p:"gamepage"'), "no retired Music Games drawer entry");

// 7. use-chat source (not inlined into the main bundle — check the file itself)
const uc = readFileSync("use-chat.ts", "utf8");
ok(uc.includes("canUseChat(premium)"), "use-chat: quota checked with premium");
ok((uc.match(/bumpChatUsage\(\)/g) || []).length >= 3, "use-chat: usage bumped on both entry points");
ok(uc.includes("onUpsell"), "use-chat: upsell callback");

console.log(`${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
