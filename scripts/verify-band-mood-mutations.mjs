#!/usr/bin/env node
/* verify-band-mood-mutations.mjs — can the mood checks FAIL?

     node scripts/verify-band-mood-mutations.mjs      (about a minute; no browser)

   Every rule of play-along-mood.ts that came out of the 2026-12-11 review has a check in the model section of verify-band-mood.mjs. A
   check that cannot fail proves nothing, so this script takes each rule out in turn and demands that the model section then reports at
   least one FAIL. The rule is taken out of a COPY of the source (in this run's own folder under node_modules); the real file is only
   read. A mutation whose text is no longer found in the source is an error too: the list below has to follow the code. */
import { readFileSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join } from "node:path";

const SRC = readFileSync("play-along-mood.ts", "utf8");
const DIR = `node_modules/.tmp-band-mood-mut-${process.pid}`;
rmSync(DIR, { recursive: true, force: true }); mkdirSync(DIR, { recursive: true });
/* [what is taken out, the text in the source, what replaces it] */
const MUTATIONS = [
  ["the pulse is counted from 55 bpm again (it is 45)", "clamp((f.bpm - 45) / 95, 0, 1)", "clamp((f.bpm - 55) / 95, 0, 1)"],
  ["a tune on the practice ceiling gets nothing for the share of it that runs", " + (f.capped ? 0.2 * f.runShare : 0);", ";"],
  ["a tempo on the practice ceiling counts against the tune's valence", "tV = f.capped ? Math.max(0, tV0) : tV0;", "tV = tV0;"],
  ["a tempo mark or a form in the title is not read", "of PACE) if (re.test(title)) {", "of PACE) if (false && re.test(title)) {"],
  ["a lively minor piece is never a dance", 'dance = hintDark === "spirited" || (!STORMY[genre] && !learned);', "dance = false;"],
  ["a fugue is read like any other piece", "const learned = LEARNED.test(title),", "const learned = false,"],
  ["the stored tempo alone makes a storm", "moves = f.nps >= 2,", "moves = true,"],
  ["a title word's valence is added before the character is read from the notes", "{ a += da; hintDv = dv; hint = ch;", "{ a += da; v += dv; hintDv = dv; hint = ch;"],
  ["a word that names a lively character is accepted on a calm tune", "(MOOD_CENTRE[c][1] < 0.5 || a >= 0.36)", "true"],
  ["a bright title word against an agreed minor key no longer leaves the band plain", "else against = side(hint) > 0 && side(ch) < 0;", "else against = false;"],
  ["a five-note scale counts as a minor key two readings agree on", "const pentatonic = used.length <= 5 &&", "const pentatonic = false && used.length <= 5 &&"],
  ["2/4 alone makes a march", "const marchLike = f.dottedShare > 0.18 ||", "const marchLike = f.bpb === 2 || f.dottedShare > 0.18 ||"],
  ["a dark band is played on any evidence", 'const sure = !DARK[ch] || from === "override"', 'const sure = true || !DARK[ch] || from === "override"'],
  ["the seven pieces named at the closing read are left to arithmetic", /  mozart_string_quartet_no_17_hunt_i_k_458:[^\n]*\n[^\n]*\n  finlandia: "tender", tristesse_ch: "nostalgic", caprice24: "spirited",\n/, ""],
];
let caught = 0, bad = 0;
for (const [name, from, to] of MUTATIONS) {
  const hits = typeof from === "string" ? SRC.split(from).length - 1 : (from.test(SRC) ? 1 : 0);
  if (hits !== 1) { bad++; console.log(`FAIL  ${name}: the text to take out occurs ${hits} times in play-along-mood.ts (the list has to follow the code)`); continue; }
  const file = join(DIR, "play-along-mood.ts");
  writeFileSync(file, SRC.replace(from, to));
  const r = spawnSync(process.execPath, ["scripts/verify-band-mood.mjs"], { env: { ...process.env, ONLY: "model", MOOD_SRC: file }, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  const out = (r.stdout || "") + (r.stderr || ""), fails = out.split("\n").filter((l) => l.startsWith("FAIL")), ran = /\d+ PASS, \d+ FAIL/.test(out);
  if (ran && fails.length && r.status === 1) { caught++; console.log(`PASS  ${name}: ${fails.length} check${fails.length > 1 ? "s" : ""} fail${fails.length > 1 ? "" : "s"}\n          ${fails.map((l) => l.slice(6, 130)).join("\n          ")}`); }
  else { bad++; console.log(`FAIL  ${name}: ${ran ? "no check noticed" : "the model section did not run: " + out.slice(-300)}`); }
}
rmSync(DIR, { recursive: true, force: true });
/* and the source as it is must pass, or "it fails" above means nothing */
const base = spawnSync(process.execPath, ["scripts/verify-band-mood.mjs"], { env: { ...process.env, ONLY: "model", MOOD_SRC: "" }, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
const clean = base.status === 0 && /\d+ PASS, 0 FAIL/.test(base.stdout || "");
console.log(`${clean ? "PASS" : "FAIL"}  the source as it is passes the model section (${((base.stdout || "").match(/\d+ PASS, \d+ FAIL/) || ["did not run"])[0]})`);
console.log(`\n${caught + (clean ? 1 : 0)} PASS, ${bad + (clean ? 0 : 1)} FAIL   (${MUTATIONS.length} rules taken out one at a time)`);
process.exit(bad || !clean ? 1 : 0);
