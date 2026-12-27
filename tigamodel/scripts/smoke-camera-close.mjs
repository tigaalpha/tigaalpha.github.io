// Exercise the real recap guard, explicit save and discard paths. The frame
// counter is now cleared before the save decision, not after payment.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import url from "node:url";

const __dirname = path.dirname(url.fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..", "..");

let passed = 0, failed = 0;
function check(label, fn) {
  try { fn(); passed++; console.log(`  ✅ ${label}`); }
  catch (e) { failed++; console.log(`  ❌ ${label}\n     ${e.message}`); }
}

async function main() {
  console.log("camera coach close/back smoke:");

  check("Closing, saving once, discarding and repeated taps on the real overlay", () => {
    execFileSync(process.execPath, ["scripts/smoke-camera-overlay.mjs"], { cwd: ROOT, stdio: "inherit" });
  });

  check("UI — back arrow top-left wired to exitCamera", () => {
    const ov = fs.readFileSync(path.join(ROOT, "CameraCoachOverlay.tsx"), "utf8");
    if (!ov.includes('aria-label={lc.back}')) throw new Error("no back arrow");
    if (!ov.includes('onClick={exitCamera}>←</button>')) throw new Error("arrow not wired");
    if (!ov.includes('<button className="cbtn" onClick={exitCamera}>{lc.close}</button>')) throw new Error("header close missing");
  });

  check("COPY — simple, friendly, 3 languages", () => {
    const i18n = fs.readFileSync(path.join(ROOT, "i18n.ts"), "utf8");
    for (const s of [
      "ยกมือขึ้นให้กล้องเห็น — แอปจะบอกว่ามือคุณวางถูกไหม ทีละข้อ",
      /* TH copy updated by the camera game layer (6ac3e1b1) — the test's intent is unchanged: every language must state how to leave */
      "ยกมือขึ้นให้กล้องเห็นเพื่อเริ่มเก็บคะแนน · กดปุ่ม ← หรือคำว่า ปิด เพื่อออกเสมอ",
      "Raise your hands — the app checks your hand shape",
      "tap ← or Close to leave anytime",
      "把手举到镜头前",
      "点 ← 或 关闭 随时退出",
    ]) if (!i18n.includes(s)) throw new Error("missing: " + s.slice(0, 30));
  });

  console.log(`\n  ${passed} passed, ${failed} failed`);
  if (failed > 0) process.exit(1);
}

main().catch((e) => { console.error("SMOKE FAIL:", e.message); process.exit(1); });
