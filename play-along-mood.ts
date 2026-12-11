/* ── play-along-mood.ts ── what a song FEELS like, worked out from its own notes, and what the band does about it.

   Owner, 2026-12-10: "the backing track is what controls the player's emotion": joyful, rewarding music for a happy song, real
   tension or melancholy for a dark one, on purpose, per song. This module is the "on purpose": a pure function (no audio, no DOM,
   no storage, no random number) from a song's data to a MOOD PROFILE on the two axes emotion research uses most (Russell 1980,
   the circumplex model of affect):

       valence   -1 sad / dark  ..  +1 happy / bright
       arousal    0 calm        ..   1 energetic

   plus a named CHARACTER (joyful, playful, triumphant, tender, nostalgic, melancholy, tense, dramatic, mysterious) and the
   DEVICE SET the band plays for that character (MOOD_DEVICES). play-along-band.ts reads `opts.mood`; a caller that passes none
   gets the band exactly as it was.

   ── the levers, and where they come from ──
   Nothing here measures a listener. The profile is built from structural cues that the music-psychology and music-therapy
   literature ASSOCIATES with perceived or felt emotion; the names below are the ones used in the code.

     tempo         fast → higher arousal and, with major, "happy"; slow → calm or sad (Hevner 1937; Gabrielsson & Lindström 2010;
                   Dalla Bella, Peretz, Rousseau & Gosselin 2001). A steady pulse of about 60-80 beats a minute is what music
                   therapists use to settle a listener, 120-140+ to energise: rhythmic entrainment (Thaut, McIntosh & Hoemberg 2015;
                   Bernardi, Porta & Sleight 2006 report breathing and heart rate following tempo).
     mode          major → positive valence, minor → sad / tender (Hevner 1935; Gagnon & Peretz 2003).
     loudness      level and SUDDEN changes of level raise arousal and are among the features reported at "chills"
                   (Sloboda 1991; Panksepp 1995; Grewe, Nagel, Kopiez & Altenmüller 2007).
     expectation   anticipation, then its resolution: a build, a delayed cadence, a suspension that resolves, the drop. The
                   best-supported account of musical pleasure (Meyer 1956; Huron 2006, "Sweet Anticipation"); Salimpoor,
                   Benovoy, Larcher, Dagher & Zatorre 2011 associate anticipation and the peak moment with dopamine activity in
                   two parts of the striatum. That is a finding about their listeners and their music, not a promise about ours.
     consonance    consonant → pleasant, dissonant → tense (Blood, Zatorre, Bermudez & Evans 1999; Plomp & Levelt 1965).
     register      low and dark → sad or threatening, high and bright → happy (Hevner 1937; Huron 2008; Juslin & Laukka 2003).
     groove        a regular pulse with a MODERATE amount of syncopation is what listeners rate as making them want to move
                   (Witek, Clarke, Wallentin, Kringelbach & Vuust 2014: an inverted U); Janata, Tomic & Haberman 2012.
     articulation  legato → tender / sad, staccato → playful / lively (Juslin & Laukka 2003; Gabrielsson & Lindström 2010).
     repetition    familiarity and repetition with variation (Margulis 2014, "On Repeat"; Zajonc 1968, mere exposure).

   HONEST LIMITS: these are tendencies across listeners, cultures differ, and a rule table is not a listener. Whether a real
   player FEELS anything is for the owner's ears and for players to say. No health or hormone claim belongs in the app. ── */

export type MoodCharacter = "joyful" | "playful" | "triumphant" | "tender" | "nostalgic" | "melancholy" | "tense" | "dramatic" | "mysterious";

/* What the band does for a character. Every field is a device play-along-band.ts implements; the comment names the lever.
     drums     "full" the style's kit · "light" the kit at a lower level · "brush" a soft kit with brushed backbeats ·
               "none" a quiet tick only · "heart" no kit, a low two-part pulse like a heartbeat (tension)          [loudness, tempo]
     perc      hand percussion on top of the kit once the first layer is earned: "tamb", "shaker", "clap"        [groove]
     color     the pad's added tone: "add9" / "six" (warmth, consonant colour) · "sus" (a fourth that resolves to the
               third: expectation, then resolution) · "open" (root and fifth doubled, no added tone) · "none"     [consonance, expectation]
     bass      "bounce" an octave jump on the off-beats · "lament" stepwise passing notes down into the next root ·
               "pedal" the key note held under changing chords (tension) · "plain"                               [register, consonance]
     answer    who answers the player's phrase in its gaps: "glock" (high, bright), "pizz" (short), "horn", "cello"
               (low, legato), "flute", "none"                                                                    [repetition with variation, register]
     piano     a sparse low piano figure with the pedal down                                                     [articulation: legato]
     swell     sustained strings that grow and fall within the chord (crescendo, diminuendo)                     [loudness]
     trem      tremolo strings                                                                                   [consonance / tension]
     build     how the bar before every eighth bar line leads into the next section: "snare" a roll that grows,
               "clap" hand claps that double, "timp" a timpani roll, "swell" a cymbal and string swell, "hush" the
               band thins to almost nothing                                                                      [expectation]
     release   the extra level of the bar a build lands on, in dB (with a crash / a low impact where there is a kit) [expectation → reward, loudness]
     dyn       how far the phrase's loudness moves, in dB (a crescendo to the phrase peak, a breath at its end)   [loudness]
     late      milliseconds the pitched voices sit behind the beat (laid back) : 0 is tight                      [articulation, tempo]
     hall      how much of the band's own hall is mixed in (0..1) and `tail` its decay in seconds                [register / space]
     bright    the pad filter's multiplier (above 1 brighter, below 1 darker)                                    [register]
     stacc     pitched comping notes are shortened (staccato) or lengthened (legato): a multiplier of note length [articulation]  */
export type MoodDevices = {
  drums: "full" | "light" | "brush" | "none" | "heart"; perc: string[]; color: "add9" | "six" | "sus" | "open" | "none";
  bass: "bounce" | "lament" | "pedal" | "plain"; answer: "glock" | "pizz" | "horn" | "cello" | "flute" | "none";
  piano: boolean; swell: boolean; trem: boolean; build: "snare" | "clap" | "timp" | "swell" | "hush";
  release: number; dyn: number; late: number; hall: number; tail: number; bright: number; stacc: number;
};
export const MOOD_DEVICES: Record<MoodCharacter, MoodDevices> = {
  joyful:     { drums: "full",  perc: ["tamb", "clap"],   color: "add9", bass: "bounce", answer: "glock", piano: false, swell: false, trem: false, build: "snare", release: 2.5, dyn: 4, late: 0,  hall: 0.10, tail: 1.2, bright: 1.25, stacc: 0.9 },
  playful:    { drums: "light", perc: ["shaker", "clap"], color: "six",  bass: "bounce", answer: "pizz",  piano: false, swell: false, trem: false, build: "clap",  release: 2.0, dyn: 3, late: 0,  hall: 0.07, tail: 1.0, bright: 1.2,  stacc: 0.65 },
  triumphant: { drums: "full",  perc: ["tamb"],           color: "open", bass: "plain",  answer: "horn",  piano: false, swell: false, trem: false, build: "timp",  release: 3.0, dyn: 6, late: 0,  hall: 0.14, tail: 1.6, bright: 1.15, stacc: 1.0 },
  tender:     { drums: "brush", perc: [],                 color: "add9", bass: "plain",  answer: "flute", piano: true,  swell: true,  trem: false, build: "swell", release: 1.5, dyn: 3, late: 10, hall: 0.20, tail: 2.2, bright: 0.9,  stacc: 1.25 },
  nostalgic:  { drums: "brush", perc: [],                 color: "sus",  bass: "plain",  answer: "cello", piano: true,  swell: true,  trem: false, build: "swell", release: 1.5, dyn: 3, late: 12, hall: 0.20, tail: 2.2, bright: 0.85, stacc: 1.2 },
  melancholy: { drums: "none",  perc: [],                 color: "sus",  bass: "lament", answer: "cello", piano: true,  swell: true,  trem: false, build: "hush",  release: 1.0, dyn: 5, late: 18, hall: 0.26, tail: 2.8, bright: 0.7,  stacc: 1.3 },
  tense:      { drums: "heart", perc: [],                 color: "none", bass: "pedal",  answer: "none",  piano: false, swell: false, trem: true,  build: "timp",  release: 2.5, dyn: 5, late: 0,  hall: 0.16, tail: 1.8, bright: 0.8,  stacc: 0.8 },
  dramatic:   { drums: "full",  perc: [],                 color: "open", bass: "lament", answer: "horn",  piano: false, swell: true,  trem: true,  build: "timp",  release: 3.5, dyn: 8, late: 0,  hall: 0.20, tail: 2.4, bright: 0.9,  stacc: 1.0 },
  mysterious: { drums: "none",  perc: [],                 color: "sus",  bass: "pedal",  answer: "glock", piano: false, swell: true,  trem: true,  build: "hush",  release: 1.0, dyn: 3, late: 8,  hall: 0.30, tail: 3.0, bright: 0.75, stacc: 1.2 },
};
/* where each character sits on the two axes (used to pull a named piece towards its character, and by the mood check) */
export const MOOD_CENTRE: Record<MoodCharacter, [number, number]> = {
  joyful: [0.65, 0.6], playful: [0.6, 0.72], triumphant: [0.6, 0.85], tender: [0.35, 0.2], nostalgic: [0.0, 0.25],
  melancholy: [-0.6, 0.2], tense: [-0.45, 0.6], dramatic: [-0.55, 0.85], mysterious: [-0.25, 0.3],
};

export type MoodProfile = {
  valence: number; arousal: number; character: MoodCharacter; dev: MoodDevices;
  minor: boolean; tonic: number; scale: number[];          // the key the band's added tones are taken from (pitch classes)
  why: string[];                                           // which levers decided, in words (the mood check and the history print it)
  from: "override" | "title" | "features";
  /** how the mode was read: "proven" (the tune has a note no major scale holds, e.g. the minor key's raised seventh), "agreed" (two
      independent readings say minor), "open" (the notes fit a major key as well: the mode alone must not darken the band), "major" */
  proof: "proven" | "agreed" | "open" | "major";
  /** false when a DARK character (melancholy, tense, dramatic, mysterious) rests on the notes alone and the evidence is thin: the game
      then plays the band as it was before the mood model (use-play-along.ts bandArr), because taking the drums away from a cheerful
      tune is a worse mistake than leaving a sad one plain. Always true for the bright characters, a named piece and a title that says so. */
  sure: boolean;
  /** the band style to use for a song that has none (a song the player wrote): every song gets an arrangement */
  style: string;
  feat: Record<string, number>;
};

/* ── a piece everybody knows is not left to arithmetic: its character is named here (id → character) ── */
export const MOOD_OVERRIDES: Record<string, MoodCharacter> = {
  ode: "joyful", jingle: "playful", joy_world: "triumphant", spring_vivaldi: "joyful", william_tell: "triumphant", radetzky: "triumphant",
  wedding_men: "triumphant", hallelujah_h: "triumphant", finlandia: "triumphant", can_can: "playful", turkish_march: "playful",
  entertainer: "playful", maple_leaf: "playful", happy_farmer: "playful",
  moonlight: "melancholy", lacrimosa: "melancholy", tristesse_ch: "melancholy", wayfaring_st: "melancholy", swan_lake_t: "melancholy",
  furelise: "nostalgic", greensleeves: "nostalgic", auld_lang_syne: "nostalgic", danny_boy: "nostalgic", scarborough: "nostalgic",
  gymnopedié: "nostalgic", raindrop_ch: "nostalgic", new_world: "nostalgic",
  clair_lune: "tender", nocturne_op9: "tender", the_swan: "tender", traumerei: "tender", lullaby_bra: "tender", silent_night: "tender",
  amazing_grace: "tender", canon_d: "tender", morning_gr: "tender", nimrod_el: "tender", ave_maria: "tender",
  mountain_king: "tense", winter_viv: "tense", flight_bumb: "tense",
  toccata_dm: "dramatic", symphony5: "dramatic", night_bald: "dramatic",
  sugar_plum: "mysterious",
  /* 2026-12-11 review: well-known bright tunes whose stored notes the key detector reads as a minor key (no leading tone, last note off the tonic) */
  oh_susanna: "joyful", surprise_h: "playful", he_whole_world: "joyful", blue_danube: "joyful", this_old_man: "playful",
  mi_babbino: "tender", drink_to_me: "tender", polots_bor: "tender",
  /* written in a major key, read as minor by both readings of the stored notes */
  waltz_min: "playful", wild_rose: "tender", minuet_boc: "playful", liebestraum: "tender",
  faure_dolly_suite_i_berceuse_op_56: "tender", tchaikovsky_morning_prayer_op_39_no_1: "tender",
  habanera: "mysterious",
};
/* words in a title that say what the piece is. Matched on the English TITLE only (not the id, not the composer in brackets) and as
   whole words or word stems: 2026-12-11 review found /hop/ inside "Chopin", /king/ inside "Erlking", /old / inside "told", /ave/ inside
   "have", and words that say nothing about the mood ("Wild Rose", "Fireworks", the "Hunt" quartet, "This Old Man", "O Holy Night"). */
const HINTS: Array<[RegExp, number, number, MoodCharacter | null]> = [
  [/\b(?:lullab(?:y|ies)|cradle|berceuse|sleep|asleep|dream|dreams|dreaming|nocturne|evening|prayer|ave|serenade|rêverie|reverie)\b/i, 0.05, -0.3, "tender"],
  [/\b(?:funeral|requiem|lament|elegy|elegie|tears|sorrow|sorrows|farewell|adieu|sad|triste|lacrimosa)\b/i, -0.45, -0.15, "melancholy"],
  [/\b(?:march|marche|marches|fanfare|triumph|triumphal|victory|glory|emperor|coronation)\b|\bhymn of\b/i, 0.2, 0.3, "triumphant"],
  [/\b(?:dance|dances|polka|gigue|jig|reel|gavotte|bourr[ée]e|tarantella|tarantelle|galop|can.?can|scherzo|rag|ragtime|hop|skip|joke|humoresque)\b/i, 0.2, 0.25, "playful"],
  [/\b(?:joy|joyful|happy|merry|jingle|celebration|spring|sunshine|party|birthday)\b/i, 0.3, 0.1, "joyful"],
  [/\b(?:storm|tempest|battle|witch|witches|ghost|ghosts|demon|devil|fury)\b/i, -0.25, 0.35, "tense"],
  [/\b(?:mist|shadow|shadows|secret|mystery|mysterious|spell|grotto|cave)\b/i, -0.1, -0.15, "mysterious"],
  [/\b(?:long ago|memory|memories|remembrance|auld|yesterday|autumn)\b|\bhome\b/i, -0.05, -0.1, "nostalgic"],
];
const DARK: Record<string, boolean> = { melancholy: true, tense: true, dramatic: true, mysterious: true };
/* genres whose minor-key pieces are written to be dark (art music): there a second reading that agrees is enough */
const ART: Record<string, boolean> = { classical: true, romantic: true, baroque: true, impressionism: true };
/* what a genre says before the notes are read (a small prior, never the decision) */
const GENRE_PRIOR: Record<string, [number, number]> = {
  kids: [0.2, 0.1], folk: [0.08, 0], carol: [0.1, -0.05], gospel: [0.12, 0.05], jazz: [0.05, 0.05], swing: [0.12, 0.12], bossa: [0.08, -0.08],
  blues: [-0.12, -0.02], soul: [0.05, -0.02], neosoul: [0, -0.1], baroque: [0, 0.05], classical: [0.05, 0], romantic: [-0.05, -0.05],
  impressionism: [-0.05, -0.15], cn: [0, -0.05],
};

const NAT = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const midiOf = (n: string): number | null => { const m = /^([A-G])([#b]?)(-?\d+)$/.exec(n); if (!m) return null; return (parseInt(m[3], 10) + 1) * 12 + NAT[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0); };
const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x));
const MAJ = [0, 2, 4, 5, 7, 9, 11], MIN = [0, 2, 3, 5, 7, 8, 10];
/* Krumhansl & Kessler (1982) key profiles: only used when the caller does not hand over the key the game already detected */
const KK_MAJ = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88];
const KK_MIN = [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17];
function keyOf(w: number[]): { root: number; minor: boolean } {
  let best = { root: 0, minor: false }, bs = -1e9;
  const mean = w.reduce((a, b) => a + b, 0) / 12;
  for (let r = 0; r < 12; r++) for (const minor of [false, true]) {
    const p = minor ? KK_MIN : KK_MAJ, pm = p.reduce((a, b) => a + b, 0) / 12;
    let s = 0; for (let i = 0; i < 12; i++) s += (w[(r + i) % 12] - mean) * (p[i] - pm);
    if (s > bs) { bs = s; best = { root: r, minor }; }
  }
  return best;
}

/** The measurable facts about a melody that the mood is read from. Pure. */
export function songFeatures(song: any, bpb = 4) {
  const seq: Array<[string, number]> = (song && song.seq) || [];
  const bpm = (song && song.bpm) || 100, spb = 60 / bpm;
  const w = new Array(12).fill(0);
  let beat = 0, n = 0, sumM = 0, lo = 999, hi = -999, short = 0, long = 0, off = 0, rest = 0, leap = 0, prev: number | null = null, sx = 0, sy = 0, sxx = 0, sxy = 0, dotted = 0;
  for (const [note, d0] of seq) {
    const d = +d0 || 0;
    if (note === "R") rest += d;
    else {
      const m = midiOf(note);
      if (m != null) {
        n++; sumM += m; lo = Math.min(lo, m); hi = Math.max(hi, m); w[m % 12] += d || 1;
        if (d * spb < 0.26 || d <= 0.5) short++;
        if (d >= 2) long++;
        const fr = beat - Math.floor(beat + 1e-6);
        if (fr > 0.05 && d >= 0.5) off++;                      // an onset off the beat that is held: syncopation
        if (Math.abs(d - 0.75) < 0.01 || Math.abs(d - 1.5) < 0.01) dotted++;
        if (prev != null) leap += Math.abs(m - prev);
        prev = m; sx += beat; sy += m; sxx += beat * beat; sxy += beat * m;
      }
    }
    beat += d;
  }
  const total = Math.max(1e-6, beat);
  const slope = n > 2 ? (n * sxy - sx * sy) / Math.max(1e-6, n * sxx - sx * sx) : 0;      // semitones a beat: does the tune climb or fall
  return {
    n, bpm, bpb, beats: total, seconds: total * spb, nps: n / Math.max(1e-6, total * spb), mean: n ? sumM / n : 66, range: n ? hi - lo : 0,
    shortShare: n ? short / n : 0, longShare: n ? long / n : 0, offShare: n ? off / n : 0, restShare: rest / total, dottedShare: n ? dotted / n : 0,
    leap: n > 1 ? leap / (n - 1) : 0, slope, w,
  };
}

/** The mood of a song. ctx: { bpb, genre (SONG_GENRES / the row's style), key ({root, minor} as the game detected it), title }.
    The same song always gives the same profile. */
export function songMood(song: any, ctx: any = {}): MoodProfile {
  const f = songFeatures(song, ctx.bpb || 4);
  const key = ctx.key && typeof ctx.key.root === "number" ? { root: ((ctx.key.root % 12) + 12) % 12, minor: !!ctx.key.minor } : keyOf(f.w);
  const genre = String(ctx.genre || "");
  const title = String(ctx.title || (song && (song.en || song.title)) || "").replace(/\s*\([^)]*\)\s*$/, "");
  const why: string[] = [];
  /* mode: the strongest single cue for valence — when the notes PROVE it. The game's key detector decides a tune with no leading tone by
     its last note, so "Oh! Susanna" (C D E F G A, ending on D) arrives here as D minor (2026-12-11 review: 116 of the 463 "minor" songs
     had no note that proves it, and 92 of them got a dark band). A minor key is proven by a note no major scale holds together with the
     rest of the tune (the raised seventh); failing that, a second reading of the same notes (Krumhansl & Kessler's profiles) must agree.
     When it does not, the mode says little: tempo, register and genre decide. */
  const tot = f.w.reduce((x, y) => x + y, 0) || 1;
  const fitsMajor = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].some((r) => MAJ.reduce((x, st) => x + f.w[(r + st) % 12], 0) / tot > 0.97);
  const proof: "proven" | "agreed" | "open" | "major" = !key.minor ? "major" : !fitsMajor ? "proven" : keyOf(f.w).minor ? "agreed" : "open";
  const minorSure = proof === "proven" || proof === "agreed";
  let v = !key.minor ? 0.4 : minorSure ? -0.42 : 0.1;
  why.push(!key.minor ? "mode: major (valence up)" : minorSure ? `mode: minor, ${proof} (valence down)` : "mode: read as minor by the last note only, the notes fit a major key (not counted)");
  /* tempo: arousal above all, and a share of valence (fast + major reads happy, slow + minor sad) */
  const tA = clamp((f.bpm - 55) / 95, 0, 1), tV = clamp((f.bpm - 96) / 60, -1, 1);
  v += 0.2 * tV;
  /* how many notes a second the player really plays: a slow pulse full of sixteenths is not calm */
  const dA = clamp((f.nps - 1) / 4, 0, 1);
  let a = 0.5 * tA + 0.32 * dA + 0.09 * clamp((f.leap - 1.5) / 4, 0, 1) + 0.09 * clamp((f.range - 7) / 17, 0, 1);
  why.push(`tempo: ${f.bpm} bpm, ${f.nps.toFixed(1)} notes a second (arousal ${a.toFixed(2)})`);
  /* register: a tune that lives high is brighter */
  const rV = clamp((f.mean - 67) / 10, -1, 1);
  v += 0.1 * rV;
  if (Math.abs(rV) > 0.4) why.push(rV > 0 ? "register: high (brighter)" : "register: low (darker)");
  /* articulation: short notes read lively, long ones tender */
  v += 0.08 * (f.shortShare - 0.35) - 0.06 * (f.longShare > 0.3 ? 1 : 0);
  a += 0.06 * (f.shortShare - 0.35);
  /* contour: a tune that climbs lifts, one that sinks sighs (a small cue) */
  v += clamp(f.slope * 0.6, -0.05, 0.05);
  const gp = GENRE_PRIOR[genre]; if (gp) { v += gp[0]; a += gp[1]; }
  let hint: MoodCharacter | null = null;
  for (const [re, dv, da, ch] of HINTS) if (re.test(title)) { v += dv; a += da; if (!hint) hint = ch; why.push(`title: "${(re.exec(title) || [""])[0]}"`); break; }
  v = clamp(v, -1, 1); a = clamp(a, 0, 1);

  const marchLike = f.bpb === 2 || f.dottedShare > 0.18 || /march|fanfare/i.test(title);
  let ch: MoodCharacter;
  if (v >= 0.2) ch = a >= 0.6 ? (marchLike ? "triumphant" : (f.shortShare >= 0.45 || genre === "kids") ? "playful" : "joyful")
    : a >= 0.36 ? ((genre === "kids" || f.shortShare >= 0.55) ? "playful" : "joyful") : "tender";
  else if (v > -0.2) ch = a < 0.42 ? (minorSure && (genre === "impressionism" || f.mean < 62) ? "mysterious" : "nostalgic") : (minorSure ? "tense" : "playful");
  else ch = a < 0.36 ? "melancholy" : a < 0.66 ? "tense" : "dramatic";
  /* a title that names the piece's character decides between neighbours (a lullaby in a major key is tender, not joyful) */
  /* (it chooses between neighbours on the same side only: a word in a title never turns a bright tune dark or a dark one bright) */
  let hinted = false;
  let from: "override" | "title" | "features" = "features";
  if (hint) { const [hv] = MOOD_CENTRE[hint], [cv] = MOOD_CENTRE[ch]; if (Math.sign(hv || 0.01) === Math.sign(cv || 0.01)) { ch = hint; hinted = true; from = "title"; } }
  const ov = song && MOOD_OVERRIDES[song.id];
  if (ov) { ch = ov; from = "override"; why.push("a well-known piece: its character is named in MOOD_OVERRIDES"); }
  if (from === "override" || hinted) { const [cv, ca] = MOOD_CENTRE[ch]; v = clamp((v + cv) / 2, -1, 1); a = clamp((a + ca) / 2, 0, 1); }
  /* a dark band (no kit, a heartbeat, tremolo, a lament) is only played on good evidence: a named piece, a title that says so, a proven
     minor key, or in art music a minor key two readings agree on. Otherwise the profile is still returned, marked not sure. */
  const sure = !DARK[ch] || from === "override" || hinted || proof === "proven" || (proof === "agreed" && !!ART[genre]);
  if (!sure) why.push("dark by the notes alone, on thin evidence: the game plays the band without the mood devices");
  const dev = { ...MOOD_DEVICES[ch], perc: MOOD_DEVICES[ch].perc.slice() };
  /* tempo entrainment: under 80 bpm nothing is added that would hurry the pulse; a very fast piece gets no extra hand percussion on the sixteenths */
  if (f.bpm < 72) dev.perc = [];
  const steps = key.minor ? MIN : MAJ;
  const style = ch === "joyful" || ch === "playful" ? "folk" : ch === "triumphant" || ch === "dramatic" || ch === "tense" ? "classical" : ch === "mysterious" ? "impressionism" : "romantic";
  return {
    valence: +v.toFixed(3), arousal: +a.toFixed(3), character: ch, dev, minor: key.minor, tonic: key.root, scale: steps.map((s) => (key.root + s) % 12),
    why, from, proof, sure, style, feat: { bpm: f.bpm, nps: +f.nps.toFixed(2), mean: +f.mean.toFixed(1), range: f.range, shortShare: +f.shortShare.toFixed(2), offShare: +f.offShare.toFixed(2), leap: +f.leap.toFixed(2) },
  };
}
