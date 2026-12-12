/* ── play-along-mood.ts ── what a song's character is, read from its own notes, and what the band does about it.

   Owner, 2026-12-10: "the backing track is what controls the player's emotion": joyful, rewarding music for a happy song, real
   tension or melancholy for a dark one, on purpose, per song. This module is the "on purpose": a pure function (no audio, no DOM,
   no storage, no random number) from a song's data to a MOOD PROFILE on two axes

       valence   -1 sad / dark  ..  +1 happy / bright
       arousal    0 calm        ..   1 energetic

   plus a named CHARACTER (joyful, playful, triumphant, spirited, tender, nostalgic, melancholy, tense, dramatic, mysterious) and
   the DEVICE SET the band plays for that character (MOOD_DEVICES). play-along-band.ts reads `opts.mood`; a caller that passes
   none gets the band exactly as it was.

   ── what songMood reads, in the order it reads it ──
     mode          major lifts valence and minor lowers it, as far as the notes PROVE the mode (`proof`): the minor key's own
                   raised seventh proves it, a second reading of the same notes that agrees supports it, and a mode that rests
                   on the tune's last note alone (or on a five-note scale, which has no note that tells major from minor) is
                   not counted.
     energy        arousal, from the pulse and from what the notes do: the stored tempo, notes a second as the learner plays
                   them, how wide the tune ranges and leaps. The stored tempo of an imported piece is a PRACTICE tempo
                   (songs-src/tools/extract.py slows every piece until its shortest common note lasts about 0.19 s, and no
                   original tempo is kept anywhere), so for a tune that sits on that ceiling the tempo is only a floor: there
                   the share of the tune that RUNS in its short values carries the energy the tempo cannot show.
     register      a tune that lives high is brighter, one that lives low darker.
     articulation  short notes read lively, long ones calm.
     contour       a tune that climbs lifts a little, one that sinks sighs a little.
     genre         a small prior, never the decision.
     title         the composer's own word. A tempo mark or a form ("Allegro", "Gigue", "Sarabande", "Lullaby") says how fast
                   the piece goes; a word that names a character ("March", "Lament") chooses between neighbours on the same
                   side of valence and never turns a bright tune dark or a dark one bright.
     a named piece MOOD_OVERRIDES: a piece every musician knows is not left to arithmetic.

   The principles the device table follows (tempo as the dial of energy, anticipation and then resolution, moderate syncopation,
   register, articulation; what is established and what is not) are in docs/music-and-emotion-principles.md, with their sources.
   Nothing here measures a listener: these are rules about notes. Whether a player feels anything is for the owner's ears and for
   players to say. The numbers were set against the shipped catalogue: scripts/verify-band-mood.mjs prints the split of characters
   and pins the rules, each with a check that fails when the rule is taken out. ── */

export type MoodCharacter = "joyful" | "playful" | "triumphant" | "spirited" | "tender" | "nostalgic" | "melancholy" | "tense" | "dramatic" | "mysterious";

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
  /* a LIVELY piece in a minor key (a tarantella, a tambourin, a czardas, a wild-horseman piece, a minor-key gigue): a dance, not a threat.
     Built from the devices that exist and only from those that do not name a mode (the bare fifth, the octave bounce, the tambourine), so
     a lively tune whose minor key is thinly proven loses nothing by it; neither bright nor dark, short and tight, no tremolo, no pedal. */
  spirited:   { drums: "light", perc: ["tamb"],           color: "open", bass: "bounce", answer: "pizz",  piano: false, swell: false, trem: false, build: "clap",  release: 2.5, dyn: 5, late: 0,  hall: 0.10, tail: 1.3, bright: 1.0,  stacc: 0.7 },
  tender:     { drums: "brush", perc: [],                 color: "add9", bass: "plain",  answer: "flute", piano: true,  swell: true,  trem: false, build: "swell", release: 1.5, dyn: 3, late: 10, hall: 0.20, tail: 2.2, bright: 0.9,  stacc: 1.25 },
  nostalgic:  { drums: "brush", perc: [],                 color: "sus",  bass: "plain",  answer: "cello", piano: true,  swell: true,  trem: false, build: "swell", release: 1.5, dyn: 3, late: 12, hall: 0.20, tail: 2.2, bright: 0.85, stacc: 1.2 },
  melancholy: { drums: "none",  perc: [],                 color: "sus",  bass: "lament", answer: "cello", piano: true,  swell: true,  trem: false, build: "hush",  release: 1.0, dyn: 5, late: 18, hall: 0.26, tail: 2.8, bright: 0.7,  stacc: 1.3 },
  tense:      { drums: "heart", perc: [],                 color: "none", bass: "pedal",  answer: "none",  piano: false, swell: false, trem: true,  build: "timp",  release: 2.5, dyn: 5, late: 0,  hall: 0.16, tail: 1.8, bright: 0.8,  stacc: 0.8 },
  dramatic:   { drums: "full",  perc: [],                 color: "open", bass: "lament", answer: "horn",  piano: false, swell: true,  trem: true,  build: "timp",  release: 3.5, dyn: 8, late: 0,  hall: 0.20, tail: 2.4, bright: 0.9,  stacc: 1.0 },
  mysterious: { drums: "none",  perc: [],                 color: "sus",  bass: "pedal",  answer: "glock", piano: false, swell: true,  trem: true,  build: "hush",  release: 1.0, dyn: 3, late: 8,  hall: 0.30, tail: 3.0, bright: 0.75, stacc: 1.2 },
};
/* where each character sits on the two axes (used to pull a named piece towards its character, and by the mood check) */
export const MOOD_CENTRE: Record<MoodCharacter, [number, number]> = {
  joyful: [0.65, 0.6], playful: [0.6, 0.72], triumphant: [0.6, 0.85], spirited: [-0.25, 0.75], tender: [0.35, 0.2], nostalgic: [0.0, 0.25],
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
  wedding_men: "triumphant", hallelujah_h: "triumphant", can_can: "playful", turkish_march: "playful",
  entertainer: "playful", maple_leaf: "playful", happy_farmer: "playful",
  moonlight: "melancholy", lacrimosa: "melancholy", wayfaring_st: "melancholy", swan_lake_t: "melancholy",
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
  /* 2026-12-11, lane M: the songs a new learner meets first (every built-in song and every difficulty-1 piece was read line by line;
     the stored notes of each of these were looked at before it was named). Built-in songs: */
  prelude_c: "tender", autumn_viv: "joyful", toreador: "triumphant", burgmuller_ar: "spirited", believe_me: "tender",
  barbara_allen: "nostalgic", flower_moon_cn: "joyful", o_come: "joyful", simple_gifts: "joyful", songbie: "nostalgic", swing_low: "tender",
  spring_song_men: "playful",
  /* imported pieces of difficulty 1, and five better-known ones of difficulty 2 and 3 that no musician would let pass */
  bach_sinfonia_no_7_in_e_minor_bwv_793: "nostalgic", brahms_ich_schell_mein_horn_ins_jam_4487: "nostalgic", chausson_hebe_op_2: "tender",
  chopin_ballade_no_4_in_f_minor_op_52: "nostalgic", mahler_ging_heut_morgen_ubers_feld_3a50: "joyful",
  schubert_das_rosenband_rose_ribbon_280: "tender", schubert_gretchen_am_spinnrade_gret_4f56: "melancholy",
  schubert_im_dorfe_in_the_village: "nostalgic", schumann_ich_grolle_nicht_i_bear_gr_de60: "dramatic",
  schubert_fruhlingssehnsucht_longing_f743: "joyful",
  schubert_der_erlkonig_d_328_the_erlking: "dramatic", schubert_du_bist_die_ruh_you_are_re_cf3c: "tender",
  schubert_ungeduld_impatience: "joyful", chopin_etude_c_10_12_revolutionary: "dramatic", schumann_fruhlingsnacht_spring_nigh_6372: "joyful",
  /* 2026-12-12, closing lane M: the same two lists read once more, line by line. Two pieces stored on the practice ceiling whose notes
     cannot show their pace (the first movement of the "Hunt" quartet is an Allegro vivace assai in 6/8; "Freisinn" is marked Frisch),
     two of Schubert's darkest songs (the stored notes of "Der Doppelgänger" hold no leading tone, so its minor key was left open; "Der
     Zwerg" moves in long declaimed notes over a trembling accompaniment the tune does not show), and two names from the first table
     that the stored tune does not bear out: what is stored as "Finlandia" is the hymn (quarter and half notes at 80), not the fast
     section, and the E major melody of the study nicknamed "Tristesse" is wistful, not dark (a nickname is a title word: it does not
     turn a major-key tune dark). And the theme of Paganini's 24th Caprice (Quasi presto, crisp, in 2/4): a lively minor piece, which
     the rule for a romantic piece took for a storm. */
  mozart_string_quartet_no_17_hunt_i_k_458: "joyful", schumann_freisinn_25_2_free_thinking: "joyful",
  schubert_der_doppelganger_957_13_double: "melancholy", schubert_der_zwerg_the_dwarf: "tense",
  finlandia: "tender", tristesse_ch: "nostalgic", caprice24: "spirited",
};
/* words in a title that NAME a character. Matched on the English TITLE only (not the id, not the composer in brackets) and as
   whole words or word stems: 2026-12-11 review found /hop/ inside "Chopin", /king/ inside "Erlking", /old / inside "told", /ave/ inside
   "have", and words that say nothing about the mood ("Wild Rose", "Fireworks", the "Hunt" quartet, "This Old Man", "O Holy Night").
   A row is [words, valence shift, arousal shift, the character it names, the character it names on the dark side]. The lively dances
   are the one row with a fifth entry: a gigue or a tarantella in a major key is playful, the same dance in a minor key spirited.
   The arousal shift always counts (the word says how the piece goes); the character and the valence shift only count when the notes
   already sit on that character's side (see songMood). */
const HINTS: Array<[RegExp, number, number, MoodCharacter | null, MoodCharacter?]> = [
  [/\b(?:lullab(?:y|ies)|cradle|berceuse|wiegenlied|schlummerlied|slumber|sleep|asleep|dream|dreams|dreaming|tr[äa]umerei|nocturne|notturno|evening|prayer|gebet|ave|serenade|rêverie|reverie)\b/i, 0.05, -0.3, "tender"],
  [/\b(?:funeral|requiem|lament|klage|elegy|elegie|[ée]l[ée]gie|tears|sorrow|sorrows|farewell|adieu|sad|triste|lacrimosa)\b/i, -0.45, -0.15, "melancholy"],
  [/\b(?:march|marche|marches|fanfare|triumph|triumphal|victory|glory|coronation)\b|\bhymn of\b/i, 0.2, 0.3, "triumphant"],
  [/\b(?:dance|dances|polka|gigue|giga|jig|reel|gavotte|bourr[ée]e|tarantella|tarantelle|tambourin|saltarello|cz[áa]rd[áa]s|cs[áa]rd[áa]s|galop|can.?can|badinerie|hornpipe|rigaudon|passepied|[ée]cossaise|contredanse|scherzo|rag|ragtime|hop|skip|joke|humoresque|horseman)\b/i, 0.2, 0.25, "playful", "spirited"],
  [/\b(?:joy|joyful|happy|merry|jingle|celebration|spring|sunshine|party|birthday)\b/i, 0.3, 0.05, "joyful"],
  [/\b(?:storm|stormy|tempest|battle|witch|witches|ghost|ghosts|demon|devil|fury)\b/i, -0.25, 0.35, "tense"],
  [/\b(?:mist|shadow|shadows|secret|mystery|mysterious|spell|grotto|cave)\b/i, -0.1, -0.15, "mysterious"],
  [/\b(?:long ago|memory|memories|remembrance|auld|yesterday|autumn)\b|\bhome\b/i, -0.05, -0.1, "nostalgic"],
];
/* a tempo mark or a form in the title says how fast the piece goes: the composer's own word, which the stored practice tempo has lost
   (a Presto and an Adagio can both be stored at 79). Arousal only: these words never touch valence and never name a character, and
   none of them is in HINTS (a word counts once). A row is [words, arousal shift, the side of the line the mark puts the piece on]:
   a piece marked Allegro is not left calm by its long notes, and one marked Adagio is not made lively by its ornaments. */
const LEARNED = /\b(?:fugue|fuga|fughetta|contrapunctus|ricercar|ricercare|canon)\b/i;      // strict counterpoint: serious, never a dance
const PACE: Array<[RegExp, number, number]> = [
  [/\b(?:presto|prestissimo|vivace|vivo|allegro|toccata|courante|corrente|r[ée]jouissance|perpetuum|furiant)\b/i, 0.2, 0.46],
  [/\b(?:allegretto|rondo|rondeau|waltz|valse|walzer|capriccio|caprice|[ée]tude|study|invention|spinning)\b/i, 0.1, 0],
  [/\b(?:pastorale|barcarolle|barcarole|gondola|gondellied|romance|romanze|air|arioso|meditation|consolation)\b/i, -0.1, 0],
  [LEARNED, -0.12, 0],
  [/\b(?:adagio|largo|larghetto|lento|grave|andante|andantino|sarabande|siciliano|siciliana|sicilienne|pavane)\b/i, -0.2, -0.32],
];
const DARK: Record<string, boolean> = { melancholy: true, tense: true, dramatic: true, mysterious: true };
/* genres whose minor-key pieces are written to be dark (art music): there a second reading that agrees is enough */
const ART: Record<string, boolean> = { classical: true, romantic: true, baroque: true, impressionism: true };
/* genres where a fast piece in a minor key may be agitated or stormy (Sturm und Drang, the romantic minor): everywhere else (a baroque
   suite, a folk tune, a children's song, a song the player wrote) a lively minor piece is a dance */
const STORMY: Record<string, boolean> = { classical: true, romantic: true, impressionism: true };
/* what a genre says before the notes are read (a small prior, never the decision) */
const GENRE_PRIOR: Record<string, [number, number]> = {
  kids: [0.2, 0.1], folk: [0.08, 0], carol: [0.1, 0], gospel: [0.12, 0.05], jazz: [0.05, 0.05], swing: [0.12, 0.12], bossa: [0.08, -0.08],
  blues: [-0.12, -0.02], soul: [0.05, -0.02], neosoul: [0, -0.1], baroque: [0, 0.05], classical: [0.05, 0], romantic: [-0.05, -0.05],
  impressionism: [-0.05, -0.15], cn: [0, -0.05],
};

const NAT = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const midiOf = (n: string): number | null => { const m = /^([A-G])([#b]?)(-?\d+)$/.exec(n); if (!m) return null; return (parseInt(m[3], 10) + 1) * 12 + NAT[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0); };
const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x));
const MAJ = [0, 2, 4, 5, 7, 9, 11], MIN = [0, 2, 3, 5, 7, 8, 10];
/* Krumhansl & Kessler (1982) key profiles: the second reading of the mode, and the key when the caller hands none over */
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
/* the shortest note a learner is asked to play lasts about 0.19 s: songs-src/tools/extract.py slows every imported piece until its
   shortest common note (the 12th percentile of its note values) lasts that long, and stores THAT tempo as `bpm` (50-140; the score's
   own tempo is not kept, and where the score names none the extractor starts from 84). A song whose shortest common note sits at this
   ceiling is being played as fast as the app lets it: its stored tempo is a floor of the piece's own tempo, not the tempo. */
const PRACTICE_CEILING_S = 0.2;

/** The measurable facts about a melody that the mood is read from. Pure. */
export function songFeatures(song: any, bpb = 4) {
  const seq: Array<[string, number]> = (song && song.seq) || [];
  const bpm = (song && song.bpm) || 100, spb = 60 / bpm;
  const w = new Array(12).fill(0), durs: number[] = [];
  let beat = 0, n = 0, sumM = 0, lo = 999, hi = -999, short = 0, long = 0, off = 0, rest = 0, leap = 0, prev: number | null = null, sx = 0, sy = 0, sxx = 0, sxy = 0, dotted = 0;
  for (const [note, d0] of seq) {
    const d = +d0 || 0;
    if (note === "R") rest += d;
    else {
      const m = midiOf(note);
      if (m != null) {
        n++; sumM += m; lo = Math.min(lo, m); hi = Math.max(hi, m); w[m % 12] += d || 1; durs.push(d);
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
  /* how much of the tune RUNS: the notes inside a run of four or more equal values of half a beat or less (a gigue, a tarantella and an
     Allegro in sixteenths run; a hymn, a lullaby and a march in dotted rhythm do not). Counted in beats, so the practice tempo cannot bias it. */
  let run = 0;
  for (let i = 0; i < durs.length;) { let j = i; while (j + 1 < durs.length && durs[j + 1] === durs[i]) j++; if (j - i + 1 >= 4 && durs[i] > 0 && durs[i] <= 0.5) run += j - i + 1; i = j + 1; }
  /* the shortest common note value (the extractor's own measure), and whether it sits on the practice ceiling at the stored tempo */
  const sorted = durs.filter((d) => d > 0).sort((x, y) => x - y), p12 = sorted.length ? sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.12))] : 1;
  const capped = n >= 8 && p12 * spb <= PRACTICE_CEILING_S;
  return {
    n, bpm, bpb, beats: total, seconds: total * spb, nps: n / Math.max(1e-6, total * spb), mean: n ? sumM / n : 66, range: n ? hi - lo : 0,
    shortShare: n ? short / n : 0, longShare: n ? long / n : 0, offShare: n ? off / n : 0, restShare: rest / total, dottedShare: n ? dotted / n : 0,
    leap: n > 1 ? leap / (n - 1) : 0, slope, w, runShare: n ? run / n : 0, shortest: p12, capped,
  };
}

/** The mood of a song. ctx: { bpb, genre (SONG_GENRES / the row's style), key ({root, minor} as the game detected it), title }.
    The same song always gives the same profile. */
export function songMood(song: any, ctx: any = {}): MoodProfile {
  const f = songFeatures(song, ctx.bpb || 4);
  const second = keyOf(f.w);
  const key = ctx.key && typeof ctx.key.root === "number" ? { root: ((ctx.key.root % 12) + 12) % 12, minor: !!ctx.key.minor } : second;
  const genre = String(ctx.genre || "");
  const title = String(ctx.title || (song && (song.en || song.title)) || "").replace(/\s*\([^)]*\)\s*$/, "");
  const why: string[] = [];
  /* mode: the strongest single cue for valence — when the notes PROVE it. The game's key detector decides a tune with no leading tone by
     its last note, so "Oh! Susanna" (C D E F G A, ending on D) arrives here as D minor (2026-12-11 review: 116 of the 463 "minor" songs
     had no note that proves it, and 92 of them got a dark band). A minor key is proven by its own raised seventh in a tune that no single
     major scale holds (a tune that merely leaves its major scale, as every piece that modulates to the dominant does, proves nothing);
     failing that, a second reading of the same notes (Krumhansl & Kessler's profiles) must agree. A five-note scale with no semitone
     (the pentatonic of a spiritual, of a guqin piece, of a Scottish air) has neither a leading tone nor a sixth degree: the two readings
     can only go by which of its notes is held longest, so it proves nothing either. When the mode is open it says little: energy,
     register and genre decide. */
  const tot = f.w.reduce((x, y) => x + y, 0) || 1;
  const fitsMajor = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].some((r) => MAJ.reduce((x, st) => x + f.w[(r + st) % 12], 0) / tot > 0.97);
  const leading = f.w[(key.root + 11) % 12] / tot;
  const used = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].filter((pc) => f.w[pc] / tot > 0.03);
  const pentatonic = used.length <= 5 && !used.some((pc) => used.includes((pc + 1) % 12)) && used.reduce((x, pc) => x + f.w[pc], 0) / tot >= 0.96;
  const proof: "proven" | "agreed" | "open" | "major" = !key.minor ? "major" : !fitsMajor && leading >= 0.01 ? "proven" : second.minor && !pentatonic ? "agreed" : "open";
  const minorSure = proof === "proven" || proof === "agreed";
  let v = !key.minor ? 0.4 : minorSure ? -0.42 : 0.1;
  why.push(!key.minor ? "mode: major (valence up)" : minorSure ? `mode: minor, ${proof} (valence down)` : pentatonic ? "mode: a five-note scale, read as minor by its last note (not counted)" : "mode: read as minor by the last note only, the notes fit a major key (not counted)");
  /* tempo: a share of valence (fast + major reads happy, slow + minor sad). A tempo on the practice ceiling is not a slow tempo: it does not count against the tune. */
  const tV0 = clamp((f.bpm - 96) / 60, -1, 1), tV = f.capped ? Math.max(0, tV0) : tV0;
  v += 0.2 * tV;
  /* energy (2026-12-11 review, F8: half of arousal was the stored tempo measured from 55 bpm, and a major tune needed 0.36 to be lively,
     which a tune in quarter notes only reached at about 110 bpm; 523 of the 1,377 shipped songs read "tender"). Three terms, set on
     344 pieces whose pace is known (the built-in songs as a musician knows them; imported pieces whose catalogue name carries a tempo
     mark or a form; a sample of the pieces stored on the practice ceiling):
       pulse    the stored tempo, from 45 bpm. It is the real tempo of a built-in song, and there it is the best single cue.
       motion   notes a second as the learner plays them.
       span     range and leaps: a wide instrumental line moves more than a narrow sung one.
     and for a tune stored ON the ceiling, whose tempo is only a floor, the share of it that runs in its short values. (Nothing in
     the notes tells a florid Adagio from an Allegro there: the title's own word does, below.) */
  const pulse = clamp((f.bpm - 45) / 95, 0, 1), motion = clamp((f.nps - 0.8) / 2.8, 0, 1);
  let a = 0.5 * pulse + 0.25 * motion + 0.08 * clamp((f.range - 7) / 17, 0, 1) + 0.04 * clamp((f.leap - 1.5) / 4, 0, 1) + (f.capped ? 0.2 * f.runShare : 0);
  why.push(`energy: ${f.bpm} bpm${f.capped ? ` (a practice tempo on the ceiling: at least this fast; ${Math.round(100 * f.runShare)} % of the tune runs)` : ""}, ${f.nps.toFixed(1)} notes a second, a range of ${f.range} semitones (arousal ${a.toFixed(2)})`);
  /* register: a tune that lives high is brighter */
  const rV = clamp((f.mean - 67) / 10, -1, 1);
  v += 0.1 * rV;
  if (Math.abs(rV) > 0.4) why.push(rV > 0 ? "register: high (brighter)" : "register: low (darker)");
  /* articulation: short notes read lively, long ones tender */
  v += 0.08 * (f.shortShare - 0.35) - 0.06 * (f.longShare > 0.3 ? 1 : 0);
  /* contour: a tune that climbs lifts, one that sinks sighs (a small cue) */
  v += clamp(f.slope * 0.6, -0.05, 0.05);
  const gp = GENRE_PRIOR[genre]; if (gp) { v += gp[0]; a += gp[1]; }
  /* the title, first for the pace: a tempo mark or a form (arousal only), then the arousal of a word that names a character */
  for (const [re, da, bound] of PACE) if (re.test(title)) {
    a += da; if (bound > 0) a = Math.max(a, bound); else if (bound < 0) a = Math.min(a, -bound);
    why.push(`title: "${(re.exec(title) || [""])[0]}" (${da > 0 ? "a fast" : "a slow"} form or tempo mark)`); break;
  }
  let hint: MoodCharacter | null = null, hintDark: MoodCharacter | null = null, hintDv = 0;
  for (const [re, dv, da, ch, chDark] of HINTS) if (re.test(title)) { a += da; hintDv = dv; hint = ch; hintDark = chDark || null; why.push(`title: "${(re.exec(title) || [""])[0]}"`); break; }
  v = clamp(v, -1, 1); a = clamp(a, 0, 1);

  /* a march: dotted rhythms, or the title says so (a lively piece in 2/4 alone is a polka or a galop as often as a march) */
  const marchLike = f.dottedShare > 0.18 || /\b(?:march|marche|fanfare)\b/i.test(title);
  /* a lively piece on the dark side is a dance (spirited) unless it comes from a genre whose fast minor pieces are stormy; there it is
     tense, or dramatic at the top of the scale, unless the title names a dance. Two things are neither, and get the quiet dark band:
     a fugue, a canon or a ricercar (no tambourine under the Art of Fugue), and a tune that does not MOVE: fewer than two notes a
     second. The stored tempo alone does not make a storm: an imported piece in 3/8 or alla breve is stored in doubled note values at
     up to 140 bpm, and Brahms's folk-like "Vor dem Fenster" got the heartbeat and the tremolo that way. */
  const learned = LEARNED.test(title), moves = f.nps >= 2, dance = hintDark === "spirited" || (!STORMY[genre] && !learned);
  let ch: MoodCharacter;
  if (v >= 0.2) ch = a >= 0.6 ? (marchLike ? "triumphant" : (f.shortShare >= 0.45 || genre === "kids") ? "playful" : "joyful")
    : a >= 0.36 ? ((genre === "kids" || f.shortShare >= 0.55) ? "playful" : "joyful") : "tender";
  else if (v > -0.2) ch = a < 0.42 ? (minorSure && (genre === "impressionism" || f.mean < 62) ? "mysterious" : "nostalgic") : !minorSure ? "playful" : learned ? "melancholy" : "spirited";
  else ch = a < 0.42 || learned || !moves ? "melancholy" : dance ? "spirited" : a < 0.68 ? "tense" : "dramatic";
  /* a title that names the piece's character decides between neighbours (a lullaby in a major key is tender, not joyful). It chooses
     between neighbours on the same side only: `ch` above was read from the notes, without the word's own valence, so a word in a title
     never turns a dark tune bright or a bright one dark ("Spring River Flower Moon Night" was made joyful by its first word). */
  let hinted = false, against = false;
  let from: "override" | "title" | "features" = "features";
  if (hint) {
    const side = (c: MoodCharacter) => Math.sign(MOOD_CENTRE[c][0] || 0.01);
    /* a word that names a lively character ("Joy", "Spring", "Glory") says the piece is bright, not that it is fast: on a tune the
       notes leave calm ("Jesu, Joy of Man's Desiring", "Spring River Flower Moon Night", a chorale at 50 bpm) the calm reading stays */
    const fits = (c: MoodCharacter) => side(c) === side(ch) && (MOOD_CENTRE[c][1] < 0.5 || a >= 0.36);
    if (fits(hint)) { ch = hint; hinted = true; }
    else if (hintDark && fits(hintDark)) { ch = hintDark; hinted = true; }
    else against = side(hint) > 0 && side(ch) < 0;
    if (hinted) { from = "title"; v = clamp(v + hintDv, -1, 1); }
  }
  const ov = song && MOOD_OVERRIDES[song.id];
  if (ov) { ch = ov; from = "override"; why.push("a well-known piece: its character is named in MOOD_OVERRIDES"); }
  if (from === "override" || hinted) { const [cv, ca] = MOOD_CENTRE[ch]; v = clamp((v + cv) / 2, -1, 1); a = clamp((a + ca) / 2, 0, 1); }
  /* a dark band (no kit, the "heart" pulse, tremolo, a lament) is only played on good evidence: a named piece, a title that says so, a
     proven minor key, or in art music a minor key two readings agree on, unless the title names a bright character (a "Lullaby", a
     "Spring" song that two readings call minor: the evidence is split). Otherwise the profile is still returned, marked not sure.
     (The spirited band is not a dark band: nothing in it names a mode, so it is played on the same evidence as any lively band.) */
  const sure = !DARK[ch] || from === "override" || hinted || proof === "proven" || (proof === "agreed" && !!ART[genre] && !against);
  if (!sure) why.push("dark by the notes alone, on thin evidence: the game plays the band without the mood devices");
  const dev = { ...MOOD_DEVICES[ch], perc: MOOD_DEVICES[ch].perc.slice() };
  /* the pulse the learner actually plays to: under 72 bpm nothing is added that would hurry it */
  if (f.bpm < 72) dev.perc = [];
  const steps = key.minor ? MIN : MAJ;
  const style = ch === "joyful" || ch === "playful" || ch === "spirited" ? "folk" : ch === "triumphant" || ch === "dramatic" || ch === "tense" ? "classical" : ch === "mysterious" ? "impressionism" : "romantic";
  return {
    valence: +v.toFixed(3), arousal: +a.toFixed(3), character: ch, dev, minor: key.minor, tonic: key.root, scale: steps.map((s) => (key.root + s) % 12),
    why, from, proof, sure, style, feat: { bpm: f.bpm, nps: +f.nps.toFixed(2), mean: +f.mean.toFixed(1), range: f.range, shortShare: +f.shortShare.toFixed(2), offShare: +f.offShare.toFixed(2), leap: +f.leap.toFixed(2), runShare: +f.runShare.toFixed(2), capped: f.capped ? 1 : 0 },
  };
}
