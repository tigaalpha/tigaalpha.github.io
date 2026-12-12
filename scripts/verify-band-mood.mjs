#!/usr/bin/env node
/* verify-band-mood.mjs — does the band play a happy song and a sad song DIFFERENTLY, in the direction it is meant to?

     node scripts/verify-band-mood.mjs            (about three minutes; no browser, no speakers)
     ONLY=model,devices node scripts/verify-band-mood.mjs
     node scripts/verify-band-mood-mutations.mjs  (about a minute: takes each rule of the model out in turn, in a COPY of the source, and
                                                   demands that the model section then fails; MOOD_SRC names the copy this script reads)

   Owner, 2026-12-10: "the backing track is what controls the player's emotion". Nobody can measure an emotion from here, and this script
   does not claim to. It measures what CAN be measured, with the real code (play-along-mood.ts, play-along-band.ts, songChordBars, the
   real songs of songs-data.ts, rendered by the offline lab scripts/band-audio-lab.mjs):

     model     the mood profile: mode moves valence, tempo and motion move arousal, the named pieces get their named character, all ten
               characters occur among the shipped songs, every song gets a finite profile, the same song always gets the same one; the
               split of characters is printed (all songs, by difficulty, major against minor, the songs stored on the practice ceiling)
               and every rule of 2026-12-11 has a check that was seen to FAIL with the rule taken out (the energy of a tune stored at
               a slowed tempo, the composer's own word, the lively minor dance, the title that never crosses sides, the storm that
               needs notes that move, the fugue, the five-note scale, the split evidence)
     devices   each character books the devices its table names (hand percussion, a heartbeat, the low piano, swells, tremolo, the
               suspended fourth, the lament bass, the pedal, the answering figure, the build and the release), on a fixture song that
               gives every device its chance; a pianist on the microphone gets none of them; no mood books none of them
     same      the same song driven twice books the identical schedule (nothing is random)
     audio     a joyful and a sad song rendered: brightness, events a bar, how low the notes sit, major against minor thirds in the pad,
               the build and its release in dB, how far the phrase moves, how long the band rings after its last chord
     safe      every mood render keeps the band's hard rules: no clipped sample, the band 12 dB or more under the player's own note at
               the 90th percentile, no more than about 90 % of the energy under 250 Hz

   LIMITS: the lab plays the SYNTHESISED fallback of every sampled voice (no MP3 is decoded here) and does not render LFOs (vibrato,
   tremolo); the recorded instruments are checked by verify-band-samples.mjs and verify-band-sampled.mjs. Brightness, density and decibels
   are correlates that the literature associates with perceived emotion; whether a player FEELS anything is not measured anywhere. */
import { execSync } from "node:child_process";
import { mkdirSync, rmSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { loadBand, makeContext, render, appBus, renderMelodyRef, measure, spectrum, bandMix, barCurve, melodyMask, windowDb, SR } from "./band-audio-lab.mjs";

const ONLY = (process.env.ONLY || "").split(",").filter(Boolean);
const want = (k) => !ONLY.length || ONLY.includes(k);
const OUT = `node_modules/.tmp-band-mood-${process.pid}`;      // (its own folder: node_modules is shared by every worktree of this repository, and two runs at once deleted each other's bundles)
rmSync(OUT, { recursive: true, force: true }); mkdirSync(OUT, { recursive: true });
const band = await loadBand();
execSync(`npx esbuild ${JSON.stringify(process.env.MOOD_SRC || "play-along-mood.ts")} --bundle --format=esm --platform=node --outfile=${OUT}/mood.js`, { stdio: "pipe" });
execSync(`npx esbuild music-engine.tsx --bundle --format=esm --platform=node --external:react --outfile=${OUT}/me.js`, { stdio: "pipe" });
execSync(`npx esbuild songs-data.ts --bundle --format=esm --platform=node --outfile=${OUT}/songs.js`, { stdio: "pipe" });
const imp = (f) => import(pathToFileURL(join(process.cwd(), OUT, f)).href);
const MOOD = await imp("mood.js"), me = await imp("me.js"), sd = await imp("songs.js");
if (sd.loadClassicalSongs) { try { await sd.loadClassicalSongs(); } catch (e) { /* the built-in list is enough */ } }
const { SONGS, SONG_GENRES, SONG_TIMESIG } = sd;

let pass = 0, fail = 0;
const check = (name, ok, detail = "") => { if (ok) pass++; else fail++; console.log((ok ? "PASS  " : "FAIL  ") + name + (detail ? "   " + detail : "")); };
const bpbOf = (id) => parseInt(String(SONG_TIMESIG[id] || "4/4").split("/")[0], 10) || 4;
const byId = (id) => SONGS.find((s) => s.id === id);
const noteMidi = (n) => { const m = /^([A-G][#b]?)(-?\d+)$/.exec(n); if (!m) return null; const pc = me._PCI[m[1].toUpperCase()]; return pc == null ? null : (parseInt(m[2], 10) + 1) * 12 + pc; };
const moodOf = (s) => MOOD.songMood(s, { bpb: bpbOf(s.id), genre: SONG_GENRES[s.id] || s.sty || "", key: me.detectSongKey(s) });
const f1 = (x) => (x >= 0 ? "+" : "") + x.toFixed(1);

/* ── drive the real band for a song the way the game does, collect everything it books, and (render: true) what it sounds like ── */
function drive({ bars, bpb, pickup = 0, bpm, style, mood, mel, hand = "right", combo = 12, state = {}, renderIt = false, tail = 4 }) {
  const spb = 60 / bpm, endBeat = bars[bars.length - 1].at + bars[bars.length - 1].len;
  const ctx = makeContext(12345);
  const dest = ctx.createGain(); ctx.outNode = dest;
  globalThis.__LAB = { ac: ctx, bus: dest };
  const b = band.createBand({ bars, beatsPerBar: bpb, pickup, spb, lead: 0, endBeat, hand, level: 2, bpm, style, mel, mood, standIn: true });      // (standIn: no sample is loaded here; the string parts are booked as the labs book them, see play-along-band.ts)
  b.setState({ combo, fever: false, mega: false, pitched: true, soft: false, micOpen: true, ...state });
  const songLen = (endBeat + 1) * spb, entries = [], seen = new WeakSet();
  for (let c = 0; c <= songLen; c += 1 / 90) {
    ctx.currentTime = c; b.pump(c, (t) => t, 1);
    for (const e of b.log) if (!seen.has(e)) { seen.add(e); entries.push(e); }
  }
  const out = { entries, spb, bpb, songLen, endBeat, bars, mel, band: b };
  if (renderIt) { out.dry = render(ctx, songLen + tail); out.wet = appBus(out.dry); }
  return out;
}
function realSong(id, maxBars = 24) {
  const song = byId(id); if (!song) return null;
  const bpb = bpbOf(id), mood = moodOf(song);
  const style = SONG_GENRES[id] || song.sty || mood.style;
  let bars = me.songChordBars(song, 0, { split: true, primary: true, ...band.bandChordOpts(style, mood) });
  bars = bars.filter((x) => x.at < maxBars * bpb);
  const endBeat = bars[bars.length - 1].at + bars[bars.length - 1].len;
  const mel = []; let beat = 0;
  for (const [n, d] of song.seq) { if (n !== "R") { const m = noteMidi(n); if (m != null && beat < endBeat) mel.push({ beat, dur: d, midi: m }); } beat += d; }
  return { song, bpb, mood, style, bars, mel, bpm: song.bpm };
}
const letters = (entries) => new Set(entries.flatMap((e) => (e.mood || "").split("")));
const sched = (entries) => JSON.stringify(entries.map((e) => [e.beat, +e.when.toFixed(5), e.drum, e.parts, e.extras, e.mood, e.notes]));

/* ═══ model ═══ */
if (want("model")) {
  console.log("\n── the mood model ──");
  const named = { ode: "joyful", jingle: "playful", moonlight: "melancholy", mountain_king: "tense", symphony5: "dramatic", clair_lune: "tender", greensleeves: "nostalgic", william_tell: "triumphant", sugar_plum: "mysterious" };
  const got = Object.fromEntries(Object.keys(named).filter(byId).map((id) => [id, moodOf(byId(id))]));
  check("the well-known pieces get the character they are known for", Object.entries(named).every(([id, ch]) => !got[id] || got[id].character === ch), Object.entries(got).map(([id, m]) => `${id}: ${m.character} (v ${m.valence}, a ${m.arousal})`).join(" · "));
  check("valence: Ode to Joy is on the happy side and the Moonlight Sonata on the sad side", got.ode.valence > 0.3 && got.moonlight.valence < -0.3, `${got.ode.valence} against ${got.moonlight.valence}`);
  const cc = byId("can_can") ? moodOf(byId("can_can")) : null;
  check("arousal: the Can-Can is far more energetic than Clair de lune", !cc || cc.arousal - got.clair_lune.arousal > 0.4, cc ? `${cc.arousal} against ${got.clair_lune.arousal}` : "");
  /* the features alone, on tunes no table names: the same eight bars in C major and in C minor, slow and fast */
  const tune = (third, sixth, dur) => ({ id: "fixture_" + third + dur, seq: ["C4", "D4", third, "F4", "G4", sixth, "G4", third, "D4", "C4", third, "G4", "C5", "G4", third, "C4"].map((n) => [n, dur]) });
  const fx = (third, sixth, bpm, dur = 1) => MOOD.songMood({ ...tune(third, sixth, dur), bpm }, { bpb: 4 });
  const majFast = fx("E4", "A4", 138, 0.5), majSlow = fx("E4", "A4", 62, 2), minSlow = fx("Eb4", "Ab4", 60, 2), minFast = fx("Eb4", "Ab4", 150, 0.5);
  check("mode: the same tune in minor has a lower valence than in major, at either tempo", minSlow.valence < majSlow.valence - 0.4 && minFast.valence < majFast.valence - 0.4, `slow ${majSlow.valence} -> ${minSlow.valence}, fast ${majFast.valence} -> ${minFast.valence}`);
  check("tempo: the same tune faster has a higher arousal, in either mode (entrainment: 60-80 calm, 120-140+ energetic)", majFast.arousal > majSlow.arousal + 0.3 && minFast.arousal > minSlow.arousal + 0.3, `major ${majSlow.arousal} -> ${majFast.arousal}, minor ${minSlow.arousal} -> ${minFast.arousal}`);
  const minFastArt = MOOD.songMood({ ...tune("Eb4", "Ab4", 0.5), bpm: 150 }, { bpb: 4, genre: "romantic" });
  check("the four corners read as they should: fast major is joyful or playful, slow major tender, slow minor melancholy, fast minor a spirited dance (in a romantic piece tense or dramatic)",
    ["joyful", "playful"].includes(majFast.character) && majSlow.character === "tender" && minSlow.character === "melancholy" && minFast.character === "spirited" && ["tense", "dramatic"].includes(minFastArt.character),
    `${majFast.character} · ${majSlow.character} · ${minSlow.character} · ${minFast.character} (romantic: ${minFastArt.character})`);
  const all = SONGS.filter((s) => s.seq && s.bpm).map((s) => moodOf(s));
  const count = {}; for (const m of all) count[m.character] = (count[m.character] || 0) + 1;
  check(`every one of the ${all.length} shipped songs gets a finite profile and a device set`, all.every((m) => Number.isFinite(m.valence) && Number.isFinite(m.arousal) && m.valence >= -1 && m.valence <= 1 && m.arousal >= 0 && m.arousal <= 1 && m.dev && m.scale.length === 7 && band.BAND_STYLES[m.style]));
  check("all ten characters occur among the shipped songs", Object.keys(MOOD.MOOD_DEVICES).length === 10 && Object.keys(MOOD.MOOD_DEVICES).every((c) => count[c] > 0), JSON.stringify(count));
  check("the same song always gets the same profile", SONGS.slice(0, 60).every((s) => JSON.stringify(moodOf(s)) === JSON.stringify(moodOf(s))));
  const D = MOOD.MOOD_DEVICES;
  check("the device table: the happy characters are bright, tight and dry, with hand percussion", ["joyful", "playful", "triumphant"].every((c) => D[c].bright > 1 && D[c].late === 0 && D[c].hall <= 0.14 && D[c].perc.length > 0 && !D[c].trem && D[c].drums !== "none"));
  check("the device table: the sad and dark characters are dark, without hand percussion, in a longer hall", ["melancholy", "tense", "dramatic", "mysterious"].every((c) => D[c].bright < 1 && D[c].perc.length === 0 && D[c].tail >= 1.8));
  check("the device table: the calm characters sit behind the beat, legato, with swelling strings", ["tender", "nostalgic", "melancholy"].every((c) => D[c].late > 0 && D[c].stacc > 1 && D[c].swell && D[c].piano && D[c].hall >= 0.2));
  check("the device table: tension is a heartbeat, a pedal and tremolo; drama is tremolo, a lament and timpani", D.tense.drums === "heart" && D.tense.bass === "pedal" && D.tense.trem && D.dramatic.trem && D.dramatic.bass === "lament" && D.dramatic.build === "timp");
  check("the device table: the spirited band (a lively minor dance) is tight and dry with a tambourine, and nothing in it names a mode: a bare fifth, a bouncing bass, no tremolo, no pedal, no lament, no swell",
    D.spirited.color === "open" && D.spirited.bass === "bounce" && !D.spirited.trem && !D.spirited.swell && !D.spirited.piano && D.spirited.perc.join() === "tamb" && D.spirited.late === 0 && D.spirited.stacc < 1 && D.spirited.hall <= 0.14 && !["none", "heart"].includes(D.spirited.drums));
  check("every device field of the ten characters is one the arranger knows (no field added, none missing)", Object.values(D).every((d) => Object.keys(d).sort().join() === Object.keys(D.joyful).sort().join()), Object.keys(D.joyful).sort().join(" "));
  /* the download: what one song fetches (its style's instruments and its mood's), from the shipped manifest */
  const mf = JSON.parse(readFileSync("public/band-samples/manifest.json", "utf8")).instruments;
  let worst = 0, worstOf = "", missing = [];
  for (const st of Object.keys(band.BAND_STYLES)) for (const ch of Object.keys(D)) {
    const names = [...band.bandSampleNames(st, { dev: D[ch] }), "acoustic_grand_piano"];   // the game fetches the player's grand for every song (preloadPianoSamples), whatever the mood
    for (const n of names) if (!mf[n]) missing.push(n);
    const bytes = [...new Set(names)].reduce((a, n) => a + ((mf[n] || {}).bytes || 0), 0);
    if (bytes > worst) { worst = bytes; worstOf = st + " + " + ch; }
  }
  check("no song downloads more than 4 MB of instruments, whatever its style and mood (the player's grand included)", worst <= 4 * 1024 * 1024 && !missing.length, `largest: ${(worst / 1048576).toFixed(2)} MB (${worstOf})${missing.length ? " MISSING " + [...new Set(missing)].join(",") : ""}`);
  check("a slow song gets no hand percussion (nothing hurries a 60-80 bpm pulse)", fx("E4", "A4", 64, 1).dev.perc.length === 0);
  /* 2026-12-11 review: a dark band on a cheerful tune is the worst mistake this model can make, so it is pinned from four sides */
  const DARKCH = ["melancholy", "tense", "dramatic", "mysterious"], isDark = (m) => DARKCH.includes(m.character);
  const bright = ["oh_susanna", "he_whole_world", "surprise_h", "this_old_man", "blue_danube", "waltz_min", "wild_rose", "minuet_boc", "liebestraum", "twinkle", "mary_lamb", "happy_birthday", "old_macdonald", "yankee_doodle"].filter(byId);
  const wrong = bright.filter((id) => isDark(moodOf(byId(id))));
  check(`the well-known bright tunes are not given a dark band (${bright.length} of them, several stored in a way the key detector reads as minor)`, bright.length >= 9 && !wrong.length, wrong.join(", "));
  const titled = (en, third = "E4", sixth = "A4", bpm = 96) => MOOD.songMood({ ...tune(third, sixth, 1), en, bpm }, { bpb: 4, genre: "romantic" });
  const words = [["Waltz in A (Chopin)", "playful"], ["The Erlking", "triumphant"], ["To a Wild Rose", "tense"], ["Music for the Royal Fireworks", "tense"], ["I Have Told You", "nostalgic"], ["Heidenroslein", "tender"]];
  const leaked = words.filter(([en, never]) => { const m = titled(en); return m.from === "title" || (never !== "tender" && m.character === never); });
  check("a word inside another word, or the composer in brackets, never names the mood (hop in Chopin, king in Erlking, old in told)", !leaked.length, leaked.map((x) => x[0]).join(" · ") || words.map(([en]) => `${en}: ${titled(en).character}`).join(" · "));
  const lull = titled("Cradle Song"), marchMinor = titled("Funeral March", "Eb4", "Ab4", 60);
  check("a whole word in the title still does: a cradle song is tender, a funeral march in a minor key is dark and sure", lull.character === "tender" && isDark(marchMinor) && marchMinor.sure === true, `${lull.character} · ${marchMinor.character} sure ${marchMinor.sure}`);
  /* the natural-minor fixture fits a major scale note for note: by the notes alone that is thin evidence for a folk tune, proven once the leading tone is there */
  const thin = MOOD.songMood({ ...tune("Eb4", "Ab4", 2), bpm: 60 }, { bpb: 4, genre: "folk", key: { root: 0, minor: true } });
  const seqLead = tune("Eb4", "Ab4", 2).seq.map(([n, d], i) => [i === 8 ? "B3" : n, d]);
  const proven = MOOD.songMood({ id: "fixture_lead", seq: seqLead, bpm: 60 }, { bpb: 4, genre: "folk", key: { root: 0, minor: true } });
  check("a dark character on thin evidence is marked not sure, and with the leading tone it is proven", isDark(thin) && thin.sure === false && thin.proof !== "proven" && isDark(proven) && proven.sure === true && proven.proof === "proven", `thin: ${thin.character} ${thin.proof} sure ${thin.sure} · with B natural: ${proven.character} ${proven.proof} sure ${proven.sure}`);
  check("every profile says how the mode was proven and whether the band may trust a dark reading", all.every((m) => ["proven", "agreed", "open", "major"].includes(m.proof) && typeof m.sure === "boolean" && (m.sure || isDark(m))));
  const everyday = SONGS.filter((s) => s.seq && s.bpm && ["kids", "folk", "carol", "gospel"].includes(SONG_GENRES[s.id] || s.sty || ""));
  const darkEveryday = everyday.map((s) => [s, moodOf(s)]).filter(([, m]) => isDark(m) && m.sure && m.from !== "override" && m.proof !== "proven" && m.from !== "title");
  check(`no children's song, folk tune, carol or gospel song gets a dark band on the key detector's word alone (${everyday.length} songs)`, everyday.length > 50 && !darkEveryday.length, darkEveryday.slice(0, 6).map(([s]) => s.id).join(", "));
  const d1 = SONGS.filter((s) => s.seq && s.bpm && s.diff === 1), d1dark = d1.filter((s) => { const m = moodOf(s); return isDark(m) && m.sure; });
  check(`among the ${d1.length} beginner songs fewer than three in ten get a dark band (it was 86 of 244 before the review)`, d1dark.length / d1.length < 0.3, `${d1dark.length} of ${d1.length}`);

  /* ── 2026-12-11, lane M: review finding F8 (arousal read from the catalogue's slowed practice tempo) and what reading the beginner songs
     line by line found. Every check from here to the end of the section was run once against the model with its rule taken out and seen
     to FAIL; the comment names the mutation. ── */
  const CALM = ["tender", "nostalgic", "melancholy", "mysterious"], isCalm = (m) => CALM.includes(m.character), isLively = (m) => !isCalm(m);
  const DARKSIDE = [...DARKCH, "spirited"];
  const seqOf = (notes, dur) => notes.map((n) => [n, dur]);
  const lead = (s) => ({ ...s, seq: s.seq.map(([n, d], i) => [i === 8 ? "B3" : n, d]) });      // the C minor fixture with its raised seventh: a proven minor key
  const cMin = { root: 0, minor: true };
  const byTitle = (start) => SONGS.find((s) => (s.en || "").startsWith(start));
  const rowsAll = SONGS.filter((s) => s.seq && s.bpm).map((s) => ({ s, m: moodOf(s), f: MOOD.songFeatures(s, bpbOf(s.id)) }));
  /* the split, printed so that a drift is seen */
  const ORDER = Object.keys(D);
  const split = (label, G) => console.log("        " + label.padEnd(40) + String(G.length).padStart(5) + ORDER.map((c) => String(G.filter((r) => r.m.character === c).length).padStart(11)).join("") + String(G.filter((r) => isDark(r.m) && r.m.sure).length).padStart(11));
  console.log("\n        " + "the split of characters".padEnd(40) + "songs" + ORDER.map((c) => c.padStart(11)).join("") + "  dark band");
  split("all shipped songs", rowsAll);
  for (const d of [1, 2, 3]) split("difficulty " + d, rowsAll.filter((r) => r.s.diff === d));
  split("built-in (not the classical catalogue)", rowsAll.filter((r) => !sd.CLASSICAL_IDS.has(r.s.id)));
  split("major key (as the game reads it)", rowsAll.filter((r) => !r.m.minor));
  split("minor key", rowsAll.filter((r) => r.m.minor));
  split("stored on the practice ceiling", rowsAll.filter((r) => r.f.capped));
  const ceilMajor = rowsAll.filter((r) => r.f.capped && !r.m.minor);
  split("...of them in a major key", ceilMajor);
  console.log("");
  /* F8 · a real tempo. Mutation: the pulse measured from 55 bpm instead of 45. */
  const q = (bpm) => MOOD.songMood({ ...tune("E4", "A4", 1), bpm }, { bpb: 4 });
  check("energy, a real tempo: the same plain tune in quarter notes is tender at 84 bpm and lively at 100 (it took about 110: half of arousal was the tempo counted from 55 bpm)", q(84).character === "tender" && isLively(q(100)) && q(100).arousal > q(84).arousal + 0.08, `84 bpm: ${q(84).character} (a ${q(84).arousal}) · 100 bpm: ${q(100).character} (a ${q(100).arousal})`);
  /* F8 · a tempo on the practice ceiling: two tunes at 79 bpm with the same notes a second and the same shortest note; one RUNS in its
     sixteenths, the other has them as the short half of a dotted pair. Mutation: the `capped ? 0.2 * runShare` term removed. */
  const runs = { id: "fixture_runs", bpm: 79, seq: [].concat(...[0, 1, 2, 3, 4, 5, 6, 7].map(() => [...seqOf(["C5", "D5", "E5", "G5"], 0.25), ["G4", 1], ["E4", 2]])) };
  const pairs = { id: "fixture_pairs", bpm: 79, seq: [].concat(...[0, 1, 2, 3, 4, 5, 6, 7].map(() => [["C5", 0.75], ["D5", 0.25], ["E5", 1], ["G4", 0.75], ["E4", 0.25], ["C5", 1]])) };
  const cMaj = { root: 0, minor: false };
  const mRuns = MOOD.songMood(runs, { bpb: 4, key: cMaj }), mPairs = MOOD.songMood(pairs, { bpb: 4, key: cMaj });
  check("energy, a tempo on the practice ceiling: of two tunes stored at 79 bpm with the same notes a second, the one that runs in its sixteenths is lively and the one in dotted pairs is calm",
    mRuns.feat.capped === 1 && mPairs.feat.capped === 1 && Math.abs(mRuns.feat.nps - mPairs.feat.nps) < 0.01 && isLively(mRuns) && mPairs.character === "tender", `runs: ${mRuns.character} (a ${mRuns.arousal}, ${Math.round(100 * mRuns.feat.runShare)} % of the tune runs) · dotted pairs: ${mPairs.character} (a ${mPairs.arousal})`);
  /* Mutation: `tV = tV0` (a tempo on the ceiling counted against the tune's valence as if it were its own tempo). */
  const at96 = MOOD.songMood({ ...runs, bpm: 96 }, { bpb: 4, key: cMaj });
  check("a tempo on the practice ceiling is a floor, not a slow tempo: it takes nothing from the tune's valence (the same tune stored at 79 and at 96)", mRuns.valence === at96.valence && mRuns.feat.capped === 1 && at96.feat.capped === 1, `${mRuns.valence} and ${at96.valence}`);
  check(`...and over the catalogue: of the ${ceilMajor.length} major-key songs stored on the ceiling more than 45 in 100 are lively (62 of 203 before, when the stored tempo alone was read)`, ceilMajor.length > 150 && ceilMajor.filter((r) => isLively(r.m)).length > 0.45 * ceilMajor.length, `${ceilMajor.filter((r) => isLively(r.m)).length} of ${ceilMajor.length}`);
  /* F8 · the composer's own word: a tempo mark or a form in the title. Mutation: the PACE table not read (5 of the fast and 7 of the slow were wrong). */
  const FASTW = /\b(?:presto|prestissimo|vivace|allegro|gigue|giga|jig|tarantella|tambourin|polka|galop|can.?can|rag|march|marche|bourr[ée]e|courante|corrente|toccata|badinerie|hornpipe|r[ée]jouissance)\b/i;
  const SLOWW = /\b(?:adagio|largo|larghetto|lento|grave|andante|sarabande|siciliano|siciliana|sicilienne|lullab(?:y|ies)|cradle|berceuse|wiegenlied|schlummerlied|nocturne|notturno|prayer|gebet)\b/i;
  const worded = rowsAll.filter((r) => !MOOD.MOOD_OVERRIDES[r.s.id]).map((r) => { const t = (r.s.en || "").replace(/\s*\([^)]*\)\s*$/, ""); return { ...r, fast: FASTW.test(t) && !/\bfuneral\b/i.test(t), slow: SLOWW.test(t) }; }).filter((r) => r.fast !== r.slow);
  const fastCalm = worded.filter((r) => r.fast && isCalm(r.m)), slowLively = worded.filter((r) => r.slow && isLively(r.m));
  check(`the composer's own word: every shipped piece whose title names a fast form or tempo mark is lively (${worded.filter((r) => r.fast).length}: a gigue, a tarantella, a march, a polka, a rag, an Allegro...) and every one that names a slow one is calm (${worded.filter((r) => r.slow).length}: a lullaby, a nocturne, a prayer, a sarabande, an Adagio...), none of them in the override table`,
    worded.filter((r) => r.fast).length >= 40 && worded.filter((r) => r.slow).length >= 30 && !fastCalm.length && !slowLively.length, [...fastCalm, ...slowLively].slice(0, 6).map((r) => `${r.s.en}: ${r.m.character}`).join(" · "));
  const dotted = MOOD.songMood({ ...pairs, en: "Sonata in C: I. Allegro" }, { bpb: 4, genre: "classical", key: cMaj }), florid = MOOD.songMood({ ...runs, en: "Sonata in C: II. Adagio" }, { bpb: 4, genre: "classical", key: cMaj });
  check("...and on the two fixtures: marked Allegro, the tune in dotted pairs is lively; marked Adagio, the tune that runs is calm (nothing in the notes tells a florid Adagio from an Allegro)", isLively(dotted) && isCalm(florid) && dotted.from === "features" && florid.from === "features", `Allegro: ${dotted.character} · Adagio: ${florid.character}`);
  /* F8 · pieces a musician knows, none of them in the override table: the notes alone (the title hidden) must put them on the right side */
  const bare = (s) => MOOD.songMood(s, { bpb: bpbOf(s.id), genre: SONG_GENRES[s.id] || s.sty || "", key: me.detectSongKey(s), title: "Untitled" });
  const knownLively = ["o_xmas_tree", "clementine", "go_tell_mnt", "sonatina_g", "kite_cn", "charlie_is"].map(byId).concat(["String Quartet No. 17 \"Hunt\", IV", "Das Wandern", "Die Forelle", "Wohin?", "Piano Sonata No. 7, I. Allegro con spirito", "Kinderszenen No. 5", "Die Rose, die Lilie", "Two-Part Invention No. 8", "Musette in D major"].map(byTitle)).filter(Boolean);
  const knownCalm = ["first_noel", "down_valley", "beautiful_dreamer", "shenandoah", "deep_river", "old_hundredth", "air_g", "pathetique"].map(byId).concat(["Das Wirtshaus", "Die Nebensonnen", "An die Musik", "Mondnacht", "Am Meer", "Der Lindenbaum", "Süsser Freund", "Die Lotosblume", "Piano Sonata No. 11, I. Theme"].map(byTitle)).filter(Boolean);
  const kWrong = [...knownLively.filter((s) => isCalm(bare(s))), ...knownCalm.filter((s) => isLively(bare(s)))], kNamed = [...knownLively, ...knownCalm].filter((s) => MOOD.MOOD_OVERRIDES[s.id] || bare(s).from !== "features");
  check(`pieces a musician knows, read from their notes alone: ${knownLively.length} lively ones (O Christmas Tree, Clementine, Go Tell It on the Mountain and Beethoven's Sonatina in G read tender before; the finale of the "Hunt" quartet, Das Wandern and Die Forelle are stored at 79 bpm) and ${knownCalm.length} calm ones`,
    knownLively.length >= 13 && knownCalm.length >= 15 && !kWrong.length && !kNamed.length, kWrong.map((s) => `${s.en || s.id}: ${bare(s).character}`).join(" · ") + (kNamed.length ? " NAMED " + kNamed.map((s) => s.id).join(",") : ""));
  /* the lively minor piece. Mutation: `dance = false` (every lively dark tune tense or dramatic, as it was). The fixture is the C minor
     tune with its leading tone in eighths at 104 bpm: dark by its notes (valence under -0.2) and lively. */
  const fastMin = lead({ ...tune("Eb4", "Ab4", 0.5), bpm: 104 });
  const sp0 = MOOD.songMood(fastMin, { bpb: 4, key: cMin }), spB = MOOD.songMood(fastMin, { bpb: 4, genre: "baroque", key: cMin }), spR = MOOD.songMood(fastMin, { bpb: 4, genre: "romantic", key: cMin });
  const spT = MOOD.songMood({ ...fastMin, en: "Tarantella" }, { bpb: 4, genre: "romantic", key: cMin }), majT = MOOD.songMood({ ...tune("E4", "A4", 0.5), bpm: 150, en: "Tarantella" }, { bpb: 4, genre: "romantic" });
  check("a lively piece in a proven minor key is a dance, not a threat: spirited by its notes (no genre, a baroque suite), tense or dramatic in a romantic piece unless its title names a dance; the same dance in a major key is playful",
    sp0.character === "spirited" && sp0.valence <= -0.2 && sp0.from === "features" && spB.character === "spirited" && ["tense", "dramatic"].includes(spR.character) && spT.character === "spirited" && spT.from === "title" && majT.character === "playful" && [sp0, spB, spT].every((m) => m.sure === true),
    `${sp0.character} · ${spB.character} · romantic: ${spR.character} · "Tarantella": ${spT.character} · in major: ${majT.character}`);
  const dances = ["wild_horse_sch", "anitra_gr", "slavonic_dv"].map(byId).concat(["Tambourin (Rameau)", "Lute Suite, BWV 997: Gigue", "Cello Suite No. 5 in C Minor: Gigue", "Partita No. 6 in E minor: Gigue", "Flute Partita in A Minor: Bourrée Anglaise",
    "Two-Part Invention No. 4 in D minor", "Sonata in C Minor, K. 11", "Les Sauvages", "Concerto for Two Violins, I. Vivace"].map(byTitle)).filter(Boolean);
  const spAll = rowsAll.filter((r) => r.m.character === "spirited");
  check(`...in the catalogue: the Wild Horseman, Anitra's Dance, Rameau's Tambourin, the minor-key gigues, a D minor invention and a Scarlatti sonata are spirited (they had the heartbeat and the tremolo), every one of the ${spAll.length} spirited songs is sure, and none of them is a fugue or a canon`,
    dances.length >= 11 && dances.every((s) => moodOf(s).character === "spirited") && spAll.length >= 20 && spAll.every((r) => r.m.sure === true && !/\b(?:fugue|fuga|contrapunctus|ricercar|canon)\b/i.test(r.s.en || "")), dances.filter((s) => moodOf(s).character !== "spirited").map((s) => `${s.en}: ${moodOf(s).character}`).join(" · "));
  /* Mutation: `learned = false`. */
  const fug = MOOD.songMood({ ...fastMin, en: "Fugue in C Minor" }, { bpb: 4, genre: "baroque", key: cMin });
  check("a fugue, a canon or a ricercar in a minor key is neither a dance nor a storm: the quiet dark band, whatever its pace", fug.character === "melancholy" && spB.character === "spirited" && fug.sure === true, `"Fugue in C Minor": ${fug.character} · the same notes untitled: ${spB.character}`);
  /* Mutation: `moves = true` (the stored tempo alone makes a storm). */
  const slowAt140 = MOOD.songMood({ ...lead(tune("Eb4", "Ab4", 1.5)), bpm: 140 }, { bpb: 3, genre: "romantic", key: cMin }), fastAt140 = MOOD.songMood({ ...lead(tune("Eb4", "Ab4", 0.5)), bpm: 140 }, { bpb: 3, genre: "romantic", key: cMin });
  const vdf = byTitle("Vor dem Fenster");
  check("the tense and the dramatic band need notes that move: a minor tune in long notes stored at 140 bpm (an imported 3/8 is stored in doubled values) is melancholy, the same tune in eighths is tense or dramatic; Brahms's Vor dem Fenster no longer gets the heartbeat",
    slowAt140.character === "melancholy" && slowAt140.feat.nps < 2 && ["tense", "dramatic"].includes(fastAt140.character) && (!vdf || !["tense", "dramatic"].includes(moodOf(vdf).character)), `${slowAt140.feat.nps} notes a second: ${slowAt140.character} · ${fastAt140.feat.nps}: ${fastAt140.character}${vdf ? " · Vor dem Fenster: " + moodOf(vdf).character : ""}`);
  /* the title never crosses sides. Mutation: the word's own valence added BEFORE the character is read from the notes (as it was). */
  const crossed = rowsAll.filter((r) => r.m.from === "title").filter((r) => { const b = bare(r.s); return (b.valence <= -0.2 && !DARKSIDE.includes(r.m.character)) || (b.valence >= 0.2 && DARKSIDE.includes(r.m.character)); });
  const lamentMajor = MOOD.songMood({ ...tune("E4", "A4", 2), en: "Lament", bpm: 62 }, { bpb: 4, genre: "romantic" }), joyMinor = MOOD.songMood({ ...lead(tune("Eb4", "Ab4", 1)), en: "Joyful Spring", bpm: 84 }, { bpb: 4, genre: "romantic", key: cMin });
  check(`a word in a title never turns a bright tune dark or a dark one bright: "Lament" over a major-key tune stays on the bright side, "Joyful Spring" over a proven minor one stays dark, and none of the ${rowsAll.filter((r) => r.m.from === "title").length} shipped songs named by their title crossed`,
    !isDark(lamentMajor) && lamentMajor.from === "features" && isDark(joyMinor) && joyMinor.sure === true && !crossed.length, `"Lament" in major: ${lamentMajor.character} · "Joyful Spring" in minor: ${joyMinor.character}${crossed.length ? " · CROSSED " + crossed.slice(0, 5).map((r) => r.s.id).join(", ") : ""}`);
  /* Mutation: `fits` without the `a >= 0.36` (a word that names a lively character accepted on a calm tune). */
  const joySlow = MOOD.songMood({ ...tune("E4", "A4", 2), bpm: 60, en: "Song of Joy" }, { bpb: 4, genre: "romantic" }), joyFast = MOOD.songMood({ ...tune("E4", "A4", 1), bpm: 112, en: "Song of Joy" }, { bpb: 4, genre: "romantic" }), glory = MOOD.songMood({ ...tune("E4", "A4", 2), bpm: 50, en: "All Glory on High" }, { bpb: 4, genre: "romantic" });
  const jj = byId("jesu_joy"), sr = byId("spring_river_cn");
  check("a word that names a lively character says the piece is bright, not that it is fast: \"Song of Joy\" at 60 bpm in long notes stays calm and is joyful at 112; a chorale at 50 bpm is not triumphant for the word Glory; Jesu, Joy of Man's Desiring and Spring River Flower Moon Night are calm",
    isCalm(joySlow) && joySlow.from === "features" && joyFast.character === "joyful" && joyFast.from === "title" && isCalm(glory) && (!jj || isCalm(moodOf(jj))) && (!sr || isCalm(moodOf(sr))), `${joySlow.character} · ${joyFast.character} · ${glory.character}${jj ? " · Jesu Joy: " + moodOf(jj).character : ""}${sr ? " · Spring River: " + moodOf(sr).character : ""}`);
  /* Mutation: `against = false` (in art music a second reading that agrees was enough for a dark band whatever the title said). */
  const agreedPlain = MOOD.songMood({ ...tune("Eb4", "Ab4", 2), bpm: 60 }, { bpb: 4, genre: "romantic", key: cMin }), agreedCradle = MOOD.songMood({ ...tune("Eb4", "Ab4", 2), bpm: 60, en: "Cradle Song" }, { bpb: 4, genre: "romantic", key: cMin });
  check("split evidence: a minor key that two readings agree on (not proven) gives a romantic piece its dark band, but not when the title names a bright character (a \"Cradle Song\"): the band is then left plain",
    agreedPlain.proof === "agreed" && isDark(agreedPlain) && agreedPlain.sure === true && isDark(agreedCradle) && agreedCradle.sure === false, `untitled: ${agreedPlain.character} sure ${agreedPlain.sure} · "Cradle Song": ${agreedCradle.character} sure ${agreedCradle.sure}`);
  /* Mutation: `pentatonic = false`. */
  const penta = { id: "fixture_penta", bpm: 76, seq: [["A4", 2], ["C5", 1], ["A4", 1], ["G4", 1], ["E4", 1], ["A4", 2], ["D5", 1], ["C5", 1], ["A4", 2], ["E4", 1], ["G4", 1], ["A4", 4], ["C5", 1], ["D5", 1], ["E5", 2], ["D5", 1], ["C5", 1], ["A4", 4]] };
  const pentaM = MOOD.songMood(penta, { bpb: 4, genre: "romantic", key: { root: 9, minor: true } }), heptaM = MOOD.songMood({ ...penta, seq: penta.seq.map(([n, d], i) => [i === 3 ? "F4" : i === 9 ? "B4" : i === 15 ? "F5" : n, d]) }, { bpb: 4, genre: "romantic", key: { root: 9, minor: true } });
  const lc = byId("lullaby_cn");
  check("a five-note scale with no semitone proves no mode: read as A minor by its last note it is left open and gets no dark band; with the scale's two other notes the second reading counts again" + (lc ? "; the Chinese Lullaby is tender" : ""),
    pentaM.proof === "open" && !isDark(pentaM) && heptaM.proof === "agreed" && isDark(heptaM) && (!lc || moodOf(lc).character === "tender"), `five notes: ${pentaM.proof}, ${pentaM.character} · seven: ${heptaM.proof}, ${heptaM.character}`);
  /* Mutation: `f.bpb === 2 ||` put back into marchLike. */
  const in24 = MOOD.songMood({ ...tune("E4", "A4", 0.5), bpm: 140 }, { bpb: 2 }), dottedMarch = MOOD.songMood({ id: "fixture_march", bpm: 132, seq: [].concat(...[0, 1, 2, 3, 4, 5].map(() => [["C4", 0.75], ["C4", 0.25], ["E4", 0.75], ["E4", 0.25], ["G4", 0.5], ["G4", 0.5], ["C5", 1]])) }, { bpb: 4 });
  check("a lively major tune in 2/4 is not a march for its metre alone (a polka, a galop): playful or joyful; dotted rhythms make it triumphant", ["playful", "joyful"].includes(in24.character) && dottedMarch.character === "triumphant", `2/4: ${in24.character} · dotted: ${dottedMarch.character}`);
  /* 2026-12-12, closing the lane: seven pieces named after the two beginner lists were read once more. Mutation: the seven entries taken
     out of MOOD_OVERRIDES (the notes alone read tender, tender, nostalgic, melancholy and dramatic; the first table said triumphant and melancholy). */
  const closing = [["mozart_string_quartet_no_17_hunt_i_k_458", (m) => isLively(m) && !isDark(m)], ["schumann_freisinn_25_2_free_thinking", (m) => isLively(m) && !isDark(m)],
    ["schubert_der_doppelganger_957_13_double", (m) => m.character === "melancholy" && m.sure], ["schubert_der_zwerg_the_dwarf", (m) => m.character === "tense" && m.sure],
    ["finlandia", (m) => isCalm(m) && !isDark(m)], ["tristesse_ch", (m) => isCalm(m) && !isDark(m)], ["caprice24", (m) => m.character === "spirited"]].filter(([id]) => byId(id));
  const closingWrong = closing.filter(([id, ok]) => !ok(moodOf(byId(id))));
  check("named at the closing read: the first movement of the \"Hunt\" quartet and Schumann's Freisinn are lively (both are stored on the practice ceiling and read tender), Der Doppelgänger and Der Zwerg get a dark band, the Finlandia hymn and the E major study nicknamed \"Tristesse\" are calm and not dark, the theme of Paganini's 24th Caprice is a spirited piece and not a storm",
    closing.length === 7 && !closingWrong.length, closing.map(([id]) => `${id.split("_").slice(0, 3).join("_")}: ${moodOf(byId(id)).character}`).join(" · "));
  const gone = Object.keys(MOOD.MOOD_OVERRIDES).filter((id) => !byId(id));
  check(`every one of the ${Object.keys(MOOD.MOOD_OVERRIDES).length} named pieces is a shipped song and gets the character it is named with (no misspelt id, no name the code overrules)`, !gone.length && Object.entries(MOOD.MOOD_OVERRIDES).every(([id, ch]) => { const m = moodOf(byId(id)); return m.character === ch && m.from === "override" && m.sure === true; }), gone.join(", "));
}

/* ═══ devices: a fixture song that gives every device its chance ═══ */
const KEYS = {
  major: { tonic: 0, minor: false, scale: [0, 2, 4, 5, 7, 9, 11], prog: [[0, [0, 4, 7]], [5, [5, 9, 0]], [7, [7, 11, 2]], [9, [9, 0, 4]]] },
  minor: { tonic: 9, minor: true, scale: [9, 11, 0, 2, 4, 5, 7], prog: [[9, [9, 0, 4]], [2, [2, 5, 9]], [4, [4, 7, 11]], [5, [5, 9, 0]]] },
};
function fixture(ch, style, nBars = 20, bpm = 100) {
  const K = ["melancholy", "tense", "dramatic", "mysterious", "spirited"].includes(ch) ? KEYS.minor : KEYS.major;
  const bars = [], mel = [];
  for (let i = 0; i < nBars; i++) {
    const [root, pcs] = K.prog[i % 4];
    bars.push({ root, pcs, at: i * 4, len: 4 });
    mel.push({ beat: i * 4, dur: 1, midi: 72 + root - (root > 6 ? 12 : 0) }, { beat: i * 4 + 1, dur: 1, midi: 72 + pcs[1] - (pcs[1] > 6 ? 12 : 0) });   // two notes, then two beats of rest: room for an answer
  }
  const [v, a] = MOOD.MOOD_CENTRE[ch];
  const mood = { valence: v, arousal: a, character: ch, dev: { ...MOOD.MOOD_DEVICES[ch] }, minor: K.minor, tonic: K.tonic, scale: K.scale, why: [], from: "features", style };
  return { bars, mel, bpb: 4, bpm, style, mood };
}
const FIX = { joyful: "folk", playful: "folk", triumphant: "folk", spirited: "folk", tender: "romantic", nostalgic: "romantic", melancholy: "romantic", tense: "impressionism", dramatic: "classical", mysterious: "impressionism" };
/* the letters play-along-band.ts writes into log[].mood: T tambourine · S shaker · C clap · H heartbeat · B brush · P the low piano · W swell · R tremolo
   K the added ninth / sixth · V the suspended fourth · O the bass bounce · L the lament step · D the pedal · A an answer · U the build · X the release */
const EXPECT = {
  joyful: ["T", "K", "O", "A", "U", "X"], playful: ["S", "K", "O", "A", "U", "X"], triumphant: ["T", "A", "U", "X"], spirited: ["T", "O", "A", "U", "X"],
  tender: ["B", "P", "W", "K", "A", "U", "X"], nostalgic: ["B", "P", "W", "V", "A", "U", "X"], melancholy: ["P", "W", "V", "L", "A", "U", "X"],
  tense: ["H", "D", "R", "U", "X"], dramatic: ["R", "L", "A", "U", "X"], mysterious: ["D", "R", "V", "A", "U", "X"],
};
const NEVER = { joyful: ["H", "P", "R", "L", "D"], playful: ["H", "P", "R", "W"], triumphant: ["H", "P", "W", "K", "V"], spirited: ["H", "P", "R", "W", "K", "V", "L", "D", "S", "B"], tender: ["T", "S", "C", "H", "R"], nostalgic: ["T", "S", "C", "H", "R"], melancholy: ["T", "S", "C", "H", "B"], tense: ["T", "S", "C", "P", "A", "K"], dramatic: ["T", "S", "C", "P", "H"], mysterious: ["T", "S", "C", "H", "P", "B"] };
if (want("devices")) {
  console.log("\n── each character books its own devices (a fixture song, 20 bars, a combo of 12) ──");
  for (const ch of Object.keys(MOOD.MOOD_DEVICES)) {
    const fxt = fixture(ch, FIX[ch]);
    const r = drive(fxt), L = letters(r.entries);
    const miss = EXPECT[ch].filter((x) => !L.has(x)), extra = NEVER[ch].filter((x) => L.has(x));
    const drums = new Set(r.entries.map((e) => e.drum));
    const quietKit = !["none", "heart"].includes(fxt.mood.dev.drums) || !["kick", "snare", "clap"].some((d) => drums.has(d));
    check(`${ch.padEnd(11)} books ${EXPECT[ch].join(" ")} and never ${NEVER[ch].join(" ")}`, !miss.length && !extra.length && quietKit, `booked: ${[...L].sort().join("")}${miss.length ? " MISSING " + miss.join("") : ""}${extra.length ? " UNWANTED " + extra.join("") : ""}${quietKit ? "" : " (a kit drum where there should be none)"}`);
  }
  const j = fixture("joyful", "folk");
  const noMood = drive({ ...j, mood: null }), nul = drive({ ...j, mood: undefined });
  check("no mood: not one mood device, and the schedule is the band's old one whether the option is null or absent", letters(noMood.entries).size === 0 && sched(noMood.entries) === sched(nul.entries));
  const unk = drive({ ...j, style: "no-such-style" }), unk0 = drive({ ...j, style: "no-such-style", mood: null });
  check("a style the table does not know plays the old band even when a mood is passed (createBand's own rule; the game gives such a song its mood's style)", letters(unk.entries).size === 0 && sched(unk.entries) === sched(unk0.entries));
  const pia = drive({ ...fixture("melancholy", "romantic"), state: { pitched: false, soft: true } });
  check("a pianist on the microphone gets no mood device and no pitched note at all", letters(pia.entries).size === 0 && pia.entries.every((e) => e.notes.length === 0 && e.parts === ""));
  const low = drive({ ...fixture("joyful", "folk"), combo: 0 });
  check("under a combo of 3 there is no hand percussion and no answer yet (the layers are earned)", !["T", "S", "C", "A", "O"].some((x) => letters(low.entries).has(x)), [...letters(low.entries)].join(""));
  const m = fixture("melancholy", "romantic"), mr = drive(m);
  const ansNotes = mr.entries.filter((e) => (e.mood || "").includes("A")).flatMap((e) => e.notes.filter(([, role], i) => role === "chord").map(([x]) => x));
  const cello = mr.entries.flatMap((e) => e.ans || []), glock = drive(j).entries.flatMap((e) => e.ans || []);
  check("the melancholy answer is low (a cello under the tune) and the joyful one high (a glockenspiel over it)", cello.length > 0 && glock.length > 0 && Math.max(...cello) <= 60 && Math.min(...glock) >= 86, `cello ${Math.min(...cello)}-${Math.max(...cello)}, glockenspiel ${Math.min(...glock)}-${Math.max(...glock)} (MIDI)`);
  void ansNotes;
  /* the answer repeats the SHAPE of what the player just played: where the tune went up, the answer goes up */
  const shapeOk = mr.entries.filter((e) => e.ans && e.ans.length >= 2).every((e) => { const src = m.mel.filter((n) => n.beat < e.beat).slice(-e.ans.length).map((n) => n.midi); return src.length < 2 || Math.sign(src[src.length - 1] - src[0]) * Math.sign(e.ans[e.ans.length - 1] - e.ans[0]) >= 0; });
  check("an answer keeps the direction of the player's last notes (repetition with variation, on the chord's notes)", shapeOk);
}

/* ═══ determinism ═══ */
if (want("same")) {
  console.log("\n── the same song twice ──");
  for (const id of ["ode", "moonlight"]) {
    const a = realSong(id), b = realSong(id);
    const ra = drive(a), rb = drive(b);
    check(`${id}: two runs book the identical schedule (${ra.entries.length} half-beats, ${ra.entries.reduce((n, e) => n + e.notes.length, 0)} pitched notes, every time and note equal)`, sched(ra.entries) === sched(rb.entries) && ra.entries.length > 30);
  }
}

/* ═══ audio: joyful against sad ═══ */
const rows = [];
function analyse(id, moodOn = true) {
  const s = realSong(id); if (!s) return null;
  const r = drive({ ...s, mood: moodOn ? s.mood : null, renderIt: true });
  const mix = bandMix(spectrum(r.wet, SR, 4096));
  const pitched = r.entries.flatMap((e) => e.notes.map(([m]) => m));
  const nBars = Math.max(1, Math.ceil(r.endBeat / s.bpb));
  const events = r.entries.reduce((n, e) => n + e.notes.length + (e.drum ? 1 : 0) + (e.mood || "").replace(/[UXWRKV]/g, "").length, 0);
  const pads = r.entries.filter((e) => e.parts.includes("c") || e.parts.includes("q"));
  let maj = 0, min = 0;
  for (const e of pads) { const c = r.band.chordAt(e.beat); const t = (c.pcs[1] - c.root + 12) % 12; if (t === 4) maj++; else if (t === 3) min++; }
  /* PH: the band's phrase length for this song (4 bars in a short one, 8 in a long one). The build is bar PH (counting from 1), the
     release the first beat of bar PH + 1; they are compared with the bar two before the release. */
  const bar = s.bpb * r.spb, lv = (t0, t1) => windowDb(r.dry, SR, t0, t1), PH = r.band.phrase;
  const curve = barCurve(r.dry, SR, r.spb, s.bpb).slice(1, Math.min(2 * PH + 1, nBars));      // (2026-12-11 · the song's own bars only: for a song of exactly two phrases, Ode to Joy, the window took in the bar AFTER the song, and "how far the phrase moves" was mostly how fast the last chord dies away: 5.0 dB with no mood, of which 2.1 are the song's)
  const lastC = s.bars[s.bars.length - 1], tEnd = (lastC.at + lastC.len) * r.spb;
  const ref = renderMelodyRef(s.mel, r.spb, { lead: 0 });
  const mk = melodyMask(r.wet, s.mel, ref), ms = measure(r.wet);
  return {
    id, mood: moodOn ? s.mood : null, style: s.style, bpm: s.bpm, centroid: mix.centroidHz, under250: mix.sub.pct + mix.low.pct,
    eventsPerBar: events / nBars, eventsPerSec: events / (r.endBeat * r.spb), lowShare: pitched.length ? pitched.filter((m) => m < 60).length / pitched.length : 0,
    meanPitch: pitched.length ? pitched.reduce((a, b) => a + b, 0) / pitched.length : 60,
    majShare: maj + min ? maj / (maj + min) : 0.5,
    PH, bars: nBars, bar4: lv((PH - 2) * bar, (PH - 2) * bar + r.spb), bar7b: lv((PH - 0.5) * bar, PH * bar), bar6b: lv((PH - 1.5) * bar, (PH - 1) * bar), bar8: lv(PH * bar, PH * bar + r.spb), bar8h: lv(PH * bar, (PH + 0.5) * bar),
    arc: Math.max(...curve) - Math.min(...curve),
    ring: lv(tEnd + 1.0, tEnd + 2.5) - lv(lastC.at * r.spb, lastC.at * r.spb + Math.min(1.5, lastC.len * r.spb)),
    peakDb: ms.peakDb, clip: ms.clip, p90: mk.p90Db, median: mk.medianDb,
  };
}
if (want("audio") || want("safe")) {
  console.log("\n── rendering (the real band, offline) ──");
  /* two pairs: the two best-known short pieces, and two long songs (twenty bars and more: an eight-bar phrase, a real last section) */
  const JOY2 = "lehmann_dawning_love", SAD2 = "wagner_der_engel_the_angel";
  const ids = ["ode", "jingle", "william_tell", "amazing_grace", "greensleeves", "moonlight", "mountain_king", "symphony5", "sugar_plum", JOY2, SAD2].filter(byId);
  for (const id of ids) { const a = analyse(id); if (a) rows.push(a); process.stdout.write("."); }
  /* 2026-12-11 · the spirited band is a new set of devices: one shipped song that gets it (a lively minor piece), held to the same hard rules */
  if (byId("wild_horse_sch")) { const a = analyse("wild_horse_sch"); if (a) rows.push(a); process.stdout.write("."); }
  const plain = { ode: analyse("ode", false), moonlight: analyse("moonlight", false), [JOY2]: byId(JOY2) ? analyse(JOY2, false) : null, [SAD2]: byId(SAD2) ? analyse(SAD2, false) : null };
  console.log("");
  const pad = (x, n) => String(x).padEnd(n);
  console.log(pad("song", 15) + pad("character", 12) + pad("v / a", 14) + pad("style", 14) + pad("bpm", 5) + pad("centroid", 10) + pad("ev/bar", 8) + pad("ev/s", 7) + pad("low %", 7) + pad("maj %", 7) + pad("arc dB", 8) + pad("rel dB", 8) + pad("pitch", 7) + pad("peak", 7) + pad("clip", 6) + pad("p90", 7) + "<250Hz %");
  for (const r of rows) console.log(pad(r.id.slice(0, 14), 15) + pad(r.mood.character, 12) + pad(r.mood.valence + " / " + r.mood.arousal, 14) + pad(r.style, 14) + pad(r.bpm, 5) + pad(Math.round(r.centroid), 10) + pad(r.eventsPerBar.toFixed(1), 8) + pad(r.eventsPerSec.toFixed(1), 7) + pad((100 * r.lowShare).toFixed(0), 7) + pad((100 * r.majShare).toFixed(0), 7) + pad(r.arc.toFixed(1), 8) + pad(f1(r.bar8 - r.bar4), 8) + pad(r.meanPitch.toFixed(1), 7) + pad(r.peakDb.toFixed(1), 7) + pad(r.clip, 6) + pad(r.p90.toFixed(1), 7) + r.under250.toFixed(0));
  const R = Object.fromEntries(rows.map((r) => [r.id, r]));
  for (const [jid, sid, label] of [["ode", "moonlight", "Ode to Joy against the Moonlight Sonata (short: a four-bar phrase)"], [JOY2, SAD2, "Dawning Love (Lehmann) against Der Engel (Wagner) (long: an eight-bar phrase)"]]) {
    const joy = R[jid], sad = R[sid];
    if (!want("audio") || !joy || !sad) continue;
    const pj = plain[jid], ps = plain[sid];
    console.log(`\n── a joyful song against a sad one: ${label} ──`);
    check("brightness: the joyful band's spectral centroid is at least 1.25 times the sad band's", joy.centroid >= 1.25 * sad.centroid, `${Math.round(joy.centroid)} Hz against ${Math.round(sad.centroid)} Hz`);
    check("density: the joyful band books at least 1.5 times as many events a second as the sad one", joy.eventsPerSec >= 1.5 * sad.eventsPerSec, `${joy.eventsPerSec.toFixed(1)} against ${sad.eventsPerSec.toFixed(1)} a second (${joy.eventsPerBar.toFixed(1)} and ${sad.eventsPerBar.toFixed(1)} a bar)`);
    check("register: the sad band sits lower: more of its notes are under middle C and their mean pitch is not higher", sad.lowShare >= joy.lowShare + 0.03 && sad.meanPitch <= joy.meanPitch + 0.25, `${(100 * sad.lowShare).toFixed(0)} % against ${(100 * joy.lowShare).toFixed(0)} % under middle C; mean MIDI pitch ${sad.meanPitch.toFixed(1)} against ${joy.meanPitch.toFixed(1)}`);
    check("mode in the pad: mostly major thirds under the joyful song, mostly minor under the sad one", joy.majShare > 0.6 && sad.majShare < 0.4, `${(100 * joy.majShare).toFixed(0)} % major against ${(100 * sad.majShare).toFixed(0)} %`);
    check(`anticipation, then reward: the downbeat the joyful build lands on (bar ${joy.PH + 1}) is 2 dB or more over the first beat two bars earlier`, joy.bar8 - joy.bar4 >= 2, `${f1(joy.bar8 - joy.bar4)} dB; the same song with no mood ${f1(pj.bar8 - pj.bar4)} dB`);
    check("...and it is the mood that does it: with no mood the same song has at least 1.5 dB less of a lift there", (joy.bar8 - joy.bar4) - (pj.bar8 - pj.bar4) >= 1.5);
    check(`the sad song's build is a hush: the second half of bar ${sad.PH} is 2 dB or more under the same half of the bar before, and the next bar comes back`, sad.bar7b <= sad.bar6b - 2 && sad.bar8h >= sad.bar7b + 2, `${f1(sad.bar7b - sad.bar6b)} dB, then ${f1(sad.bar8h - sad.bar7b)} dB`);
    check("the phrase moves: with a mood each song's bar levels travel at least 0.5 dB further than without one", joy.arc >= pj.arc + 0.5 && sad.arc >= ps.arc + 0.5, `joyful ${pj.arc.toFixed(1)} -> ${joy.arc.toFixed(1)} dB, sad ${ps.arc.toFixed(1)} -> ${sad.arc.toFixed(1)} dB`);
  }
  if (want("audio") && R.william_tell && R.mountain_king && R.amazing_grace) check("energy: the triumphant and the tense song are both denser than the tender one, and the tense one darker than the triumphant", R.william_tell.eventsPerSec > R.amazing_grace.eventsPerSec && R.mountain_king.eventsPerSec > R.amazing_grace.eventsPerSec && R.mountain_king.centroid < R.william_tell.centroid, `events a second ${R.william_tell.eventsPerSec.toFixed(1)} / ${R.mountain_king.eventsPerSec.toFixed(1)} / ${R.amazing_grace.eventsPerSec.toFixed(1)}; centroid ${Math.round(R.william_tell.centroid)} / ${Math.round(R.mountain_king.centroid)} Hz`);
  if (want("audio")) {
    /* the hall, measured on its own: the same fixture song and the same notes, once with the character's hall and once with it switched off;
       the difference of the two renders is what the hall adds */
    console.log("\n── the hall (the same notes with and without it) ──");
    const hallOf = (ch) => {
      const fx = fixture(ch, "romantic", 9, 96), off = { ...fx, mood: { ...fx.mood, dev: { ...fx.mood.dev, hall: 0 } } };
      const a = drive({ ...fx, renderIt: true, tail: 6 }), b = drive({ ...off, renderIt: true, tail: 6 });
      const n = Math.min(a.dry.length, b.dry.length), diff = new Float32Array(n);
      for (let i = 0; i < n; i++) diff[i] = a.dry[i] - b.dry[i];
      let stop = 0; for (let i = n - 1; i > 0; i--) if (Math.abs(b.dry[i]) > 2e-4) { stop = i / SR; break; }
      return { share: windowDb(diff, SR, 0, stop) - windowDb(b.dry, SR, 0, stop), decay: windowDb(diff, SR, stop + 0.4, stop + 1.2) - windowDb(diff, SR, stop - 1.2, stop - 0.2) };
    };
    const hj = hallOf("joyful"), hs = hallOf("melancholy");
    check("the sad hall is larger: it adds 4 dB or more than the joyful hall does to the same notes", hs.share >= hj.share + 4, `hall against the band without it: melancholy ${hs.share.toFixed(1)} dB, joyful ${hj.share.toFixed(1)} dB`);
    check("the sad hall is longer: 0.4-1.2 s after the band's last sound it has fallen 8 dB less than the joyful one", hs.decay >= hj.decay + 8, `melancholy ${hs.decay.toFixed(1)} dB, joyful ${hj.decay.toFixed(1)} dB`);
  }
  if (want("safe")) {
    console.log("\n── the hard rules, with the mood on ──");
    check("no clipped sample in any mood render", rows.every((r) => r.clip === 0), rows.filter((r) => r.clip).map((r) => r.id + " " + r.clip).join(" "));
    check("the band's peak stays at or under -2 dBFS", rows.every((r) => r.peakDb <= -2), rows.map((r) => r.id + " " + r.peakDb.toFixed(1)).join(" · "));
    check("the band is 12 dB or more under the player's own note at the 90th percentile, in every mood", rows.every((r) => r.p90 <= -12), rows.map((r) => r.id + " " + r.p90.toFixed(1)).join(" · "));
    check("no more than about 90 % of the energy under 250 Hz", rows.every((r) => r.under250 <= 91), rows.map((r) => r.id + " " + r.under250.toFixed(0)).join(" · "));
  }
}
console.log(`\n${pass} PASS, ${fail} FAIL`);
rmSync(OUT, { recursive: true, force: true });
process.exit(fail ? 1 : 0);
