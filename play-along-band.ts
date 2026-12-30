/* ── play-along-band.ts ──
   The band that plays along with a Play Along song, arranged like a small
   production: drums the whole way (kick, snare with a clap in Fever, closed
   and open hats, a tom fill at the end of every fourth bar, a crash on the
   big moments), a warm drone under everything, and then the song builds as
   you play — bass once the combo reaches 3, a string section and open hats
   from 8, and in Fever brass stabs, a plucked arpeggio with an echo, sixteenth
   hats and a crash as it starts. The last chord of the song is a finale.
   Play right and the music fills in — drone from the first hit, bass from 3,
   strings from 8, the Fever layers on top; miss and it drops back to the
   drums until the combo builds again — the drums never stop, so the player
   never loses the beat.

   The build is arranged, not switched: a new layer waits for the next bar line
   with a riser and a pickup into it, Fever drops on the bar line, a slip thins
   the band by how the last judgements went instead of emptying it, the song has
   a verse / chorus / break form from its bar numbers, each genre has its own
   fill, the pads are voice-led and keep clear of the tune, and the last chord
   is led into by a roll and a rising run (all in play(); the tests are the
   P02-P17 sections of scripts/smoke-band-style.mjs and scripts/verify-band-notes.mjs).

   Everything is scheduled on the audio clock a little ahead of time (see
   pump), the same way the metronome clicks are, so a stalled frame never
   makes a late drum: the sound was already booked. The harmony comes from
   songChordBars() — the same chord-per-bar analysis the left-hand part is
   built from — at half-bar grain for 4/4. Nothing is downloaded: every voice
   is synthesised, and the band's own compressor and echo are built the first
   time it makes a sound.

   Two things the mic changes: a pitched band note coming out of the speaker
   can be heard by the mic as a note the player pressed. So while the mic is
   listening, a player on a real piano gets soft drums only (unpitched, which
   the pitch detector rejects), and a player tapping the screen gets the full
   band with every band note's pitch — and its first partials, since the
   string and brass voices are rich in them — blacklisted from detection while
   it sounds (_accMarkSuppress, the mechanism the game's own sounds use).
   In the left-hand and two-hand modes the band plays no bass — that part is
   the player's — and keeps its chords above it.

   All sound goes through the app's sound bus, so the app-wide mute silences
   the band too. ── */
import { audioBus, _accMarkSuppress, _accNoise, _sfxMuted, _micSafe, hfPing, playCrowd } from "./music-engine";
import { loadBandSamples, sampleReady, sampleRange, sampleSeconds, playSample, trimBandSamples, STRING_SET } from "./band-samples";

/* ── 2026-12-04 · a produced band (owner: "the backing track and the piano must sound professional") ──
   What this round added, all of it for a STYLED song only (a style the table below does not know still books and sounds exactly
   the band it always had):
     - a real drum kit: one-shots of the soundfont's standard kit (band-samples.ts `drum_kit`), and behind them — until they load,
       offline, and in the offline lab — drums synthesised in layers (a kick with a click, a body and a sub; a snare with two shell
       modes under shaped noise; hats, ride and crash from a bank of inharmonic square waves through steep high-passes instead of
       plain white noise). A pianist on the microphone keeps the old, proven noise drums.
     - feel: `swing` per style (the off-beat eighth is late), dropped when the tune itself is written in even eighths; and
       humanised velocity and timing, a function of the half-beat index (hsh), never of a random number: the same song played the
       same way still books the same thing.
     - a soft harmonic bed from the first bar (a pad and a bass root far under the tune) for a player the band may play pitched
       notes for; the layers the combo earns still arrive on top of it.
     - the instruments that shipped unused: the electric piano (the `epiano` lead and the `comping` part), the nylon guitar
       (plucks, strums, the bossa comping), the harp (rolls, the run into the last chord) and pizzicato strings (classical).
     - sevenths: the chords the band is handed may carry a fourth pitch class (songChordBars `sevenths`, see bandChordOpts): the
       comping, the electric piano, the pad and the rolled chords play it.
     - an ending for every styled song, whatever the combo, and a ring-out that decays instead of a straight fade. */

/* ── 2026-12-10 · a band that plays the song's MOOD (owner: "the backing track is what controls the player's emotion") ──
   createBand takes `opts.mood`, the profile play-along-mood.ts works out for the song (valence, arousal, a named character and the device
   set for it). With it, and only for a styled song the band may play in full for, the arrangement is shaped by the levers the music
   psychology literature associates with emotion (the references are in play-along-mood.ts; nothing here measures a listener):
     loudness      the phrase breathes (moodDyn: an eight-bar arc, a crescendo to its peak, a breath at its end)
     expectation   the last bar of every phrase (four bars in a short song, eight in a long one) BUILDS (a snare or timpani roll, claps that double, a swell, or a hush) and the
                   downbeat RELEASES it (a crash and a low impact, the band a few dB up); a suspended fourth that resolves to the third
     consonance    added ninths and sixths for warmth, open fifths for strength, a pedal note under changing chords for tension
     register      a brighter or a darker pad, a glockenspiel far above the tune or a cello under it
     groove        tambourine, shaker and hand claps, an octave bounce in the bass, for the songs that should move
     articulation  shorter or longer notes; a band that sits a few milliseconds behind the beat for the tender ones
     repetition    in the gaps of the tune an instrument ANSWERS the player's last phrase: its shape, in the chord's notes
   and by more real instruments: recorded cello and violin sections with their own vibrato, a recorded flute, glockenspiel and timpani
   (band-samples.ts, VSCO-2 CE), a hall of its own with a mood-dependent tail, drum hits that are never twice the same.
   A caller that passes no mood, a style the table does not know and a pianist on the microphone get the band exactly as it was. */

/* ── 2026-12-12 · REAL STRINGS (owner, after listening: "better, but the STRINGS above all: use real string sounds, not synthesised
   synthesizer sounds") ──
   What the measurements said of the band he heard: by level its strings were sawtooth oscillators (the pad of most styles, the pad
   of every style until its files had arrived, the counter-line of the classical and romantic styles, the drone), the sampled strings
   sat 14-24 dB under them, the "tremolo" was a volume wobble, and a third of what a recorded section put out was the bus exciter's
   clipping. Now, for every STYLED song:
     - every string voice is a recording of players (band-samples.ts: STRING_SET, the layered ensemble; one constant chooses it): the
       pad of EVERY style, the bed, the drone, the pedal, the counter-line, the cello answer, the practice hold, and a cello under the
       bass's lament step. The tremolo is the one the players bowed (strings_trem) over a sustained cello pedal; pizzicato is the
       sections plucking, two takes in turn; a swell rides the level AND opens the voice's filter as it grows.
     - A STRING VOICE IS NEVER A SYNTHESIZER, NOT EVEN FOR A MOMENT. While its set has not arrived the part RESTS (the band is its
       drums, its bass and the style's keyboard or guitar) and it enters on the first bar line after the set is ready (`came`, play()).
       Nothing is fetched for it after Start (band-samples.ts holds every request while a run is on). The oscillator string voices are
       still in section() and pluck(), but only as the labs' STAND-IN (`opts.standIn`: the offline lab cannot decode an MP3, and
       scripts/verify-band-sampled.mjs levels every recording against the voice it replaced); the game never passes it.
     - the sustained recorded voices (the strings, the flute, the oboe, the horn) reach the mix PAST the exciter's tap (node(): the
       second pitched bus), and so does the hall's return.
     - the horn, the oboe, the harp and the brass stabs are recordings too (horn_sus, oboe_vib, harp_real, brass_stab), the flute is
       the recorded one in every song; until they are loaded those four play their synthesised voice, as every non-string voice does.
   A song with no style plays the plain band exactly as before, its oscillator pad included (it never used a sample). */
export const BAND_LEVELS = [0, 0.55, 1, 1.35];   // off, soft, normal, full
const LOOKAHEAD = 0.35;
/* the band's master gain. Owner 2026-10-10: "the backing track is too quiet, ten percent louder" — 0.21 -> 0.231 (+0.83 dB).
   Checked against the three numbers that decide the mix (no clipping, <= 90 % of the energy under 250 Hz, band >= 12 dB under the
   player's note): the quietest margin before the change was the carol style at -13.4 dB, so it lands at about -12.6 dB.
   Owner 2026-10-10, again: "another fifteen percent" -> 0.231 -> 0.2657 (+1.2 dB). That alone would take carol (organ) and the
   classical waltz past the 12 dB gate, so the organ drawbars are trimmed to compensate (see organ below). */
const MASTER = 0.2923;
/* 2026-12-12 review · a style's own trim of the master, in dB, AFTER the band's compressor. The Baroque band (no drum kit; a harpsichord,
   the continuo strings, a walking bass) measured the quietest of every style with its recorded voices in (-28.2 LUFS, where the others
   read -24.6 to -27.7), and 13.6 LU under the player's part of a busy sonata (d_scarlatti_sonata_in_c_major), where the band is held
   between 5 and 13 LU under it (scripts/verify-band-sampled.mjs `songs`, "heard"). Raising one of its voices does not reach the
   output: the band's compressor levels it (the continuo pad +1.5 dB moved that song by 0.1 LU, measured). Its songs had 6.7 dB of
   room under the 12 dB rule (closest: -18.7 dB at the 90th percentile), so the trim spends 1.5 of them. */
const STYLE_TRIM_DB = { baroque: 1.5 };
/* mix-and-master constants (see node()): EXC_DRIVE is the gain in front of the exciter's soft clip, EXC_BLEND its level back into
   the mix, BASS_H2/H3 the levels of the bass's own 2nd and 3rd harmonic and BASS_FUND the trim of its fundamental. Set by measurement (scripts/analyze-band-sound.mjs --ab), not by ear. */
const EXC_DRIVE = 200, EXC_BLEND = 0.15, BASS_H2 = 0.1, BASS_H3 = 0.06, BASS_FUND = 0.9;
/* the exciter's return: the corner of the high-pass its product comes back through, and how many second-order stages it has (node()).
   2026-12-12 · 3 kHz and one stage until now. What a clipper hands back is mostly the band it was fed (1.3-2.6 kHz) and only then its
   harmonics, and one 12 dB stage at 3 kHz let that through: once the lab's shelf was right (verify-band-sampled.mjs `lab`), the
   stage moved the band's 800-2500 Hz, the player's octave and the range the microphone reads, by 3.3 to 8.9 points of the whole
   mix where 0.7 is the limit (scripts/verify-mix-master.mjs, P14). Two stages at 3.4 kHz: the share of 800-2500 Hz no longer rises
   in any style (see the gate's line), and the product is what it was described as: harmonics above the tune. */
const EXC_HZ = 3400, EXC_STAGES = 2;
/* ...and ten percent more again (owner, 2026-10-10). The three numbers that decide the mix have no room left for a plain gain
   increase — the classical waltz and carol sat 0.3 and 0.8 dB above the 12 dB gate — and the voices that decide them are the ones
   that live in the player's octave (the section() voices: pads, strings, organ, celesta, horn, wind, sax, vibes). So this time the
   master goes up and those voices are held where they were (SECT = 1 / (0.2923 / 0.2657)): drums, bass, harpsichord and plucks get
   the full ten percent, the voices that could mask the tune get none. */
const SECT = 0.2657 / 0.2923;                    // seconds booked ahead of the audio clock

/* ── the arrangement per song (owner, 2026-10-03: "the backing track has to be
   beautiful — add whatever sounds suit the piece") ──
   Before this the band played one kit for all 1,067 songs: a Baroque fugue and
   a jazz shuffle got the same rock drums. The song's genre/era was already in
   the data — SONG_GENRES (songs-data.ts), one value per song — but createBand
   never saw it. The caller passes it as `style` and this table turns it into a
   kit, a lead voice and a pad.

   A style this table does not know (a song the player wrote, an id missing from
   SONG_GENRES) falls through to `rock`, which is byte-for-byte what the band
   has always played — nothing changes for a song we cannot place. */
export const BAND_STYLES = {
  baroque:       { drums: "none",    lead: "harpsichord", pad: "continuo", extra: ["flute", "harp"], bass: "walk" },
  classical:     { drums: "timpani", lead: "strings",     pad: "strings",   extra: ["oboe", "horn"], fill: "tom", bass: "pedal", pizz: true },
  romantic:      { drums: "soft",    lead: "strings",     pad: "strings",   extra: ["horn", "harp"], fill: "tom", bass: "pedal" },
  impressionism: { drums: "none",    lead: "celesta",     pad: "softpad",   extra: ["flute", "harp"], bass: "pedal" },
  kids:          { drums: "clap",    lead: "pluck",       pad: "musicbox",  extra: ["vibes", "flute"], fill: "clap", bass: "boom" },
  folk:          { drums: "clap",    lead: "pluck",       pad: "pluck",     extra: ["strum", "flute"], fill: "clap", bass: "boom" },
  cn:            { drums: "soft",    lead: "pluck",       pad: "pluck",     extra: ["flute", "harp"], fill: "tom" },
  carol:         { drums: "none",    lead: "organ",       pad: "organ",     extra: ["flute", "horn"], bass: "pedal" },
  gospel:        { drums: "soft",    lead: "organ",       pad: "strings",   extra: ["horn", "sax"], fill: "flam", bass: "push", swing: 0.56, back: "rim", sev: "all" },
  jazz:          { drums: "ride",    lead: "pluck",       pad: "comping",   extra: ["vibes", "sax"], fill: "brush", bass: "walk", swing: 0.64, sev: "all" },
  /* the jazz & blues originals carry their idiom in the index row's `sty` and no genre
     of their own (they are not in SONG_GENRES — they are not even in the bundle), so
     without these three keys a blues would ride the default rock kit: a snare backbeat
     under a shuffle. blues/swing/bossa book the ride cymbal and the comping pad, which
     is what the pieces themselves are written for. */
  blues:         { drums: "ride",    lead: "pluck",       pad: "comping",   extra: ["sax", "vibes"], fill: "brush", bass: "walk", swing: 0.66, sev: "blues" },
  swing:         { drums: "ride",    lead: "pluck",       pad: "comping",   extra: ["sax", "vibes"], fill: "brush", bass: "walk", swing: 0.66, sev: "all" },
  bossa:         { drums: "bossa",   lead: "epiano",      pad: "comping",   extra: ["vibes", "strum"], fill: "rim", bass: "bossa", sev: "all" },
  soul:          { drums: "soft",    lead: "epiano",      pad: "strings",   extra: ["sax", "horn"], fill: "flam", bass: "push", swing: 0.54, back: "rim", sev: "all" },
  neosoul:       { drums: "soft",    lead: "epiano",      pad: "pad",       extra: ["vibes", "sax"], fill: "flam", bass: "push", swing: 0.56, back: "rim", sev: "all" },
};
/* 2026-12-04 · `swing`: where the off-beat eighth falls in the beat (0.5 even, 0.667 a triplet); `back: "rim"`: a side stick on 2 and 4 and a
   second kick once the bass is in; `sev`: which chords get a seventh ("all": every diatonic seventh, "blues": dominant sevenths on I, IV and V;
   every other STYLED song gets the cadence only: V7 into I, and the major V in a minor key); `pizz`: pizzicato strings on the weak beats;
   drums "bossa": kick on 1 and 3 with a side-stick clave over even eighths. */
/** The options songChordBars() should be called with for this style's band (the left-hand part never passes them). A style the table does
    not know gets none: its chords are the triads they always were. */
/* 2026-12-10 · `mood`: a calm, dark song (melancholy, nostalgic, mysterious) changes chord once a bar instead of twice: a slower harmonic
   rhythm is part of what makes music read as calm (docs/music-and-emotion-principles.md, rule 3: to calm a track, slow and thin it). */
export function bandChordOpts(style, mood = null) {
  const k = BAND_STYLES[style]; if (!k) return {};
  const o: any = { sevenths: k.sev || "cadence" };
  if (mood && mood.arousal < 0.32 && mood.valence < 0.2) o.split = false;
  return o;
}
const styleOf = (s) => BAND_STYLES[s] || null;      // null = the default rock band
/* ── 2026-12-12 review · the style a song is PLAYED in (use-play-along.ts bandArr; the labs read the same function). `genre`: the song's
   own (SONG_GENRES or its index row's `sty`); `read`: what play-along-mood.ts made of its notes (null when there is none); `drill`: a
   generated drill (a scale, a chord, an interval, a progression). The rule "a style the table does not know plays the plain band"
   is createBand's and stays; this decides which songs reach it. Before this, two kinds of song did, and with it the plain band's
   SAWTOOTH string pad, the very sound the owner asked to be rid of (2026-12-12: "use REAL string sounds, not synthesised
   synthesizer sounds"): every generated drill, and a song with no genre whose dark reading was not sure (about 14 % of the
   originals measured: 411 of 3,000). Now both play a styled band WITHOUT the mood's devices (the caller still passes no mood):
     - a drill: "folk", the boom-chick bass and the claps of a song that goes with the beat (the point of a drill), and nothing
       in it says major or minor;
     - an unsure dark reading: its own style when that style has a drum kit (a melancholy reading: romantic, the soft kit),
       else "folk": a dark reading on thin evidence must not take the drums away (a cheerful tune that the key detector read as
       minor is the case the 2026-12-11 review found), and the band without its mood is a bright one anyway.
   A song with a genre keeps it, a sure reading keeps its own style, exactly as before. ── */
export function bandStyleOf(genre, read = null, drill = false) {
  if (genre) return genre;
  if (drill) return "folk";
  if (!read) return "";
  if (read.sure === false) { const k = styleOf(read.style); return k && k.drums !== "none" && k.drums !== "timpani" ? read.style : "folk"; }
  return read.style || "";
}
/* ── real instruments (owner, 2026-10-31/11-01: "the backing track must be as good as the leading piano apps"): a styled song plays its bass, its string pad, its flute and its Fever brass from
   real instrument samples (band-samples.ts) once they are loaded. Everything else about the voice stays: the same pitches, the same filter and envelope, the same suppress() for the mic, the same
   level rules. A sample that is not loaded (still fetching, offline, a browser that cannot decode it) plays the old synthesised voice, and a song with no style (the default band) never uses a
   sample at all, so "a style the table does not know plays exactly the old band" still holds. SAMPLE_K matches each instrument's level to the synthesised voice it replaces
   (calibrated by scripts/verify-band-sampled.mjs against the layer levels and the 12 dB rule). */
const SAMPLE_SINE = 1.9;
/* 2026-12-11 · every one of these gains was MEASURED again, one note at a time (scripts/verify-band-sampled.mjs, `voices`: one note of
   each recorded instrument, alone, through the band's own chain in Chromium, against the synthesised voice it replaces; the level
   over the length the band really books it for). What stood here had been set on the level of the WHOLE band, which the bass and the
   drums decide: the recorded strings, brass, flute, harp, glockenspiel, timpani and the low piano played 12-48 dB under the voices
   they replaced and the kit 3-21 dB over. The sustained sets are files of one level now (manifest `rms`), so one gain holds for a
   short note and a held one.
   THE VOICES THAT PLAY ON THE TUNE'S OWN PITCHES (the recorded cello and violin sections, and the band's grand below): at the same
   level as its stand-in a recorded section carries 2-6 dB more between 250 and 1000 Hz, where the tune is (two saws spread a note
   over its fundamental, below that band for a cello's notes, and a long row of partials above it; a section's sound is its first few
   partials), and the grand 6.8 dB more. Levelled to their stand-ins (6.3 and 22) a real song broke the 12 dB rule with them
   (verify-band-sampled.mjs `songs`: -11.9 dB at the 90th percentile, -8.4 dB against the sampled grand the player hears; with the
   sections or the grand left out it read -15.6 and -15.3). So each sits HALFWAY between its stand-in's level and its stand-in's
   level in the tune's band: the sections 1.7 dB down, the grand 3.3 dB down (15).
   2026-12-12 · measured again on the band the arranger now writes (more short answers, the bounce, the fills), five notes for every
   use instead of one. With the energy factor of section() (envMs: a short recorded note no longer measures over its stand-in) the
   sections read -3.9 to -0.5 dB against their stand-ins at 5.4 (they read -3.0 to +1.2 at 5.2 without it), the font's strings
   -1.1 to +0.7 at 7.5 (6.9: -1.3 to +2.4), the flute with vibrato -0.4 at 6.5. The grand stays at 15: its five notes read
   -4.6 dB (median), and at 17 the song closest to the rule broke it against the sampled grand (verify-band-sampled.mjs).
   2026-12-12 · the layered string sets take the sections' gain (they are files of the same level, -20 dBFS over the body; one pad
   note came out at -44.1 dB against the sections' -44.2 with it), the recorded horn, oboe and staccato brass their own, each
   measured against its stand-in by the same table. */
const SAMPLE_K = { acoustic_bass: 2.5, electric_bass_finger: 2.5, strings_ens: 5.4, strings_reg: 5.4, strings_trem: 3.5, flute_vib: 6.5, oboe_vib: 6, horn_sus: 8.5, brass_stab: 16 };
/* the plucked and struck instruments (2026-12-04): the gain of one sampled note against the synthesised pluck / stab it replaces (v = 1) */
const PLUCK_K = { acoustic_guitar_nylon: 8.4, harp_real: 7.3, strings_pizz: 4.3, strings_pizz_rr: 3.8, electric_piano_1: 10.4, glockenspiel: 22, timpani: 18, timpani_rr: 18, acoustic_grand_piano: 15 };
const STAB_K = 1.45;   // a short comping chord of sampled keys against the synthesised stab (its stand-in rings on at full level; the sample decays)
/* the drum kit: General MIDI key -> gain of the one-shot against the synthesised drum it replaces (scripts/verify-band-sampled.mjs) */
const DK = "drum_kit";
const DRUM_K = { 36: 0.48, 37: 0.017, 38: 0.2, 39: 0.032, 41: 0.24, 45: 0.41, 48: 0.41, 42: 0.166, 46: 0.75, 49: 0.41, 51: 0.49, 54: 0.159 };
/* the recorded cymbals, hats and tambourine (2026-12-11). A recorded cymbal has a body between 1 and 3 kHz that the synthesised one
   (noise from 7 kHz up) never had. That is the band the bus exciter listens to, and the exciter gives back the same hash whatever it
   is fed: measured alone, a recorded open hat at the level of the synthesised one read 10 dB over it at the bus, most of it hash,
   and a recorded ride left the whole jazz band 3.3 dB brighter above 2.5 kHz than the band every gate was measured on. It is also
   the range the microphone's pitch detector reads (up to 2.6 kHz), where a ride's ping is close to a pitch. So these five are
   (1) played from DRUM_HP up, and (2) sent to the mix PAST the exciter's tap (node(): `top`), as the synthesised cymbals in effect
   always were: they keep their own top and add no hash of their own. */
const DRUM_HP = { 42: 3000, 46: 3000, 49: 3000, 51: 3000, 54: 3000 };
/* ── a harder note is a brighter one, a softer one darker (2026-12-11) ──
   A recorded note played quieter is only the same recording turned down; a player who plays softer also loses upper partials. So a
   recorded note gets a high shelf that turns down what lies above its first partials by 6 dB for every halving of its loudness under
   the loudness the voice plays out at, 12 dB at the most, and by nothing at that loudness and over: never brighter than the
   recording, so the band's share above the player's octave cannot grow with it. What the shelf takes from the note's LEVEL is given
   back (a part of the shelf's dB, measured per instrument: scripts/verify-band-sampled.mjs prints how a note four times as loud
   tracks), so a soft note is darker and as loud as it was booked.
   TONE: instrument -> [the shelf's corner as a multiple of the note's pitch, the loudness at which the recording plays as it is, the
   part of the shelf's dB given back as level]. DRUM_TONE: drum key -> [corner in Hz, the same part]; a drum plays out at 0.8.
   (2026-12-12 review · the recorded staccato brass plays as recorded from 0.08, not 0.06: at the Fever stab's own loudness, 0.045 x
   the arc, it was the brightest voice of a jazz band (centroid 868 Hz against its stand-in's 523) and, with the recorded kit, put
   the sampled jazz band 1.1 dB over the synthesised one between 800 and 2500 Hz, the player's octave, where 1.0 is allowed;
   scripts/verify-band-sampled.mjs DIAG=jazz: the brass +0.5 dB there, the kit +0.6. A stab is now 2.5 dB darker above 2.5 times
   its pitch at that loudness; a harder one is still brighter.) */
const TONE = {
  strings_ens: [3, 0.06, 0.3], strings_reg: [3, 0.06, 0.3], strings_trem: [3, 0.06, 0.3], brass_stab: [2.5, 0.08, 0.34], horn_sus: [2.5, 0.06, 0.3],
  flute_vib: [1.6, 0.03, 0.1], oboe_vib: [4, 0.03, 0.25],
  acoustic_guitar_nylon: [1.5, 0.05, 0.34], harp_real: [1.2, 0.05, 0.2], strings_pizz: [1.2, 0.03, 0.38], strings_pizz_rr: [1.2, 0.03, 0.38], glockenspiel: [1.5, 0.04, 0.55],
  electric_piano_1: [1.5, 0.04, 0.35], acoustic_grand_piano: [2.5, 0.03, 0.12], timpani: [2.5, 0.8, 0.06], timpani_rr: [2.5, 0.8, 0.06],
  acoustic_bass: [1.6, 0.09, 0], electric_bass_finger: [1.6, 0.09, 0],
};
/* the recorded bass's GROWL (2026-12-11). A sine carries the weight of a sampled bass note (SAMPLE_SINE) and the recording lies 17-24 dB
   under it, so what reached the bus was a sine with a trace of a bass: 10-14 dB less than the synthesised bass between 250 and
   1000 Hz, and a style whose band is little more than the bass (impressionism) had a hole there. The recording's partials from the
   second up are lifted by this many dB (a shelf at 1.6 times the pitch; the velocity shelf of TONE is added to it), which brings the
   electric bass to within 5 dB of the saw there. The upright bass of the font has almost nothing above its third partial (-20 dB and
   less in the files; 16 dB of shelf moved the band's 250-800 Hz by nothing), so it stays a round bass: no shelf makes a saw of it.
   The fundamental, and with it the level and the evenness of the line, stays the sine's. */
const BASS_GROWL = { acoustic_bass: 9, electric_bass_finger: 9 };
const DRUM_TONE = { 36: [170, 0], 41: [120, 0], 45: [135, 0], 48: [175, 0], 37: [2600, 0.45], 38: [2400, 0], 39: [2600, 0.32], 42: [6000, 0.65], 46: [5000, 0.39], 49: [5000, 0.41], 51: [5000, 0.58], 54: [6000, 0.64] };
const toneDb = (v, ref) => Math.max(-12, Math.min(0, 6 * Math.log2(Math.max(1e-6, v) / ref)));
/* seconds of a recording that are skipped at its start. The bowed tremolo is cut where its first stroke begins, and a stroke takes
   30-45 ms to come within 10 dB of the level the tremolo holds (scripts/verify-band-sampled.mjs `voices`: heard 29-44 ms after its
   beat); started 25 ms into the stroke it is heard as soon as the sustained section is. */
const SPEAK_SKIP = { strings_trem: 0.025 };
/* the level of the synthesised tremolo against the same voice held (its LFO moves the gain between 0.36 and 0.96: the root mean square
   of 0.66 + 0.3 sin): what the sustained section plays at when it holds a tremolo voice's chord in place of the tremolo set */
const TREM_MEAN = Math.sqrt(0.66 * 0.66 + 0.3 * 0.3 / 2);
/* ── the same ENERGY over the note as the stand-in (2026-12-12) ──
   A recorded section note speaks at once (section(): it opens in 6 ms and blooms), the synthesised voice it replaces fades in over
   its attack, and an exponential fade-in is 20 dB and more under its level for three quarters of its length. Over a held chord
   that is nothing; over a short note it is a good part of the note: at the same gain a recorded answer of 0.6 s under an attack of
   0.16 s measured 2.4 dB MORE than its stand-in, the same voice as a chord of 1.4 s 0.5 dB more (scripts/verify-band-sampled.mjs,
   `voices`), and "the level of the voice it replaces" is the level over the part of the note that is heard. So the recorded note is
   given the gain at which its envelope carries the energy of the stand-in's envelope: envMs() is the mean square of an envelope
   written as [seconds, from, to, exponential?] pieces, and the factor is the root of the two envelopes' ratio (never over 1, never
   under 0.6: a note cannot get louder by speaking sooner, and nothing is thinned to a third). */
const envMs = (segs) => { let s = 0; for (const [len, v0, v1, ex] of segs) { if (!(len > 0)) continue; s += len * (v0 === v1 ? v0 * v0 : ex ? (v1 * v1 - v0 * v0) / (2 * Math.log(v1 / v0)) : (v0 * v0 + v0 * v1 + v1 * v1) / 3); } return s; };
/* what playSample() is given for one note: its shelf, and `mk`, the factor that gives its level back */
const toneOf = (inst, hz, v) => { const t = TONE[inst]; if (!t) return { shelf: null, mk: 1 }; const db = toneDb(v, t[1]); return { shelf: [hz * t[0], db], mk: Math.pow(10, (-db * t[2]) / 20) }; };
/* a number in 0..1 from two integers, the same every time: what humanises the band without a random number */
const hsh = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const bassSampleFor = (kit) => (kit && (kit.bass === "walk" || kit.bass === "pedal" || kit.bass === "bossa") ? "acoustic_bass" : "electric_bass_finger");
/* which sampled instrument plays the style's `epiano` lead and its soft bed, and which plays its comping (bossa comps on a nylon guitar) */
const keysInstOf = (kit) => (kit && (kit.lead === "epiano" || kit.pad === "comping") ? "electric_piano_1" : null);
const compInstOf = (kit) => (kit && kit.pad === "comping" ? (kit.drums === "bossa" ? "acoustic_guitar_nylon" : "electric_piano_1") : null);
/* the string sets (2026-12-12). STR: the sustained section every string voice plays (band-samples.ts STRING_SET: the one place to
   swap the layered ensemble for the by-register reading); TREM: the tremolo the players bowed; PIZZ: pizzicato, two takes played in
   turn. HARP / HORN / OBOE / BRASS: the other recorded voices, with the highest note each can play (HARP_TOP, HORN_TOP: the arranger
   keeps their notes under it, so no note of a harp roll or a horn chord is left to an oscillator). */
/* SWELL_REC (2026-12-12, measured with scripts/verify-band-sampled.mjs `voices`): the recorded string voice of a song whose character
   swells (o.swell), against the voice it replaced. Its median single pad note (0.6 s, too short to swell) read +0.2 dB over its
   stand-in, and a voice on the tune's own pitches is never over the level the 12 dB rule was measured with; 0.94 (-0.5 dB) reads
   -0.3, the swelled chords -3.2 and -1.6 (window 0 to -4). The cello answer (recK 1.1, below) read 4.1 dB under its stand-in,
   outside the 4 dB the table allows: +0.8 dB reads -3.3. */
const SWELL_REC = 0.94;
const STR = STRING_SET, TREM = "strings_trem", PIZZ = ["strings_pizz", "strings_pizz_rr"];
const HARP = "harp_real", HORN = "horn_sus", OBOE = "oboe_vib", FLUTE = "flute_vib", BRASS = "brass_stab", HARP_TOP = 90, HORN_TOP = 61;
/* What one song downloads (the player's grand comes on top: scripts/verify-band-sampled.mjs holds the sum under 4 MB for every style
   and mood). The string section is FIRST: its requests are issued first, so the string part waits as short a time as it can. */
export function bandSampleNames(style, mood = null) {
  const kit = styleOf(style); if (!kit) return [];
  const d = mood && mood.dev ? mood.dev : null;
  const out = [STR, bassSampleFor(kit), BRASS], ex = kit.extra || [];
  if (d && d.trem) out.push(TREM);
  if (kit.pizz || (d && d.answer === "pizz")) out.push(PIZZ[0], PIZZ[1]);
  if (ex.includes("flute") || (d && d.answer === "flute")) out.push(FLUTE);
  if (ex.includes("oboe")) out.push(OBOE);
  if (ex.includes("horn") || (d && d.answer === "horn")) out.push(HORN);
  if (d && d.answer === "glock") out.push("glockenspiel");
  if (d && d.build === "timp") out.push("timpani", "timpani_rr");
  if (d && d.piano) out.push("acoustic_grand_piano");
  if (kit.drums !== "none") out.push(DK);
  if (keysInstOf(kit) === "electric_piano_1" || compInstOf(kit) === "electric_piano_1") out.push("electric_piano_1");
  if (kit.lead === "pluck" || ex.includes("strum") || compInstOf(kit) === "acoustic_guitar_nylon") out.push("acoustic_guitar_nylon");
  if (ex.includes("harp")) out.push(HARP);
  return out;
}
/** Fetch and decode the instruments a style uses (call when the song is opened and when the backing track is chosen, never in the middle of a song). Resolves true when all are ready; false is fine: a voice whose set is missing plays its synthesised voice, a STRING voice rests until its set is there. */
/* (2026-12-10 review: the instruments of the song before this one are let go first, so a session keeps one song's decoded set, not all of them) */
/* (2026-12-12 review · the string section FIRST, for real. Asking for it first was not enough: every instrument's files went out in
   one burst behind it, and on a connection that shares one line between all of them (HTTP/2) the string files, the largest of the
   song, came in with the last ones, while every string part rested. Now the other instruments are asked for at once (so a run that
   starts in the meantime still lets them land) but requested only when the string section is in, or after STR_HEAD_MS if it is
   slow to come: a stalled string file must not hold the drums and the bass back for the loader's two minutes. Measured in
   scripts/verify-band-sampled.mjs `strings` on a simulated shared line.) */
const STR_HEAD_MS = 6000;
export function preloadBandSamples(ctx, style, mood = null) {
  const n = bandSampleNames(style, mood);
  if (!n.length) return Promise.resolve(true);
  try { trimBandSamples(n); } catch (_e) { /* nothing to trim */ }
  const head = loadBandSamples(ctx, n.filter((x) => x === STR)), gate = Promise.race([head, new Promise((ok) => { const t: any = setTimeout(ok, STR_HEAD_MS); if (t && t.unref) t.unref(); })]);
  return Promise.all([head, loadBandSamples(ctx, n.filter((x) => x !== STR), gate)]).then((r) => r[0] && r[1]);
}
const inReach = (name, m) => { const r = sampleRange(name); return !!r && m >= r[0] && m <= r[1]; };
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
// a chord's notes as MIDI numbers, stacked upward from the root at `oct`:
// root, third, fifth, root an octave up (C3 = 48)
function stack(c, oct) {
  const r = 12 * (oct + 1) + c.root;
  const up = (pc) => r + ((pc - c.root + 12) % 12);
  return [r, up(c.pcs[1]), up(c.pcs[2]), r + 12];
}

/* opts: bars (songChordBars, split), beatsPerBar, pickup, spb (seconds per
   beat at 1×), lead (song time of the first note), endBeat (last beat to
   play, from the first note), hand, bpm (the song's tempo — only the
   density, never the pitch), style (a key of BAND_STYLES). */
export function createBand(opts) {
  const { bars, beatsPerBar: bpb, pickup, spb, lead, endBeat, hand } = opts;
  const kit = styleOf(opts.style), bassInst = bassSampleFor(kit);
  const TRIM = Math.pow(10, ((kit && STYLE_TRIM_DB[opts.style]) || 0) / 20);      // (the style's trim of the master: STYLE_TRIM_DB)
  /* ── the lab's door to the voices (scripts/verify-band-sampled.mjs; the game never passes `opts.lab`) ──
     `lab.rec`: every voice that makes a sound notes its call there, with its arguments: what the band really books for a song.
     `lab.voices`: the voice players themselves, so one such call can be played again alone through the band's own chain, once with
     the recording loaded and once without it. That is how a recorded voice is measured against the synthesised voice it replaces
     (level over the heard part of the note, the time it takes to speak, brightness, release). Nothing here changes what is played. */
  const LAB = opts.lab || null;
  const labRec = LAB && LAB.rec ? (fn, args) => { LAB.rec.push([fn, args]); } : null;
  /* `lab.tag`: every voice that can start an oscillator says its name there first ("str:pad", "str:line", ... for a string voice;
     "section", "bass", "pluck", "drum", ... for the others). A lab that counts the OscillatorNodes a context starts knows by it
     which voice each belongs to (scripts/verify-band-sampled.mjs `strings`: a string voice must start none). */
  const tag = LAB && typeof LAB.tag === "function" ? LAB.tag : null;
  /* 2026-12-10 · the mood (play-along-mood.ts). M: the profile; MD: its device set. Only a STYLED song has one here (use-play-along.ts gives
     a song with no genre the style its mood names), so "a style the table does not know plays the old band" holds whatever is passed. */
  const M = kit && opts.mood && opts.mood.dev ? opts.mood : null, MD = M ? M.dev : null;
  const keyPcs = M ? new Set((M.scale || []).map((x) => ((x % 12) + 12) % 12)) : null;
  const LATE = MD ? Math.max(0, MD.late || 0) / 1000 : 0;
  /* ── 2026-12-12 · the recorded string parts WAIT FOR THEIR SET AND ENTER ON A BAR LINE ──
     `came[set]`: has that set entered? Asked on the first beat the band plays in full (true: it was there; false: the part is
     waiting), and from then on a waiting set comes in only on a bar line (play()). isIn(): may a part play from that set now.
     strSet(): the sustained set a voice plays: the players' own tremolo for a tremolo voice once that set is in, the sustained
     section otherwise (a real section holding the chord, never a volume LFO). STANDIN (`opts.standIn`, the labs only): the parts
     are booked whatever is loaded, and a voice whose recording is missing plays the synthesised voice it replaced. */
  const STANDIN = !!opts.standIn;
  const came: any = {};
  const isIn = (set) => !!kit && (STANDIN || (came[set] === true && sampleReady(set)));
  const strCan = () => isIn(STR);
  const strSet = (trem = false) => (trem && isIn(TREM) ? TREM : STR);
  /* the options of a string voice: its set and its name (the name is what makes section() and pluck() treat it as one) */
  const SO = (name, trem = false) => (kit ? { sample: strSet(trem), str: name } : {});
  /* the two pizzicato takes in turn, by the note's own place in the song (`n`: an index the caller computes from the beat and the
     note), never by a count of what has sounded: a count started late (the set came in at bar 9) gave every later note the other take */
  const pizzTake = (n) => { const t = PIZZ[((n % 2) + 2) % 2]; return t === PIZZ[1] && !isIn(PIZZ[1]) ? PIZZ[0] : t; };
  /* The mix-and-master stage (P05 · P14 · P18). All on; `opts.mix` switches one off, which is how the offline lab
     measures each of them against the band without it (scripts/analyze-band-sound.mjs --ab). The game never passes it. */
  const MX: any = { duck: true, kick: true, exciter: true, bassEnh: true, excDrive: EXC_DRIVE, excBlend: EXC_BLEND, h2: BASS_H2, h3: BASS_H3, fund: BASS_FUND, past: true, excHz: EXC_HZ, excStages: EXC_STAGES, ...(opts.mix || {}) };
  /* M4 — the tempo decides how busy the band is, never what it plays. A slow
     ballad at 52 bpm and a shuffle at 180 bpm were given the same sixteenth-note
     hats. Derived from the song's own bpm, so the same song always books the
     same thing. */
  const bpm = opts.bpm || 0;
  const slow = bpm > 0 && bpm < 70, fast = bpm >= 140;
  /* ── M7 · the player's own notes, so the band can leave them room ──
     The caller passes `mel` (the same melody the player is about to play, as
     {beat, dur, midi}). Where a melody note is sounding, the voices that live
     in the melody's octave drop away or move down: the accompaniment's job is
     to sit under the player, not to play the tune over them. Without `mel` —
     a drill, a caller that does not have it — melBusy() is false everywhere
     and the band is exactly what it was. */
  const melList = (opts.mel || []).slice().sort((a, b) => a.beat - b.beat);
  let melAt = 0;
  function melBusy(beat) {
    while (melAt > 0 && melList[melAt - 1] && melList[melAt - 1].beat > beat) melAt--;
    while (melAt < melList.length && melList[melAt].beat + melList[melAt].dur <= beat) melAt++;
    const n = melList[melAt];
    return !!(n && n.beat <= beat && beat < n.beat + n.dur);
  }
  /* ── 2026-12-11 · the band LISTENS before it books ("the harmony never fights the tune"). The three intervals that grind are the
     minor second, the major seventh and the minor ninth: a band note whose pitch class is a semitone from a note of the tune. Such a
     note may PASS the tune, as a passing note does, but may not sound WITH it: not for longer than an eighth note when it is a tone
     of the bar's chord (TOL), and not at all when the band adds it on its own account (the pedal, the lament step, the doubled
     fifth, an answer: a tolerance of 0). Before this the pedal and the lament never looked at the tune (measured over the 1,377
     shipped songs, BAND=release-main ALL=1 node scripts/verify-band-notes.mjs: 194 of 977 pedal notes and 111 of 836 lament steps
     sat a semitone from a note the player was holding for 0.12 s or more), and neither did any chord tone (10,207 of 314,867,
     3.2 %, for longer than an eighth).
       room()   the part of a note's span the tune leaves free: all of it nearly every time; otherwise the note waits until the tune
                has moved on, or leaves before the tune arrives; null when there is too little room to be worth a note
       hear()   the same for a chord: its notes grouped by the span each may sound for, so the chord thins for a moment where the
                tune holds a suspension, which is what an accompanist's hands do
     A styled song with a known tune only: the default band, and a caller that passes no melody, book what they always did.
     `opts.deaf` names voices that do NOT listen (a test switch for scripts/verify-band-notes.mjs, which proves with it that its
     check fails when a clash is put back; the game never passes it). ── */
  const TOL = 0.5, DEAF = opts.deaf ? new Set([].concat(opts.deaf)) : null;
  /* what a voice adds to the seconds it is handed; the arranger listens, books and logs with it, so that a note's span in the log is
     the span it sounds for (scripts/verify-band-notes.mjs compares the two). A plucked or struck note rings on: pluck(), and keys()
     when it plays a recording, blacklist RING seconds more for the microphone; a synthesised held voice adds nothing. keysMay: the most keys() can add with this instrument; keysDo: what it adds for these
     notes (a chord outside the recording's range is synthesised). */
  const RING = 0.3, EXACT = { ring: 0, roll: 0 };
  const keysMay = (inst) => (kit && inst && sampleReady(inst) ? { ring: RING, roll: 0 } : EXACT);
  const keysDo = (inst, ms) => (kit && inst && sampleReady(inst) && ms.every((m) => inReach(inst, m)) ? { ring: RING, roll: 0 } : EXACT);
  const TUNE = !!kit && melList.length > 0 && !(DEAF && DEAF.has("all"));
  const MELMAX = melList.reduce((a, n) => Math.max(a, n.dur || 0), 0);
  function tuneFrom(beat) {            // the first note of the tune that can still be sounding at `beat`
    let lo = 0, hi = melList.length; const x = beat - MELMAX - 1e-6;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (melList[mid].beat < x) lo = mid + 1; else hi = mid; }
    return lo;
  }
  function room(m, at, len, tol = TOL, min = 0.5, head = false, who = "") {
    if (!TUNE || (DEAF && DEAF.has(who)) || !(len > tol)) return [0, len];
    const end = at + len;
    let best = null, t = at, any = false;
    for (let i = tuneFrom(at); i < melList.length; i++) {
      const n = melList[i];
      if (n.beat >= end - 1e-6) break;
      const d = (((n.midi - m) % 12) + 12) % 12;
      if (d !== 1 && d !== 11) continue;
      const a = Math.max(at, n.beat), b = Math.min(end, n.beat + n.dur);
      if (!(b - a > tol + 1e-6)) continue;                                        // together for no longer than a passing note
      any = true;
      if (head) return a - at >= min - 1e-6 ? [0, a - at] : null;                 // `head`: only a part that starts on the note's own beat will do
      if (a - t >= min - 1e-6 && (!best || a - t > best[1] + 1e-6)) best = [t - at, a - t];
      t = Math.max(t, b);
    }
    if (!any) return [0, len];
    if (end - t >= min - 1e-6 && (!best || end - t > best[1] + 1e-6)) best = [t - at, end - t];
    return best;
  }
  function hear(ms, at, len, tol = TOL, min = 0.75, who = "", head = false) {
    if (!TUNE || !(len > tol)) return [[ms, 0, len]];
    const groups = [];
    for (const m of ms) {
      const r = room(m, at, len, tol, Math.min(min, len), head, who);
      if (!r) continue;
      const g = groups.find((x) => Math.abs(x[1] - r[0]) < 1e-6 && Math.abs(x[2] - r[1]) < 1e-6);
      if (g) g[0].push(m); else groups.push([[m], r[0], r[1]]);
    }
    return groups;
  }
  /* is `m` free of the tune for the whole of [at, at + len)? */
  const clean = (m, at, len, tol = TOL, who = "") => { const r = room(m, at, len, tol, len, true, who); return !!r && r[1] >= len - 1e-6; };
  /* ── 2026-12-04 · swing. A style may ask for it, but the TUNE decides: when the player's own notes fall on even off-beat eighths the
     band must not swing against them (ragtime is filed under jazz and is played straight), when they are written as triplets the band
     takes the triplet, and only a tune with no off-beat notes at all gets the style's own figure. Fast pieces straighten out, as
     players do. A function of the song alone. */
  const SW = (() => {
    if (!kit || !kit.swing || !(bpb === 4 || bpb === 2 || bpb === 3)) return 0.5;
    let even = 0, trip = 0;
    for (const n of melList) { const x = n.beat - pickup, fr = x - Math.floor(x + 1e-6); if (Math.abs(fr - 0.5) < 0.04) even++; else if (Math.abs(fr - 2 / 3) < 0.04) trip++; }
    if (even > trip) return 0.5;
    const w = trip > 0 ? 2 / 3 : kit.swing;
    return bpm >= 170 ? Math.min(w, 0.58) : w;
  })();
  const lastBar = Math.max(0, Math.floor((endBeat - pickup) / bpb + 1e-6));
  /* ── M7 · the shape of the song. A band that plays every bar at the same
     volume is the reason a backing track sounds like a metronome with notes.
     A four-bar phrase: it sits back, rises, lifts on the fourth bar and
     breathes after it; the first two bars of the song start behind the
     player, and the last one leans in. Everything the band plays is scaled by
     it, so the arc is in the drum hit and in the pad alike.
     ── M10 · the phrase has to be the SONG's metre, not 4/4's. Measured on the
     real band, 3/4 came out at 1.5 dB of movement across the whole piece —
     indistinguishable from flat — because a three-beat bar cannot hold a
     four-beat phrase without the peak and the trough landing on the same
     strength. Each metre gets a curve shaped for it: a waltz leans on ONE and
     lifts on TWO, a march pushes every downbeat. */
  const LIFT = bpb === 3 ? [0.34, 1, 0.45]
    : bpb === 2 ? [0.55, 1]
    : bpb === 6 ? [0.45, 0.95, 0.5, 1, 0.6, 0.55]
    : [0.7, 0.86, 0.78, 1];
  function arcAt(bar, p, onBeat, pb = bar) {
    const lift = LIFT[((pb % LIFT.length) + LIFT.length) % LIFT.length];
    const intro = bar < 2 ? 0.72 : 1;
    const coda = bar >= lastBar - 1 ? 1.12 : 1;
    const beat = p === 0 ? 1.18 : (onBeat ? 0.92 : 0.76);
    const form = Math.floor(pb / 8) % 2 === 1 ? 1 : 0.95;      // P10 · the chorus (bars 8–15, 24–31 …) is a little fuller than the verse
    return lift * intro * coda * beat * form;
  }
  /* ── 2026-12-10 · the phrase breathes (levers: loudness, expectation). Over a phrase (PH bars, below) the band grows by `dyn` dB, a crescendo
     that is steepest at its end; its last bar is the build (a loud build climbs half of `release` more through the bar, a "hush" sinks
     4 dB instead: the breath before the next phrase); and the downbeat the build lands on is the loudest moment there is, `release` dB
     over the top of the phrase before it, coming back to the quiet start of the new phrase over two bars. In dB, as a gain; 1 when
     the song has no mood. The curve sits mostly UNDER 0 dB (its mean is about a third of `dyn` down), so the peaks do not spend the
     margin the player's own note needs: the whole band is measured against that note (scripts/verify-band-mood.mjs, the mask rows).
     WHERE it is applied matters, and the first version got it wrong: as a velocity on each note it moved the output by about 1 dB
     where 5 were asked for (measured), because a note already sounding does not hear it and the band's compressor levels what is
     left. So it is a gain of its own AFTER the compressor (node(): mdG), automated on the audio clock a half-beat at a time: held
     pads, the bass and the drums all follow it, and a "hush" really empties the bar. */
  /* the phrase is eight bars in a long piece and four in a short one: most of the shipped songs are eight to sixteen bars long, and an
     eight-bar phrase would give them one build or none */
  const PH = lastBar + 1 >= 20 ? 8 : 4;
  /* ── 2026-12-11 · the band's phrases are the TUNE's ("a fill where a phrase ends"). The fill, the build and the downbeat they lead to
     were counted in fours from the first bar, whatever the tune did: measured over the shipped songs, 1,151 of the 3,333 bars in
     which the tune comes to rest (its last note of the bar held, or a rest, for two beats or more) were bars the band ends a
     phrase in (34.5 %; 1,494 now); a fill is meant for exactly those bars, where the tune leaves room. PO moves the band's whole phrase
     grid (fills, builds and releases, the crash on a new phrase, verse and chorus, the break, the two-bar patterns) by the number of
     bars that puts most of the tune's resting bars on the last bar of a band phrase. It moves only on evidence: the best position
     must hold at least two more resting bars than the one it has. 0 for a song whose tune the band does not know, and for the
     default band, which counts as it always did. `pbOf(bar)` is the bar's number on that grid. ── */
  const PO = (() => {
    if (!kit || !melList.length) return 0;
    const cnt = new Array(PH).fill(0);
    let i = 0;
    for (let bar = 0; bar < lastBar; bar++) {                                    // (not the last bar: every tune rests there)
      const b0 = pickup + bar * bpb, b1 = b0 + bpb;
      let lastOn = -1;
      while (i < melList.length && melList[i].beat < b1 - 1e-6) { if (melList[i].beat >= b0 - 1e-6) lastOn = melList[i].beat; i++; }
      if (lastOn >= 0 && b1 - lastOn >= Math.min(2, bpb - 1) - 1e-6) cnt[bar % PH]++;
    }
    let best = PH - 1;
    for (let r = 0; r < PH; r++) if (cnt[r] > cnt[best]) best = r;
    return cnt[best] >= cnt[PH - 1] + 2 ? (best + 1) % PH : 0;
  })();
  const pbOf = (bar) => bar - PO;
  /* the song's own number: its chords, its tune, its metre and its tempo. What humanises the band is a function of it and of the
     half-beat (hsh), so two songs are not played with the same sequence of accents and one song always books the same thing. */
  const SEED = (() => {
    let h = 2166136261;
    const mix = (x) => { h ^= x & 0xffff; h = Math.imul(h, 16777619); };
    for (const b of bars) { mix(b.root | 0); mix(Math.round(b.at * 4)); }
    for (const n of melList) { mix(n.midi | 0); mix(Math.round(n.beat * 4)); }
    mix(Math.round(bpm)); mix(bpb);
    return (h >>> 0) % 4096;
  })();
  function moodDb(bar, pos) {
    if (!MD || bar < 0) return 0;
    const pb = pbOf(bar), q = ((pb % PH) + PH) % PH, t = q + pos / bpb, x = t / PH;
    let db = MD.dyn * (Math.pow(x, 1.4) - 0.65);
    if ((pb >= PH || (pb >= 0 && PO >= 2)) && t < 2 && bar < lastBar) db += (MD.dyn + MD.release) * Math.pow(1 - t / 2, 1.5);
    if (q === PH - 1 && bar > 0 && bar < lastBar - 1) db += MD.build === "hush" ? -6.5 * Math.max(0, Math.min(1, (pos / bpb - 0.25) * 2)) : (MD.build === "swell" ? 0.5 : MD.release * 0.5) * (pos / bpb);
    /* (2026-12-12 · the hush sinks 6.5 dB, not 6. The gate that holds it (scripts/verify-band-mood.mjs: the hushed half-bar 2 dB or
       more under the same half of the bar before, which the phrase's own crescendo takes 3 dB back from) read 2.05 dB, and 1.86 dB
       with the exciter off: the exciter's level, which does not follow the band, was a part of that number. With the sustained
       strings sent past the exciter it read 1.92.) */
    if (lastBar >= 2 * PH && bar >= lastBar - PH) db += 0.6;          // the last section: a little more of everything
    return db;
  }
  const moodDyn = (bar, pos) => (MD ? Math.pow(10, moodDb(bar, pos) / 20) : 1);
  /* ── ขั้น 0 · the test hook. `solo` names which layers the band is allowed to
     play, so scripts/measure-band-parts.mjs can render one voice at a time and
     measure what each one contributes instead of guessing from the mix. A
     caller that passes nothing plays everything, exactly as before. */
  const SOLO = opts.solo ? new Set([].concat(opts.solo)) : null;
  const on = (k) => !SOLO || SOLO.has(k);
  /* M1 — the drums follow the song's metre. 375 of the 875 classical pieces are
     3/4 and 123 are 2/4, and a waltz played with a rock backbeat is the loudest
     wrong thing this band was doing. */
  const waltz = bpb === 3, march = bpb === 2;
  let level = opts.level == null ? 2 : opts.level;
  let chain = null, nextHalf = null;        // the run's audio chain; next half-beat to book
  let wasFever = false, lastTempo = 0;
  const log = [];                           // what was booked on the beat grid (the test hook reads it)
  const state = { combo: 0, fever: false, mega: false, pitched: true, soft: false, micOpen: false, recent: null };
  // Ease into microphone monitoring without a discontinuity on the audio bus.
  const bandGain = () => BAND_LEVELS[level] * MASTER * TRIM * (state.soft && state.micOpen ? .74 : 1);
  function rampBand() {
    if (!chain) return;
    const gain = chain.master.gain, t = chain.ac.currentTime;
    if (typeof gain.setTargetAtTime === "function") {
      gain.cancelScheduledValues(t);
      gain.setTargetAtTime(bandGain(), t, level ? .025 : .006);
    } else gain.value = bandGain();
  }   // recent: how the last ten judgements went, 0..1 (null = the caller does not say)
  /* the last pump: where the song clock was, when (audio time), and how to turn a song time into an audio time. A stinger asks it
     for the next eighth note of the grid; a miss asks it how long a beat is. `dipUntil`: while a miss has the pitched voices
     dulled, the audio time at which they are open again. */
  let grid = null, dipUntil = 0;

  /* ── the arrangement (plan 25 §D · P02 layers enter on the bar line, P03 a produced intro, P07 a real Fever drop, P08 a band that
     thins out instead of collapsing, P10 a form, P13 a bigger finale, P17 each genre's own fills, and voicings that lead each other).
     Everything here is a function of the bar number and of what the player has done, never of a random number: the same song played
     the same way books the same thing. ── */
  let lvl = -1;                        // the layer level playing now: 0 drums, 1 + bass and chords, 2 + strings (taken from the player on the first beat)
  let pendBar = -1;                    // P02 · the bar line a promotion is waiting for
  let feverOn = false, feverDrop = -1, feverRiser = false;   // P07 · the audio side of Fever starts on a downbeat
  let megaOn = false, megaDrop = -1;
  let introDone = false;               // P03 · the count-in riser is booked once
  const vl: any = { pad: null, x: null, m: null, w0: null, w1: null, q: null, k: null, p: null, lam: null, sus: null, dir: {}, n: {} };   // voice-leading memory: the last notes of each moving voice
  const songPcs = new Set();           // every pitch class any chord of this song uses (the scale the band may pass through)
  for (const b of bars) for (let i = 0; i < Math.min(3, (b.pcs || []).length); i++) songPcs.add(((b.pcs[i] % 12) + 12) % 12);
  const pcOf3 = (c) => [0, 1, 2].map((i) => (((c.pcs[i] == null ? c.root : c.pcs[i]) % 12) + 12) % 12);
  /* ── 2026-12-11 · the ending lands with the tune's last note. It used to be struck on the first beat of the last CHORD: measured over
     the 1,377 shipped songs that was the half-beat of the tune's last note in 541 of them; in the others the cymbal, the bass and
     the last chord came while the tune still had notes to play, or after its last note had begun, and the drums and the bass then
     went on under it. FIN is the beat the ending is struck on: the onset of the tune's last note when that lies in the last chord, or
     (the harmony not moving under it) in the chord before; FINH is the half-beat that books it. After it nothing is booked: the last
     chord rings. A song whose tune the band does not know, and the default band, end on the last chord as they always did (null). ── */
  const FIN = (() => {
    const lc = bars[bars.length - 1], ln = melList[melList.length - 1];
    if (!kit || !lc || !ln || bars.length < 2 || !(ln.beat <= endBeat + 1e-6)) return null;
    if (ln.beat >= lc.at - 1e-6) return ln.beat;
    const pv = bars[bars.length - 2];
    return ln.beat >= pv.at - 1e-6 && pcOf3(pv).join() === pcOf3(lc).join() ? ln.beat : null;
  })();
  const FINH = FIN == null ? null : Math.floor(FIN * 2 + 1e-6) / 2;
  /* a triad voiced to move as little as possible from the last one (inversions instead of root position every time), inside [lo, hi] */
  const melDuring = (c) => melList.filter((n) => n.beat < c.at + c.len - 1e-6 && n.beat + n.dur > c.at + 1e-6).map((n) => n.midi);
  /* `avoid`: the notes the player will play over this chord (melDuring). A voicing with a note within a semitone of one of them costs
     9 more than the same shape one inversion away, so the pad leaves the tune's own pitches free whenever the chord has a way to. */
  function voice(c, key, lo, hi, avoid = null) {
    const pcs = pcOf3(c);
    const at = pcs.map((pc) => { const o = []; for (let m = lo; m <= hi; m++) if (m % 12 === pc) o.push(m); return o; });
    const prev = vl[key], mid = (lo + hi) / 2;
    let best = null, bc = 1e9;
    if (!at.some((o) => !o.length)) for (const a of at[0]) for (const b of at[1]) for (const d of at[2]) {
      const v = [a, b, d].sort((x, y) => x - y);
      if (v[2] - v[0] > 12) continue;
      const pen = avoid && avoid.length ? 9 * v.filter((n) => avoid.some((a) => Math.abs(n - a) <= 1)).length : 0;
      const cost = pen + (prev ? Math.abs(v[0] - prev[0]) + Math.abs(v[1] - prev[1]) + Math.abs(v[2] - prev[2]) : Math.abs((v[0] + v[1] + v[2]) / 3 - mid));
      if (cost < bc - 1e-9) { bc = cost; best = v; }
    }
    if (!best) best = stack(c, 3).slice(0, 3);
    vl[key] = best;
    return best;
  }
  /* a moving line that steps from chord tone to the next chord tone in one direction and turns at the edge of its range (or after
     four steps): the counter-melody follows the harmony instead of hopping to a new register every beat */
  function nearTone(c, key, lo, hi) {
    const pcs = new Set(pcOf3(c));
    const cand = []; for (let m = lo; m <= hi; m++) if (pcs.has(m % 12)) cand.push(m);
    if (!cand.length) return null;
    const prev = vl[key];
    let d = vl.dir[key] || 1, n = (vl.n[key] || 0) + 1, pick;
    if (prev == null) pick = cand[Math.floor(cand.length / 3)];
    else {
      const side = (dd) => (dd > 0 ? cand.filter((m) => m > prev) : cand.filter((m) => m < prev));
      let s = side(d);
      if (!s.length || n > 4) { d = -d; n = 1; s = side(d); }
      pick = s.length ? (d > 0 ? s[0] : s[s.length - 1]) : prev;
    }
    vl[key] = pick; vl.dir[key] = d; vl.n[key] = n;
    return pick;
  }
  /* a booked note in the log: [midi, role, the beat it starts on, the beats it is booked for, the voice that plays it]. The span is what
     scripts/verify-band-notes.mjs measures every note against the tune with (`at`: beats after the entry's own beat); the voice is the
     letter the part has in `parts` (b bass, n drone, q bed, g low piano, c pad, k comping, l lead, x brass, y the run, p pizzicato,
     m string line, w wind, e horn, h harp / strum / vibes, r answer, a arpeggio, t timpani, ! the ending, v the practice vamp). */
  const lowPush = (m, st, len, role) => { if (m <= 58 && len > 0) { if (lows.length > 128) lows.splice(0, 64); lows.push([m, st, st + len, role]); } };
  const note = (entry, ms, role, at = 0, len = 0, vc = "") => {
    for (const m of [].concat(ms)) {
      const st = entry.beat + (entry.off || 0) + at;
      entry.notes.push([m, role, st, len, vc]);
      lowPush(m, st, len, role);
    }
  };
  /* ── 2026-12-12 review · the arrangement does not depend on when a file finished downloading. A string part whose recording is not in
     yet (or never comes) RESTS, but what it would have played is still WRITTEN: its voice leading moves on (voice(), nearTone(), the
     suspension, the answer's spacing), and its notes go into the band's memory of its own low notes as if they sounded. So the bass,
     the horn, the lament and every answer choose exactly what they choose when the strings are there, and the string part, once it
     enters, plays the very notes it plays in a song whose strings were there from the first bar. plan() is that note: not booked,
     not in the log (the log is what sounds). Measured before this (the reviewer's probe, 345 songs): the non-string voices differed
     in 59 songs between strings present at Start and strings arriving 8 s in, in 79 against strings that never come. ── */
  const plan = (entry, ms, role, at = 0, len = 0) => { for (const m of [].concat(ms)) lowPush(m, entry.beat + (entry.off || 0) + at, len, role); };
  /* ── 2026-12-11 · the band does not fight ITSELF low down. Two notes a semitone apart in the bass and tenor register are mud, whatever the harmony says,
     and the band has voices that add such notes on their own account: the bass's approach note and its walking steps, the lament
     step, the pedal, a cello answering. `lows` remembers the band's own notes in that register with their spans (note() fills it), and
     lowFree() says whether a new one would sound next to one of them for longer than `tol` beats. Measured over the 1,377 songs
     before this: 556 such pairs under D3 (0.12 s or more), 154 of them the lament step against the bass's own approach note. `only`: look
     at notes of that role alone (a chord tone of the bass gives way to the pedal, and to nothing else). A styled song only: the
     default band books what it always did. ── */
  const lows = [];
  const lowFree = (m, at, len, tol, only = "") => !kit || (DEAF && DEAF.has("low")) || !lows.some((x) => Math.abs(x[0] - m) === 1 && (!only || x[3] === only) && Math.min(x[2], at + len) - Math.max(x[1], at) > tol);
  let lastAns = -99;                  // 2026-12-10 · the beat the last answering figure started on
  const resetArr = () => { lows.length = 0; vl.sus = null; lastAns = -99; shotN = 0; lvl = -1; pendBar = -1; feverOn = false; feverDrop = -1; feverRiser = false; megaOn = false; megaDrop = -1; vl.pad = vl.x = vl.m = vl.w0 = vl.w1 = vl.q = vl.k = vl.p = vl.lam = null; vl.dir = {}; vl.n = {}; };
  /* the chord's seventh (2026-12-04): the pitch nearest `near` inside [lo, hi] that is the bar's fourth pitch class and not within a semitone
     of a note the player plays over it; null when the chord has none or there is no room */
  function seventhNear(c, near, lo, hi, avoid = null) {
    if (!c || c.pcs == null || c.pcs[3] == null) return null;
    const pc = ((c.pcs[3] % 12) + 12) % 12;
    let best = null, bd = 99;
    for (let m = lo; m <= hi; m++) if (m % 12 === pc && !(avoid && avoid.some((a) => Math.abs(a - m) <= 1)) && Math.abs(m - near) < bd) { bd = Math.abs(m - near); best = m; }
    return best;
  }
  /* a shell voicing for the comping and the electric piano: the voice-led triad, with the root swapped for the seventh when the chord has one */
  function shell(c, key, lo, hi, avoid = null) {
    const v = voice(c, key, lo, hi, avoid).slice();
    const r = ((c.root % 12) + 12) % 12, i = v.findIndex((m) => m % 12 === r);
    const s7 = seventhNear(c, i >= 0 ? v[i] : v[0], lo, hi + 2, avoid);
    if (s7 != null && i >= 0 && !v.includes(s7)) { v[i] = s7; v.sort((x, y) => x - y); vl[key] = v.slice(); }
    return v;
  }

  /* ── 2026-12-10 · the pad's added tone (levers: consonance, expectation). For the chord `c` voiced as `pn`, with the notes the player
     plays over it in `avoid`:
       add9 / six   one more note of the KEY's scale, a ninth or a sixth over the root of a major chord (add9 over a minor one: its
                    minor seventh), placed inside the voicing (never above it: the pad stays under the tune). The warm, open
                    colour of an added-ninth, a sixth or a minor-seventh chord.
       open         the fifth doubled: strength without sweetness.
       sus          on the answering bars, the third waits: the fourth sounds in its place for the first half of the chord and falls to
                    the third in the second. A suspension is the smallest expectation-and-resolution there is.
     Never on a chord that already has a seventh, never on a diminished one, and never a pitch class a semitone from a note the
     player plays over the chord. Returns { color, open, sus: [index in pn, the fourth] }, each null when it does not fit. */
  function moodColor(c, pn, avoid) {
    const out: any = { color: null, open: null, sus: null };
    if (!MD || !keyPcs || c.pcs[3] != null) return out;
    const pcs = pcOf3(c), r = pcs[0], third = (pcs[1] - r + 12) % 12;
    if ((pcs[2] - r + 12) % 12 !== 7 || (third !== 3 && third !== 4)) return out;
    const free = (m) => !avoid.some((a) => { const d = (((a - m) % 12) + 12) % 12; return d === 1 || d === 11; });
    const top = pn[pn.length - 1];
    const place = (iv) => {
      const want = (r + iv) % 12;
      if (!keyPcs.has(want)) return null;
      for (let m = top + 2; m > pn[0]; m--) if (m % 12 === want && !pn.includes(m)) return free(m) ? m : null;
      return null;
    };
    /* (2026-12-11 · the ninth over a major third only: in a minor chord it is a semitone under the third, which the pad, the horn and
       the low piano all hold: 628 such pairs in the shipped songs. A minor chord gets its own warm note, the minor seventh, a whole
       tone under the root: the ii7, iii7 and vi7 of a major key.) */
    if (MD.color === "add9") out.color = third === 4 ? place(2) : place(10);
    else if (MD.color === "six") out.color = third === 4 ? place(9) : null;
    else if (MD.color === "open") {
      /* 2026-12-11 · the doubled fifth goes where the tune is not. It used to be put above the pad without a look at the tune: over the
         triumphant and dramatic songs every one of the 239 sat above the voicing, 83 of them on a pitch the tune was playing at
         that moment and 18 a semitone from one. Now it is the fifth just above the voicing only when that is UNDER the lowest note the player plays over the chord, else
         the fifth under the voicing (the cellos doubling from below); and, like the added ninth, never a pitch class a semitone from a
         note of the tune over the chord. No room: no doubling. `opts.deaf` "open" is the test switch that puts the old note back. */
      if (DEAF && DEAF.has("open")) { for (let m = top + 7; m > top; m--) if (m % 12 === pcs[2]) { out.open = m; break; } return out; }
      const tuneLow = avoid.length ? Math.min(...avoid) : 999, cand = [];
      for (let m = top + 1; m <= top + 7; m++) if (m % 12 === pcs[2]) { cand.push(m); break; }
      for (let m = pn[0] - 1; m >= Math.max(43, pn[0] - 12); m--) if (m % 12 === pcs[2]) { cand.push(m); break; }
      for (const m of cand) if (!pn.includes(m) && m < tuneLow && free(m)) { out.open = m; break; }
    }
    else if (MD.color === "sus" && c.len >= 2 && Math.floor((c.at - pickup) / bpb + 1e-6) % 2 === 1) {
      const i3 = pn.findIndex((m) => m % 12 === pcs[1]);
      if (i3 >= 0) { const sm = pn[i3] + (5 - third); if (keyPcs.has(sm % 12) && free(sm) && !pn.includes(sm)) out.sus = [i3, sm]; }
    }
    return out;
  }
  function chordAt(beat) {
    let c = bars[0] || null;
    for (const b of bars) { if (b.at <= beat + 1e-6) c = b; else break; }
    return c;
  }
  /* The band's own chain, built the first time it sounds:
       voices → mix → compressor → master → the app's bus
     plus one echo (a dotted eighth, fed back a third of the way, dark) that
     the plucks and the brass are sent into. */
  function node() {
    if (chain) return chain;
    const { ac, bus } = audioBus();
    const mix = ac.createGain();
    /* M7 · the band's own bus. Measured on the real band, 12 bars, combo 12:
       voices → air (a shelf that puts the hats, the celesta and the harpsichord
       back on top of a mix that had 96 % of its energy under 250 Hz) → a soft
       saturator → the compressor → the master.
       The saturator is there because the band's own sum peaked at +2.2 dBFS
       before any limiting — on a phone every downbeat was hard-clipping, and
       hard clipping is the sound of "cheap". A tanh curve takes those peaks
       down smoothly, so it reads as a bigger band, not a broken one. */
    const air = ac.createBiquadFilter();
    air.type = "highshelf"; air.frequency.value = 4200; air.gain.value = 4.5;
    const sat = ac.createWaveShaper ? ac.createWaveShaper() : null;
    if (sat) {
      /* A ceiling that is transparent below 0.7 and leans on anything above it:
         y = x / (1 + |x|³)^⅓. The gain at small signals is exactly 1 — a tanh
         curve with a make-up gain would quietly add 6 dB to the whole band,
         which is how the first version of this measured louder than the one it
         replaced. */
      const curve = new Float32Array(2049);
      for (let i = 0; i < curve.length; i++) {
        const x = (i / 1024) - 1;
        curve[i] = Math.sign(x) * Math.abs(x) / Math.cbrt(1 + Math.pow(Math.abs(x), 3));
      }
      sat.curve = curve; sat.oversample = "2x";
    }
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -20; comp.knee.value = 16; comp.ratio.value = 4; comp.attack.value = 0.005; comp.release.value = 0.18;
    /* M11 · the band's level is BOUNDED BY THE PLAYER'S OWN NOTE, not by taste.
       The band is the only thing here measured against something outside
       itself: playPianoNote plays the learner's note at a fixed level, so
       turning the band up moves the melody-mask number by exactly the same
       number of decibels. Lifting the master by 1 dB spends 1 dB of the margin
       that keeps the learner able to hear themselves play. That margin is worth
       more than loudness — a backing track the player cannot hear themselves
       over is the exact failure Play Along exists to avoid — so the master sits
       where the mask gate allows, not where the loudness wants it. */
    const master = ac.createGain();
    master.gain.value = bandGain();
    if (sat) { mix.connect(air); air.connect(sat); sat.connect(comp); }
    else mix.connect(comp);
    /* 2026-12-11 · `top`: a second way into the same chain that the exciter does not listen to (the recorded cymbals: DRUM_HP) */
    const top = ac.createGain(); top.gain.value = 1; top.connect(sat ? air : comp);
    /* 2026-12-10 · mdG: the phrase's loudness (moodDb), after the compressor. Only built for a song with a mood: without one the chain is
       the one it always was. */
    const mdG = MD ? ac.createGain() : null;
    if (mdG) { comp.connect(mdG); mdG.connect(master); } else comp.connect(master);
    master.connect(bus);
    /* (2026-12-12: the echo is built twice, the same delay, feedback and tone: `send` returns to the mix, `sendB` to `top`, past the
       exciter's tap. A voice that reaches the mix past the exciter sends its echo past it too: a string chord's echo driven into a
       clipper is the hash its dry sound was sent around.) */
    const mkEcho = (out) => {
      const send = ac.createGain(); send.gain.value = 1;
      const delay = ac.createDelay(1.2); delay.delayTime.value = 0.75 * spb;
      const fb = ac.createGain(); fb.gain.value = 0.3;
      const dark = ac.createBiquadFilter(); dark.type = "lowpass"; dark.frequency.value = 2600;
      send.connect(delay); delay.connect(dark); dark.connect(fb); fb.connect(delay); dark.connect(out);
      return { send, delay };
    };
    const { send, delay } = mkEcho(mix), echoB = mkEcho(top);
    /* P06 · the pitched voices (pads, strings, bass, plucks, the style's lead) reach the mix through their own small bus — a low-pass
       and a gain, both wide open until a miss: the drums go straight to the mix and never pass through it, so the beat is never lost. */
    /* arrangement · a second low-pass after it (`arr`), owned by the arrangement (the intro's opening filter, the Fever pre-drop): a
       miss automates `pit`, the arrangement automates `arr`, so neither cancels the other's ramps. Wide open (20 kHz) until used. */
    /* P05 · two gains on the end of the pitched bus, before it reaches the mix (the drums never pass through them):
       dkH ducks for a REWARD (a Perfect, a stinger, a crowd swell — band.duck()), dkK ducks for the KICK (booked with the kick, on
       the audio clock). Two nodes and not one, because an AudioParam cannot be driven from "now" and from "ahead" at once. */
    /* ── 2026-12-12 · the pitched bus is built TWICE, node for node. The first reaches the mix, where the exciter listens (P14). The
       second reaches `top`, PAST the exciter's tap, and carries the sustained recorded voices: the strings, and the flute, the oboe
       and the horn (section(): `str` / `past`). Measured (the strings report, 4.6): a recorded string pad playing with no drums
       over it came out of the band 31-35 % exciter product by energy at the right level (and 91 % at the level it used to play
       at); the exciter is a clipper built for the drums, and what it adds to a bowed section is distortion, not presence. Every
       automation of the pitched bus (a miss, the intro's filter, Fever's pre-drop, the two ducks) is written to both (`pits`), so
       the two halves of the band move as one. `opts.mix.past: false` sends everything through the first again (the labs' before /
       after; the game never passes it). */
    const mkBus = (out) => {
      const pit = ac.createBiquadFilter(); pit.type = "lowpass"; pit.frequency.value = 20000; pit.Q.value = 0.5;
      const pitG = ac.createGain(); pitG.gain.value = 1;
      const arr = ac.createBiquadFilter(); arr.type = "lowpass"; arr.frequency.value = 20000; arr.Q.value = 0.707;
      const dkH = ac.createGain(), dkK = ac.createGain();
      pit.connect(pitG); pitG.connect(arr); arr.connect(dkH); dkH.connect(dkK); dkK.connect(out);
      return { pit, pitG, arr, dkH, dkK };
    };
    const busA = mkBus(mix), busB = mkBus(top), pits = [busA, busB];
    const { pit, pitG, arr, dkH, dkK } = busA;
    /* ── 2026-12-10 · the band's own hall (lever: space and register; a longer, darker tail for the sad songs, a short bright one for the
       happy ones). Four feedback delays of unequal length with a damping low-pass in each loop, two to each side: a small algorithmic
       reverb built from the nodes the band already uses, so the offline lab renders it exactly as a browser does (a ConvolverNode it
       could not). Only the PITCHED bus feeds it, above 220 Hz (the bass and the kick stay dry and the energy under 250 Hz stays what it
       was); `hall` is its level and `tail` the time it takes to fall 60 dB. Not built for a song with no mood. */
    if (MD && MD.hall > 0) {
      const hin = ac.createGain(); hin.gain.value = MD.hall * 0.55;
      const hhp = ac.createBiquadFilter(); hhp.type = "highpass"; hhp.frequency.value = 220; hhp.Q.value = -3;
      /* (2026-12-12: both pitched buses feed the hall, and its return goes to `top`, past the exciter's tap: a reverb tail is the
         last thing a clipper should be handed) */
      for (const b of pits) b.dkK.connect(hin);
      hin.connect(hhp);
      const tail = Math.max(0.6, MD.tail || 1.5), dampHz = 1800 + 2600 * Math.max(0.5, Math.min(1.3, MD.bright || 1));
      [[0.0297, -0.6], [0.0371, 0.6], [0.0411, -0.35], [0.0437, 0.35]].forEach(([sec, pan]) => {
        const d = ac.createDelay(0.2); d.delayTime.value = sec;
        /* Q = -6 and not 0.5: a browser reads a low-pass's Q in DECIBELS of resonance, so "0.5" is a +1.6 dB peak at the corner, and a
           +1.6 dB peak inside a loop whose gain is 0.93 is a loop gain over 1: the first version of this hall rang at its own corner
           frequency in Chromium (99 % of the band's energy above 2.5 kHz, 11 dB too loud; scripts/verify-band-sampled.mjs found it) while
           the offline lab, which read Q as a plain Q, showed nothing. -6 dB is a filter with no peak at all, so the loop gain is `g`
           or less at every frequency, in every browser. */
        const lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = dampHz; lp.Q.value = -6;
        const g = ac.createGain(); g.gain.value = Math.pow(10, (-3 * sec) / tail);
        hhp.connect(d); d.connect(lp); lp.connect(g); g.connect(d);
        const hout = MX.past === false ? mix : top;
        let outN: any = hout;
        if (ac.createStereoPanner) { try { const pn = ac.createStereoPanner(); pn.pan.value = pan; pn.connect(hout); outN = pn; } catch (e) { outN = hout; } }
        lp.connect(outN);
      });
    }
    /* P14 · presence without player-octave energy. A parallel exciter: what sounds between 1.3 and 2.6 kHz (the snare and the claps
       above all; in a pitched style the plucks and the brass partials) is driven into a soft clip, and what comes out is
       high-passed at 3 kHz and low-passed at 7 kHz — upper harmonics of content that exists, added ABOVE the melody (the
       player's octave is 262–1047 Hz) and above the pitch detector's own 2.6 kHz low-pass (8th order), so it is neither
       mask nor mis-read. It is blended back into the compressor (past the air shelf, which already has its say up there).
       MEASURED, not assumed: the first design tapped the PITCHED bus only, as the spec said — and found nothing to excite
       (the whole pitched bus holds 0.5 % of its energy between 800 and 2500 Hz, its voices are low-passed under it), so
       the presence band moved from 0.12 % to 0.14 %. The drums are where the mid-highs are, so the tap is the whole mix.
       Pianist mode keeps only soft unpitched drums, so what the exciter makes there is noise-like and above the detector. */
    let ex: any = null;
    if (MX.exciter && ac.createWaveShaper) {
      /* the input band: 1.3–2.6 kHz, steep on the low side (two high-passes) so the kick and the bass cannot leak in and be
         driven into a square wave */
      const exHp = ac.createBiquadFilter(); exHp.type = "highpass"; exHp.frequency.value = 1300; exHp.Q.value = 0.707;
      const exHpB = ac.createBiquadFilter(); exHpB.type = "highpass"; exHpB.frequency.value = 1300; exHpB.Q.value = 0.707;
      const exLp = ac.createBiquadFilter(); exLp.type = "lowpass"; exLp.frequency.value = 2600; exLp.Q.value = 0.707;
      const exIn = ac.createGain(); exIn.gain.value = MX.excDrive;
      const exSat = ac.createWaveShaper();
      const cv = new Float32Array(1025);
      for (let i = 0; i < cv.length; i++) { const x = (i / 512) - 1; cv[i] = Math.tanh(2.2 * x + 0.35) - Math.tanh(0.35); }   // a little asymmetry: the 2nd harmonic as well as the 3rd
      exSat.curve = cv; exSat.oversample = "2x";
      const exLp2 = ac.createBiquadFilter(); exLp2.type = "lowpass"; exLp2.frequency.value = 7000; exLp2.Q.value = 0.707;
      const exOut = ac.createGain(); exOut.gain.value = MX.excBlend * 0.2;   // the drums-only level until the first beat says otherwise (exLevel)
      (MX.excTap === "pitch" ? dkK : mix).connect(exHp); exHp.connect(exHpB); exHpB.connect(exLp); exLp.connect(exIn); exIn.connect(exSat);
      /* the return: MX.excStages high-passes at MX.excHz in a row (see EXC_HZ) */
      let exTail: any = exSat;
      for (let k = 0; k < Math.max(1, MX.excStages); k++) { const h = ac.createBiquadFilter(); h.type = "highpass"; h.frequency.value = MX.excHz; h.Q.value = 0.707; exTail.connect(h); exTail = h; }
      /* exDk (2026-12-12): the reward duck reaches the exciter's return as well (hitDuck). A clipper hands back the same level whatever
         it is fed, so while only the pitched bus stepped back for a Perfect the band's own fizz did not, and on a band with no drums
         the dip that was written as 2 dB measured 0.8 dB of the whole. */
      const exDk = ac.createGain(); exDk.gain.value = 1;
      exTail.connect(exLp2); exLp2.connect(exOut); exOut.connect(exDk); exDk.connect(comp);
      ex = { exOut, exDk, f: 0.2 };
    }
    chain = { mix, top, master, send, sendB: echoB.send, delay, delayB: echoB.delay, pans: {}, ac, pits, pit, pitG, arr, dkH, dkK, ex, lastKick: -1, hit: null, mdG };
    return chain;
  }
  /* ── M8 · where each voice SITS. The band used to arrive as one point in the
     middle of the head: measured on the real code there was no panner anywhere
     in it, so every kick, pad and pluck summed to a single mono channel. Width
     is the cheapest thing there is to fix and it is most of what "the band is
     in the room" is made of. Bass and kick stay centred — a panned bass reads as
     a mistake — and the voices that can carry a place are pushed off it.

     The positions are static per voice, chosen by what the instrument is, never
     random: a real kit puts the toms to the side of the kick and the cymbals
     across the top, and a section divides left and right. Equal-power law is
     the browser's own, so the same positions land the same way on every device.

     Falls back to the plain mix on any browser without StereoPannerNode, so
     this can never be the thing that breaks the band. */
  /* 2026-12-12 · the pitched voices sit at 0.7 of where they were (n 0.3, c -0.4, l 0.45, x -0.15, m 0.35, a -0.45, w 0.5, e -0.35,
     h -0.25, v 0.25). Measured once the lab's air shelf was right (scripts/verify-mix-master.mjs, P16): in the styles with no drum
     kit, where nothing but the bass is in the middle, the two channels' correlation was 0.80-0.81 (0.88 is held; a lead at +0.45
     against a pad at -0.4 is 0.78 by itself). At these positions it is 0.90 and 0.94, and a single speaker loses 0.2 dB or less. */
  const PAN = { drums: 0.1, cym: 0.1, b: 0, n: 0.21, c: -0.28, l: 0.32, x: -0.12, m: 0.25, a: -0.32, w: 0.35, e: -0.25, h: -0.18, v: 0.18 };
  /* `past`: the voice goes to the second pitched bus, past the exciter's tap (node()) */
  function panTo(kind, past = false) {
    const c = node(), p = PAN[kind] || 0, by = past && MX.past !== false, dst = kind === "drums" ? c.mix : kind === "cym" ? c.top : by ? c.pits[1].pit : c.pit;
    if (!p) return dst;
    const key = by ? kind + "+" : kind;
    let n = c.pans[key];
    if (n === undefined) {
      n = c.ac && c.ac.createStereoPanner ? c.ac.createStereoPanner() : null;
      if (n) { try { n.pan.value = p; n.connect(dst); } catch (e) { n = null; } }
      c.pans[key] = n;
    }
    return n || dst;
  }
  /* P05 · the sidechain feel: every kick dips the pitched bus about 1.4 dB for 150 ms (6 ms down, then a linear return), so the
     kick's weight lands on top of the pads and the bass instead of under them. Booked with the kick on the audio clock; a kick
     closer than 160 ms to the last one is left alone (the envelopes would run into each other). */
  function kickDuck(when, v) {
    if (!MX.kick || !chain) return;
    if (when < chain.lastKick + 0.16) return;
    chain.lastKick = when;
    const lo = 1 - 0.16 * Math.max(0.4, Math.min(1.1, v));
    for (const b of chain.pits) { const g = b.dkK.gain; g.setValueAtTime(1, when); g.linearRampToValueAtTime(lo, when + 0.006); g.linearRampToValueAtTime(1, when + 0.15); }
  }
  /* P05 · the reward duck, called by the game on a Perfect and by stinger(): the pitched bus drops `db` (about 2) in 8 ms and comes
     back over `ms` (90–140), so the player's own note and the reward sound speak over a band that has stepped back for an
     instant. It is a gain automation and adds no sound. Restarting from inside a duck begins at the level the last one had reached; `at` (a
     stinger books itself a few hundred ms ahead) puts the dip under the sound instead of before it. */
  function hitDuck(db = 2, ms = 110, at = 0) {
    if (!MX.duck || !chain || !level) return false;
    const { ac } = audioBus(), t = Math.max(ac.currentTime, at);
    const lo = Math.pow(10, -Math.abs(db) / 20), tau = Math.max(0.02, ms / 1000 / 3);
    let cur = 1;
    const h = chain.hit;
    if (h && t - h.t < 0.09 && lo >= h.lo) return true;                 // a duck that is only just under way already covers this one
    if (h) { const dt = Math.max(0, t - h.t); cur = dt < 0.008 ? 1 + (h.lo - 1) * (dt / 0.008) : 1 + (h.lo - 1) * Math.exp(-(dt - 0.008) / h.tau); }
    chain.hit = { t, lo, tau };   // (dt is clamped at 0 above: an earlier duck booked in the future has not started, so the gain is still 1 — an unclamped negative dt extrapolated the envelope backwards to a gain of 3-7 x)
    for (const g of [...chain.pits.map((b) => b.dkH.gain), ...(chain.ex && MX.excDuck !== false ? [chain.ex.exDk.gain] : [])]) { g.cancelScheduledValues(t); g.setValueAtTime(cur, t); g.linearRampToValueAtTime(lo, t + 0.008); g.setTargetAtTime(1, t + 0.008, tau); }
    return true;
  }
  /* P14 · the exciter follows the layers. Its output does not fall with its input (a clipper hands back the same level whatever
     it is fed), so left at one level it was 5 dB louder than the drums on their own and flattened the build the band makes
     (drums → bass and chords → strings → Fever: 5 dB of mid-high level became 2). It is held to a fifth while only the drums play
     (and for a pianist on the mic), 0.3 with the bass and chords, 0.6 with the strings, 1 in Fever — so the build keeps growing
     all the way to the top instead of flattening (scripts/verify-playalong-band-audio.mjs, the mid-spectrum check). */
  function exLevel(when, f) {
    if (!chain || !chain.ex || chain.ex.f === f) return;
    chain.ex.f = f;
    chain.ex.exOut.gain.setTargetAtTime(MX.excBlend * f, when, 0.08);
  }
  function suppress(f, when, dur, partials = 1) {
    if (!f || !state.micOpen) return;
    const { ac } = audioBus();
    const until = Date.now() + Math.max(0, (when - ac.currentTime + dur) * 1000) + 150;
    // Scheduled notes must not mute a real key before the speaker plays.
    const from = Date.now() + (when - ac.currentTime) * 1000 - 15;
    for (let k = 1; k <= partials; k++) { if (f * k > 2600) break; _accMarkSuppress(f * k, 45, until, from); }
  }

  // ── the drums ──
  /* 2026-12-04 · `pro`: this beat is played by the produced kit (a styled song, and a player the band may play in full for). play() sets it
     for every beat; the count-in sticks and a pianist on the microphone keep the old voices below, which is what the mic tests pin.
     A produced drum is a one-shot of the real kit when it is loaded (shot) and a layered synthesised drum otherwise. */
  let pro = false, shotN = 0;
  /* 2026-12-10 · with a mood, no two hits of a drum are the same sample played the same way (the "machine gun" a one-shot kit has):
     each is tuned a hair up or down (within 1.5 %) by a hash of its own number. One recording per drum is still all there is.
     2026-12-11 · a soft hit is a darker one for every recorded kit, mood or not, which is what a stick does to a real head: the
     shelf of toneDb() at the drum's own corner. It replaces a low-pass at 3.2 kHz + 15 kHz x v^2 that only a mood had and that took
     12 dB of LEVEL off a softly played open hat (most of a cymbal is above such a corner), on top of its velocity. */
  function shot(key, when, v, dur, rate = 0) {
    if (labRec) labRec("shot", [when, key, v, dur, rate]);
    if (!sampleReady(DK)) return false;
    const { ac } = audioBus();
    const dt = DRUM_TONE[key] || [3000, 0.3], tdb = toneDb(v, 0.8);
    const o: any = { attack: 0.001, release: Math.min(0.12, dur * 0.4), trim: true, rate, shelf: [dt[0], tdb], hp: DRUM_HP[key] || 0 };
    if (MD) { shotN++; if (!rate) o.rate = 1 + (hsh(shotN, key) - 0.5) * 0.03; }
    return !!playSample(ac, panTo(DRUM_HP[key] ? "cym" : "drums"), DK, key, when, dur, Math.max(0.0002, v * (DRUM_K[key] || 0.5) * Math.pow(10, (-tdb * dt[1]) / 20)), o);
  }
  /* an oscillator with a pitch that falls and a level that dies: the body of every synthesised drum */
  function thump(when, type, f0, f1, tf, v, dur) {
    if (tag) tag("drum");
    const { ac } = audioBus(), o = ac.createOscillator(), g = ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, when); o.frequency.exponentialRampToValueAtTime(f1, when + tf);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, v), when + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    o.connect(g); g.connect(panTo("drums")); o.start(when); o.stop(when + dur + 0.02);
  }
  /* a cymbal's metal: six square waves at ratios no harmonic series has, through two high-passes at `hp` (24 dB an octave: what is left of the
     squares' own pitches is far under the noise, and all of it is above the pitch detector's low-pass) and a band-pass that gives the plate its
     colour. `v` is the level of the result, `dur` its decay. */
  const METAL = [263, 400, 421, 474, 587, 845];
  function metal(when, v, dur, hp, scale, bp = 0) {
    if (tag) tag("drum");
    const { ac } = audioBus();
    const h1 = ac.createBiquadFilter(), h2 = ac.createBiquadFilter(), g = ac.createGain();
    h1.type = "highpass"; h1.frequency.value = hp; h1.Q.value = 0.707;
    h2.type = "highpass"; h2.frequency.value = hp; h2.Q.value = 0.707;
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, v), when + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    let last: any = h2;
    if (bp) { const b = ac.createBiquadFilter(); b.type = "bandpass"; b.frequency.value = bp; b.Q.value = 0.8; h2.connect(b); last = b; }
    h1.connect(h2); last.connect(g); g.connect(panTo("drums"));
    for (const f of METAL) {
      const o = ac.createOscillator(), og = ac.createGain();
      o.type = "square"; o.frequency.value = f * scale; og.gain.value = 1;
      o.connect(og); og.connect(h1); o.start(when); o.stop(when + dur + 0.02);
    }
  }
  function proKick(when, v) {
    kickDuck(when, v);
    if (shot(36, when, v, 0.4)) return;
    thump(when, "sine", 150, 50, 0.07, 0.4 * v, 0.26);            // the body
    thump(when, "sine", 58, 46, 0.2, 0.2 * v, 0.34);              // the sub: the weight a small kick lacks
    thump(when, "triangle", 320, 120, 0.04, 0.15 * v, 0.07);      // the knock a phone speaker can play
    noiseHit(when, 0.1 * v, "bandpass", 3400, 1.2, 0.012);        // the beater
    noiseHit(when, 0.04 * v, "highpass", 6500, 0.7, 0.006);
  }
  function proSnare(when, v) {
    if (shot(38, when, v, 0.3)) return;
    thump(when, "sine", 205, 178, 0.05, 0.13 * v, 0.11);          // the shell's first mode
    thump(when, "triangle", 345, 300, 0.04, 0.08 * v, 0.07);      // and its second
    noiseHit(when, 0.2 * v, "bandpass", 2100, 0.7, 0.13);         // the head
    noiseHit(when, 0.12 * v, "highpass", 5000, 0.7, 0.19);        // the wires ring on after it
    noiseHit(when, 0.1 * v, "bandpass", 3800, 1, 0.018);          // the stick
  }
  function proClap(when, v) {
    if (shot(39, when, v, 0.3)) return;
    for (const [dt, a] of [[0, 0.8], [0.01, 0.9], [0.021, 1]]) noiseHit(when + dt, 0.1 * v * a, "bandpass", 1400, 1.4, 0.03);
    noiseHit(when + 0.021, 0.07 * v, "bandpass", 1150, 1, 0.13);  // the room after the hands
    noiseHit(when, 0.04 * v, "highpass", 4500, 0.7, 0.05);
  }
  function proHat(when, v, open) {
    if (shot(open ? 46 : 42, when, v, open ? 0.32 : 0.12)) return;
    metal(when, 0.24 * v, open ? 0.2 : 0.05, 7000, 2.1);
    noiseHit(when, 0.08 * v, "highpass", 7500, 0.7, open ? 0.16 : 0.04);
  }
  function proRide(when, v) {
    if (shot(51, when, v, 0.9)) return;
    metal(when, 0.24 * v, 0.34, 4500, 1.5, 6200);
    noiseHit(when, 0.07 * v, "bandpass", 6200, 0.9, 0.2);
    noiseHit(when, 0.06 * v, "highpass", 8200, 0.7, 0.03);        // the stick's tip
  }
  function proCrash(when, v) {
    if (shot(49, when, v, 1.7)) return;
    metal(when, 0.26 * v, 1.2, 4800, 1.7);
    noiseHit(when, 0.12 * v, "highpass", 4800, 0.6, 1.3, true);
  }
  function proTom(when, f, v) {
    if (f >= 95 && shot(f <= 125 ? 41 : f <= 175 ? 45 : 48, when, v, 0.5)) return;      // (the timpani, under 95 Hz, stays the synthesised drum: the kit has none)
    thump(when, "sine", f * 1.4, f, 0.07, 0.26 * v, 0.32);
    thump(when, "sine", f * 2.25, f * 1.59, 0.07, 0.1 * v, 0.2);  // a drum head's second mode is not an octave
    thump(when, "triangle", f * 3, f * 2.14, 0.06, 0.05 * v, 0.12);
    noiseHit(when, 0.05 * v, "bandpass", Math.min(4000, f * 14), 1, 0.02);
  }
  function proRim(when, v) {
    if (shot(37, when, v, 0.2)) return;
    noiseHit(when, 0.17 * v, "bandpass", 1900, 5, 0.024); noiseHit(when, 0.06 * v, "highpass", 5200, 0.7, 0.02);
    thump(when, "triangle", 820, 760, 0.01, 0.05 * v, 0.03);      // the wood of the stick (30 ms: too short to be read as a note)
  }
  function kick(when, v) {
    if (pro) return proKick(when, v);
    if (tag) tag("drum");
    const { ac } = audioBus(), o = ac.createOscillator(), g = ac.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(170, when);
    o.frequency.exponentialRampToValueAtTime(52, when + 0.11);   // starts high enough for a phone speaker to carry it
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(0.38 * v, when + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 0.22);
    o.connect(g); g.connect(panTo("drums")); o.start(when); o.stop(when + 0.24);
    kickDuck(when, v);
    const k = ac.createOscillator(), kg = ac.createGain();            // the knock: what a phone speaker actually plays of a kick
    k.type = "triangle";
    k.frequency.setValueAtTime(340, when); k.frequency.exponentialRampToValueAtTime(130, when + 0.045);
    kg.gain.setValueAtTime(0.0001, when);
    kg.gain.exponentialRampToValueAtTime(0.14 * v, when + 0.003);
    kg.gain.exponentialRampToValueAtTime(0.0001, when + 0.07);
    k.connect(kg); kg.connect(panTo("drums")); k.start(when); k.stop(when + 0.08);
    noiseHit(when, 0.09 * v, "bandpass", 3200, 1.2, 0.012, false, panTo("drums"));          // the beater's click
  }
  function noiseHit(when, v, type, freq, q, dur, loop = false, dest = null) {
    const { ac } = audioBus(), n = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    n.buffer = _accNoise(ac); n.loop = loop;
    f.type = type; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(v, when + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    n.connect(f); f.connect(g); g.connect(dest || panTo("drums")); n.start(when); n.stop(when + dur + 0.02);
  }
  function snare(when, v) {
    if (pro) return proSnare(when, v);
    noiseHit(when, 0.24 * v, "bandpass", 1900, 0.8, 0.15);
    noiseHit(when, 0.11 * v, "highpass", 5200, 0.7, 0.07);
    if (tag) tag("drum");
    const { ac } = audioBus(), o = ac.createOscillator(), g = ac.createGain();   // the body
    o.type = "triangle";
    o.frequency.setValueAtTime(330, when); o.frequency.exponentialRampToValueAtTime(230, when + 0.06);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(0.12 * v, when + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 0.09);
    o.connect(g); g.connect(panTo("drums")); o.start(when); o.stop(when + 0.1);
  }
  function clap(when, v) {                     // three quick bursts, a hand-clap
    if (pro) return proClap(when, v);
    for (let k = 0; k < 3; k++) noiseHit(when + k * 0.011, 0.11 * v, "bandpass", 1500, 1.4, 0.05);
  }
  /* M9 · the cymbals are the one place brightness is FREE: they sit at 5–8 kHz,
     two octaves above anything the pitch detector or the player's note lives
     in, so they can be turned up as far as they like without ever masking the
     tune. They were also doing almost nothing — the whole mix measured 0.0 % of
     its energy above 2.5 kHz, which is what "the hat is there but you cannot
     hear it" looks like on a meter. */
  const hat = (when, v, open) => pro ? proHat(when, v, open) : open ? noiseHit(when, 0.15 * v, "highpass", 6500, 0.7, 0.16) : noiseHit(when, 0.16 * v, "highpass", 7000, 0.7, 0.045);
  // the jazz ride: a ringing ping, not the flat tick of a hat
  const ride = (when, v) => {
    if (pro) return proRide(when, v);
    noiseHit(when, 0.15 * v, "bandpass", 6200, 0.9, 0.26);
    noiseHit(when, 0.07 * v, "highpass", 8200, 0.7, 0.11);
  };
  function crash(when, v) { if (pro) return proCrash(when, v); noiseHit(when, 0.2 * v, "highpass", 4800, 0.6, 1.3, true); }
  function tom(when, f, v) {
    if (pro) return proTom(when, f, v);
    if (tag) tag("drum");
    const { ac } = audioBus(), o = ac.createOscillator(), g = ac.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(f * 1.35, when); o.frequency.exponentialRampToValueAtTime(f, when + 0.08);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(0.26 * v, when + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 0.3);
    o.connect(g); g.connect(panTo("drums")); o.start(when); o.stop(when + 0.32);
    const h = ac.createOscillator(), hg = ac.createGain();            // its second partial, which a phone can play
    h.type = "triangle"; h.frequency.setValueAtTime(f * 2.7, when); h.frequency.exponentialRampToValueAtTime(f * 2, when + 0.08);
    hg.gain.setValueAtTime(0.0001, when);
    hg.gain.exponentialRampToValueAtTime(0.13 * v, when + 0.004);
    hg.gain.exponentialRampToValueAtTime(0.0001, when + 0.2);
    h.connect(hg); hg.connect(panTo("drums")); h.start(when); h.stop(when + 0.22);
  }
  /* ── the arrangement's unpitched tools. A riser is noise through a filter that sweeps while the level climbs and ends ON the beat it
     leads into (P02 a layer's lead-in, P03 the count-in, P07 the Fever drop); a brush swell is the same idea in the band a jazz
     drummer plays. They are noise, so the pitch detector rejects them whatever the mic is doing. ── */
  function sweep(when, dur, v, type, f0, f1) {
    if (!(dur > 0.08)) return;
    const { ac } = audioBus(), n = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    n.buffer = _accNoise(ac); n.loop = true;
    f.type = type; f.Q.value = type === "highpass" ? 0.9 : 0.6;
    f.frequency.setValueAtTime(f0, when); f.frequency.exponentialRampToValueAtTime(f1, when + dur);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, v), when + dur * 0.97);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur + 0.04);
    n.connect(f); f.connect(g); g.connect(panTo("drums")); n.start(when); n.stop(when + dur + 0.06);
  }
  const riser = (when, dur, v) => sweep(when, dur, v, "highpass", 2000, 8000);
  const rim = (when, v) => { if (pro) return proRim(when, v); noiseHit(when, 0.17 * v, "bandpass", 1900, 5, 0.024); noiseHit(when, 0.06 * v, "highpass", 5200, 0.7, 0.02); };
  /* the 4th bar of a phrase ends in a fill, and each genre has its own (P17). A style the table does not name keeps the toms. */
  function fillAt(kind, pos, when, beatSec, A) {
    const q = Math.round((bpb - pos) * 1e6) / 1e6;   // beats left in the bar: 1 = the last beat, 0.5 = its second half
    if (kind === "brush") {
      if (q === 1) { sweep(when, beatSec * 0.95, 0.07 * A, "bandpass", 3000, 5600); return "g"; }
      if (q === 0.5) { ride(when, 0.95 * A); noiseHit(when, 0.1 * A, "bandpass", 3800, 1, 0.09); return "g"; }
    } else if (kind === "rim") {
      if (q === 1.5 || q === 1 || q === 0.5) { rim(when, (q === 1.5 ? 0.7 : q === 1 ? 0.8 : 1) * A); return "g"; }
    } else if (kind === "clap") {
      if (q === 1) { clap(when, 0.8 * A); clap(when + beatSec * 0.25, 0.7 * A); clap(when + beatSec * 0.5, 0.8 * A); return "g"; }
      if (q === 0.5) { clap(when, 0.9 * A); clap(when + beatSec * 0.25, A); return "g"; }
    } else if (kind === "flam") {
      if (q === 1) { snare(when, 0.28 * A); return "g"; }                                          // the ghost note
      if (q === 0.5) { snare(Math.max(0, when - 0.032), 0.4 * A); snare(when, 0.85 * A); return "g"; }  // the flam
    } else if (kind === "roll") {
      if (q === 1) { for (let k = 0; k < 6; k++) snare(when + k * beatSec / 6, (0.3 + 0.13 * k) * A); return "g"; }
    } else if (kind === "rimtap") {
      if (q === 1) { rim(when, 0.9 * A); return "g"; }
    } else if (q === 0.5) {                                                                        // "tom": what the band has always played
      tom(when, 200, 0.8); tom(when + beatSec * 0.17, 150, 0.8); tom(when + beatSec * 0.34, 105, 0.9);
      return "f";
    }
    return "";
  }

  // ── the pitched voices ──
  /* Several notes through ONE filter and ONE envelope (a chord is a section,
     not a handful of separate instruments): each note is `voices` oscillators
     detuned apart, which is what makes a single saw sound like an ensemble.
     o: v (level per oscillator), type, attack, release, cutoff [, cutoff2,
     sweep] (a filter that opens and closes), detune (cents), echo (send level),
     partials (for the mic blacklist)
     2026-12-12 · o.str: the voice is a STRING voice (its name: pad, bed, drone, pedal, line, answer, hold, lament). It plays its
     recording or nothing: with no set loaded the call books NO note (the part rests; the labs' stand-in switch aside), and nothing
     in it starts an oscillator. o.past: the voice reaches the mix past the exciter's tap (every string voice does; the flute, the
     oboe and the horn ask for it). o.cutoffRec: the filter's corner when the recording plays (a recorded horn behind the 1 kHz
     corner of the synthesised one is a muffled horn); o.from: seconds into the recording the note starts at (band-samples.ts);
     o.recK: a factor on the recording's level for this one use, where the instrument's gain (SAMPLE_K) leaves it outside the
     window the voice table holds (the drone, whose stand-in is two pure sines; the ending's short hit). */
  function section(when, midis, dur, o) {
    /* `o.sample` is an instrument, or a function from a pitch to one */
    const smpOf = (m) => (typeof o.sample === "function" ? o.sample(m) : o.sample);
    const smp = kit && o.sample && midis.every((m) => { const n = smpOf(m); return !!n && sampleReady(n) && inReach(n, m); }) ? o.sample : null;   // all the notes or none: a chord is never half sample, half synth
    if (o.str && !smp && !STANDIN) return;      // a string voice is never a synthesizer: no recording, no note
    if (labRec) labRec("section", [when, midis.slice(), dur, o]);
    if (tag) tag(o.str ? "str:" + o.str : "section");
    const { ac } = audioBus(), c = node();
    const g = ac.createGain(), f = ac.createBiquadFilter();
    f.type = "lowpass"; f.Q.value = o.q || 0.6;
    const swell = !!(o.swell && dur > 0.9), cut0 = smp && o.cutoffRec ? o.cutoffRec : o.cutoff;
    if (swell && !o.cutoff2) {
      /* 2026-12-12 · the swell is more than a fader: the voice's filter opens with the level, from 0.4 of its corner to the whole of
         it while the chord grows (a section playing a crescendo gets brighter as it gets louder), and stays open as it falls away */
      f.frequency.setValueAtTime(cut0 * 0.4, when);
      f.frequency.exponentialRampToValueAtTime(cut0, when + Math.max(0.3, dur * 0.55));
    } else {
      f.frequency.setValueAtTime(cut0, when);
      if (o.cutoff2 && !(smp && o.cutoffRec)) f.frequency.exponentialRampToValueAtTime(o.cutoff2, when + (o.sweep || 0.12));
    }
    /* 2026-12-11 · when a recorded voice SPEAKS. The files of the sustained sets begin where the recording speaks (their slow start is
       cut off when they are built), so the envelope here decides, and it was measured (verify-band-sampled.mjs, `voices`):
         - a note speaks ON ITS BEAT: it opens in 6 ms. A synthesised pad fades in over its `attack` (0.03-0.16 s) because a raw
           oscillator switched on is a click; a recording is not, and a pad that is heard 150 ms after the bass and the drums drags.
         - what the attack was for is kept as a BLOOM: the note opens at 0.6 of its level and reaches the whole of it over the attack
           the arrangement asked for, the way a section's sound opens after the bows have caught the string.
         - an attack over 0.2 s is not an attack but an entrance the arrangement wrote (the strings that fade in under a stab, 0.6 s):
           it is played as written, for the recorded voice as for the synthesised one.
       (2026-12-04 had "opens in 12 ms and lets the recording do the rest", written for files whose own start took 60-400 ms.) */
    const att = o.attack || 0.02, r = Math.min(o.release || 0.2, dur * 0.6), end = when + dur;
    const a = smp ? (att > 0.2 && !swell ? att : Math.min(att, 0.006)) : att;
    g.gain.setValueAtTime(0.0001, when);
    /* ek (2026-12-12): the gain at which the recorded note's envelope carries the energy of its stand-in's (envMs above); 1 for a
       synthesised note and wherever the two envelopes are the same one */
    let ek = 1;
    const swellEnv = (x) => { const p = Math.max(x + 0.1, dur * 0.55), t3 = Math.max(p + 0.05, dur - r); return [[x, 0.0001, 0.42, 1], [p - x, 0.42, 1, 0], [t3 - p, 1, 0.5, 0], [dur - t3, 0.5, 0.0001, 1]]; };
    const plainEnv = (x) => { const h = Math.max(x, dur - r); return [[x, 0.0001, 1, 1], [h - x, 1, 1, 0], [dur - h, 1, 0.0001, 1]]; };
    if (swell) {
      /* 2026-12-10 · a swell (lever: loudness): the bow starts under the note, grows to its full level a little past the middle and falls
         away again, the crescendo and diminuendo a string section makes on a held chord */
      const pk = when + Math.max(a + 0.1, (end - when) * 0.55);
      g.gain.exponentialRampToValueAtTime(0.42, when + a);
      g.gain.linearRampToValueAtTime(1, pk);
      g.gain.linearRampToValueAtTime(0.5, Math.max(pk + 0.05, end - r));
      if (smp && a < att) ek = Math.sqrt(envMs(swellEnv(att)) / Math.max(1e-9, envMs(swellEnv(a))));
    } else if (smp && att > a + 0.004 && att <= 0.2) {
      const full = Math.min(when + att, Math.max(when + a + 0.004, end - r));
      g.gain.exponentialRampToValueAtTime(0.6, when + a);
      g.gain.linearRampToValueAtTime(1, full);
      g.gain.setValueAtTime(1, Math.max(full, end - r));
      const L = full - when, h = Math.max(L, dur - r);
      ek = Math.sqrt(envMs(plainEnv(att)) / Math.max(1e-9, envMs([[a, 0.0001, 0.6, 1], [L - a, 0.6, 1, 0], [h - L, 1, 1, 0], [dur - h, 1, 0.0001, 1]])));
    } else {
      g.gain.exponentialRampToValueAtTime(1, when + a);
      g.gain.setValueAtTime(1, Math.max(when + a, end - r));
    }
    g.gain.exponentialRampToValueAtTime(0.0001, end);
    ek = Math.max(0.6, Math.min(1, ek));
    let outG: any = g;
    if (o.trem && !smp) {
      /* 2026-12-10 · tremolo (lever: tension): the level shivers about seven times a second. An LFO on a gain; the offline lab does not
         render LFOs, so there the voice sits at the tremolo's mean level, which is the level a browser plays on average.
         2026-12-12 · THE STAND-IN ONLY. A recorded string voice has no LFO: its tremolo is the bows' own (strings_trem), and while
         that set is not in, the sustained section holds the chord at the level a tremolo has on average (TREM_MEAN, below). */
      const tg = ac.createGain(); tg.gain.value = 0.66;
      const lfo = ac.createOscillator(), lg = ac.createGain();
      lfo.type = "sine"; lfo.frequency.value = o.trem; lg.gain.value = 0.3;
      lfo.connect(lg); lg.connect(tg.gain); lfo.start(when); lfo.stop(end + 0.05);
      g.connect(tg); outG = tg;
    }
    const past = !!(o.str || o.past), by = past && MX.past !== false;
    f.connect(g); outG.connect(o.pan ? panTo(o.pan, past) : by ? c.pits[1].pit : c.pit);
    if (o.echo) { const s = ac.createGain(); s.gain.value = o.echo; outG.connect(s); s.connect(by ? c.sendB : c.send); }
    const det = o.detune == null ? 7 : o.detune;
    /* a player's vibrato: a slow pitch wobble that arrives a moment after the note starts (a held string, a sax, a flute never
       vibrates from the first instant). One LFO per section, in cents, feeding every oscillator's detune. */
    let vib = null;
    if (o.vib) {
      const lfo = ac.createOscillator(), lg = ac.createGain();
      lfo.type = "sine"; lfo.frequency.value = o.vib.rate || 5.2;
      lg.gain.setValueAtTime(0, when); lg.gain.linearRampToValueAtTime(o.vib.depth || 10, when + (o.vib.delay || 0.25));
      lfo.connect(lg); lfo.start(when); lfo.stop(end + 0.05);
      vib = lg;
    }
    for (const m of midis) {
      const fr = mtof(m);
      if (smp) {   // the same filter and the same envelope as the synthesised voice (f -> g above); the sample only replaces the oscillators
        const sn = smpOf(m), tn = toneOf(sn, fr, o.v), from = (o.from || 0) + (SPEAK_SKIP[sn] || 0), need = dur + r + 0.05, have = sampleSeconds(sn, m) - from;
        /* (a voice behind a low filter, the pedal at 900 Hz, keeps little above the shelf's corner and loses twice as much level to it: measured) */
        const sv = o.v * SECT * (SAMPLE_K[sn] || 1) * (cut0 < 1200 && tn.shelf ? Math.pow(10, (-tn.shelf[1] * 0.3) / 20) : 1) * tn.mk * ek * (o.trem && sn !== TREM ? TREM_MEAN : 1) * (o.recK || 1) * (o.swell ? SWELL_REC : 1);
        /* (every recorded voice has the players' own vibrato now: the section's delayed LFO bends the synthesised voice only) */
        const so = { trim: true, shelf: tn.shelf, from };
        if (have > 1.5 && need > have - 0.4) {
          /* a recorded bow is a few seconds long: a chord held longer is bowed again, the new bow growing in under the end of the old one
             (2026-12-11: every recorded voice, not the two sections only: the font's strings and its flute are 2.7 s of sound, and a pad
             held longer stopped there) */
          let t = when;
          for (let k = 0; k < 6 && t < when + need - 0.25; k++) {   // (0.25: once only the 0.2 s overlap is left there is nothing more to bow; with 0.05 the loop stood still and booked three silent bows)
            const seg = Math.min(when + need - t, have - 0.45);
            playSample(ac, f, sn, m, t, seg, sv, { ...so, attack: k ? 0.24 : 0.003, release: 0.26 });
            t += seg - 0.2;
          }
        } else playSample(ac, f, sn, m, when, need, sv, { ...so, attack: 0.003, release: 0.04 });
        suppress(fr, when, dur, o.partials || 3); continue;
      }
      for (const d of det ? [-det, det] : [0]) {
        const osc = ac.createOscillator(), vg = ac.createGain();
        osc.type = o.type || "sawtooth"; osc.frequency.value = fr; osc.detune.value = d;
        if (vib) vib.connect(osc.detune);
        vg.gain.value = o.v * SECT;
        osc.connect(vg); vg.connect(f); osc.start(when); osc.stop(end + 0.05);
      }
      /* M9 · the upper partials, as their own layer. Every voice here is one
         oscillator per note through one lowpass, and a sawtooth's harmonics
         fall as 1/n — by the eighth harmonic the amplitude is already a tenth
         of the fundamental's. That is why the whole band measured 0.1 % of its
         energy between 800 and 2500 Hz and 0.0 % above 2500 Hz, and why the
         +4.5 dB shelf at 4.2 kHz had nothing to lift: a real section's upper
         strings are not the low one's harmonics, they are separate players.
         Four and six times the root is where a chord stops sounding like a note
         and starts sounding like a chord, and on a C4 that lands at 1.0 and
         1.6 kHz — ABOVE the octave the player's tune lives in, which is why
         this adds brightness without adding masking. */
      if (o.shimmer) {
        for (const [mul, amp] of o.shimmer) {
          if (fr * mul > 12000) continue;
          const s1 = ac.createOscillator(), s1g = ac.createGain();
          s1.type = o.shimmerType || "sawtooth"; s1.frequency.value = fr * mul;
          s1g.gain.value = o.v * amp * SECT;
          s1.connect(s1g); s1g.connect(f); s1.start(when); s1.stop(end + 0.05);
          if (det) {
            const s2 = ac.createOscillator(), s2g = ac.createGain();
            s2.type = o.shimmerType || "sawtooth"; s2.frequency.value = fr * mul; s2.detune.value = -det;
            s2g.gain.value = o.v * amp * SECT;
            s2.connect(s2g); s2g.connect(f); s2.start(when); s2.stop(end + 0.05);
          }
        }
      }
      suppress(fr, when, dur, o.partials || 3);
    }
  }
  // one bass note: a saw through a closing filter for the attack, a sine under it.
  // sing: the soul voice — no saw edge, more sine under it, a slower filter.
  function bass(when, m, dur, v, sing = false) {
    if (labRec) labRec("bass", [when, m, dur, v, sing]);
    if (tag) tag("bass");
    const { ac } = audioBus(), fr = mtof(m);
    const smp = kit && sampleReady(bassInst) && inReach(bassInst, m);   // a real bass supplies the body (its pluck and its harmonics); the synthesised sine still carries the weight under it
    const g = ac.createGain(), f = ac.createBiquadFilter();
    f.type = "lowpass"; f.Q.value = 1.1;
    /* M9 · the bass closed at 280 Hz, which threw away every harmonic above it
       and left the mix with 81–92 % of its energy under 250 Hz. Opened a little
       so the note keeps its growl (harmonics 3–7 of a C2 land in 800–2500 Hz),
       and brought down in level — the bass is the loudest thing in the band and
       it lives entirely below the player's octave, so trimming it buys brightness
       AND melody headroom at the same time. */
    /* 2026-12-11 · a recorded bass played softer closes its filter lower (to half its corner at a quarter of the loudness it plays out
       at): the recording is the note's pluck and growl, the sine under it its weight, so this is how a softer bass note is a rounder one */
    const tb = smp ? Math.pow(2, toneDb(v, TONE[bassInst][1]) / 12) : 1;
    f.frequency.setValueAtTime((sing ? 700 : 1100) * tb, when); f.frequency.exponentialRampToValueAtTime((sing ? 260 : 420) * tb, when + Math.min(0.2, dur));
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(v, when + 0.008);
    g.gain.setValueAtTime(v, when + dur * 0.7);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    const a = ac.createOscillator(), b = ac.createOscillator(), bg = ac.createGain();
    a.type = sing ? "triangle" : "sawtooth"; a.frequency.value = fr; b.type = "sine"; b.frequency.value = fr; bg.gain.value = (sing ? 1.2 : 0.75) * (MX.bassEnh ? MX.fund : 1) * (smp ? SAMPLE_SINE : 1);   // the saw's own fundamental is gone, the sine takes its weight
    if (!smp) a.connect(f); b.connect(bg); bg.connect(f); f.connect(g); g.connect(panTo("b"));
    if (smp) playSample(ac, f, bassInst, m, when, dur + 0.03, SAMPLE_K[bassInst] || 1, { attack: 0.004, release: 0.02, trim: true, shelf: [fr * TONE[bassInst][0], (BASS_GROWL[bassInst] || 0) + toneDb(v, TONE[bassInst][1])] });   // through the same closing low-pass and envelope as the saw it replaces
    else a.start(when);
    b.start(when); if (!smp) a.stop(when + dur + 0.03); b.stop(when + dur + 0.03);   // an oscillator that never started cannot be stopped
    /* P18 · a psychoacoustic bass: the 2nd and 3rd harmonic of the note as sines of their own (past the low-pass, under the note's
       own envelope), with the fundamental trimmed about 0.9 dB to pay for them. A phone speaker that cannot play 60–120 Hz
       still plays 130–400 Hz, and the ear rebuilds the low pitch from them. All under suppress()'s three partials below. */
    if (MX.bassEnh) {
      for (const [k, amp] of [[2, MX.h2], [3, MX.h3]]) {
        const eo = ac.createOscillator(), eg = ac.createGain();
        eo.type = "sine"; eo.frequency.value = fr * k; eg.gain.value = amp;
        eo.connect(eg); eg.connect(g); eo.start(when); eo.stop(when + dur + 0.03);
      }
    }
    suppress(fr, when, dur, 3);
  }
  /* M3 — the four voices the styles asked for, all built from the bus the band
     already has. Every one of them calls suppress() like the rest, so with the
     mic open none of their notes is heard as the player's next note. */
  // harpsichord: a quill on a wire — plucked, bright, gone almost at once
  function harpsichord(when, midis, dur, v) {
    if (tag) tag("harpsichord");
    const { ac } = audioBus(), c = node();
    const g = ac.createGain(), f = ac.createBiquadFilter();
    f.type = "lowpass"; f.Q.value = 0.9;
    f.frequency.setValueAtTime(5200, when);
    f.frequency.exponentialRampToValueAtTime(2400, when + Math.min(0.35, dur));
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(v, when + 0.006);
    g.gain.setValueAtTime(v * 0.78, when + dur * 0.5);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    f.connect(g); g.connect(panTo("l"));
    const s = ac.createGain(); s.gain.value = 0.12; g.connect(s); s.connect(c.send);
    for (const m of midis) {
      const fr = mtof(m);
      for (const d of [-6, 6]) {                       // two strings a hair apart: the quill's chorus
        const o = ac.createOscillator(), og = ac.createGain();
        o.type = "triangle"; o.frequency.value = fr; o.detune.value = d; og.gain.value = 0.55;
        const o2 = ac.createOscillator(), o2g = ac.createGain();
        o2.type = "square"; o2.frequency.value = fr * 2; o2g.gain.value = 0.1;
        o.connect(og); o2.connect(o2g); og.connect(f); o2g.connect(f);
        o.start(when); o.stop(when + dur + 0.02); o2.start(when); o2.stop(when + dur + 0.02);
      }
      suppress(fr, when, dur, 3);
    }
  }
  // organ: drawbars that start together and hold — section() with the right filter
  /* The organ is the one lead that sits exactly where the player's tune lives —
     measured, it pulled the carol style up to −14.2 dB under the player's note,
     inside the masking gate and past it. No shimmer here, and a little quieter:
     drawbars are supposed to be the wall behind the tune, not the tune. */
  const organ = (when, midis, dur, v) =>
    section(when, midis, dur, { v: v * 0.29, type: "square", attack: 0.05, release: 0.22, cutoff: 2400, q: 0.5, detune: 4, partials: 5, pan: "l" });   // 0.33 -> 0.29: alone it measures -6.7 dB under the player's note, and it decides carol's margin
  // celesta: a struck metal bar — no edge at all, and it rings into the echo
  const celesta = (when, midis, dur, v) =>
    section(when, midis, dur, { v: v * 0.9, type: "sine", attack: 0.004, release: Math.min(0.5, dur * 0.7), cutoff: 7000, q: 0.4, detune: 0, echo: 0.35, partials: 3, pan: "l" });
  // a plucked note for the arpeggio: a triangle with a sine an octave up, short, sent to the echo
  /* (2026-12-12 · `str`: the note is a STRING voice, pizzicato: it plays its recording or nothing, and goes past the exciter's tap as
     the bowed strings do; the labs' stand-in switch aside) */
  function pluck(when, m, dur, v, pan = "l", inst = null, str = "") {
    const rec = !!kit && !!inst && sampleReady(inst) && inReach(inst, m);
    if (str && !rec && !STANDIN) return;
    if (labRec) labRec("pluck", [when, m, dur, v, pan, inst, str]);
    if (tag) tag(str ? "str:" + str : "pluck");
    const { ac } = audioBus(), c = node(), fr = mtof(m), by = !!str && MX.past !== false;
    if (rec) {                                                                 // 2026-12-04 · a real plucked string (guitar, harp, pizzicato) when the style has one loaded
      const sg = ac.createGain(); sg.gain.value = 1;
      const es = ac.createGain(); es.gain.value = 0.3;
      sg.connect(panTo(pan, !!str)); sg.connect(es); es.connect(by ? c.sendB : c.send);
      const tn = toneOf(inst, fr, v);
      /* (2026-12-12: the recording is faded out by dur + 0.45 s, where the microphone's mark below ends: suppress() adds 0.15 s to what
         it is given. The fade was 0.22 s and ran 20 ms past the mark. The mark itself is not moved: its length is the length the
         arranger plans the note's ring with, and scripts/verify-band-notes.mjs holds the two equal.) */
      playSample(ac, sg, inst, m, when, dur + 0.25, v * (PLUCK_K[inst] || 2) * tn.mk, { attack: 0.002, release: 0.2, trim: true, shelf: tn.shelf });
      suppress(fr, when, dur + 0.3, 3);
      return;
    }
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(v, when + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    const s = ac.createGain(); s.gain.value = 0.42;
    g.connect(panTo(pan, !!str)); g.connect(s); s.connect(by ? c.sendB : c.send);
    const a = ac.createOscillator(), b = ac.createOscillator(), bg = ac.createGain();
    a.type = "triangle"; a.frequency.value = fr; b.type = "sine"; b.frequency.value = fr * 2; bg.gain.value = 0.35;
    a.connect(g); b.connect(bg); bg.connect(g);
    a.start(when); b.start(when); a.stop(when + dur + 0.03); b.stop(when + dur + 0.03);
    suppress(fr, when, dur + 0.3, 2);
  }

  /* ── the orchestra's other instruments (owner, 2026-10-10: "add strings, winds, more variety so the backing is beautiful and
     practising feels real"). All of them are built from the same oscillators and bus as the rest of the band, all of them call
     suppress() so the mic never hears them as the player's note, and each sits in the stereo field by what it is. They only
     play for a style that names them (BAND_STYLES.extra); every other song keeps the band it always had.
     flute / oboe: a breathy sine-and-triangle line with a delayed vibrato and a puff of air at the start
     sax: a reedy saw through a moving filter with a wide vibrato
     horn: a warm, slow-attack brass pad that sits below the tune
     harp: the chord rolled upward, each string a hair after the last
     strum: a guitar strum, the strings struck from the bass up in a few milliseconds
     vibes: a struck metal bar that rings into the echo ── */
  // a hair of human timing on the extra instruments (deterministic per beat, so the same song always plays the same)
  const hum = (beat, k) => { const x = Math.sin(beat * 12.9898 + k * 78.233) * 43758.5453; return ((x - Math.floor(x)) - 0.5) * 0.014; };
  /* (2026-12-12: the flute is the recorded flute in every song and the oboe is a recorded oboe (it was a triangle oscillator in every
     song): each with the player's own vibrato and breath, so the LFO and the puff of noise below belong to the synthesised voice only) */
  function windLine(when, m, dur, v, kind) {
    const rich = kind === "oboe" ? 0.55 : 0.3, inst = kind === "flute" ? FLUTE : kind === "oboe" ? OBOE : null;
    section(when, [m], dur, { sample: inst, past: true, v: v * 0.9, type: "triangle", attack: kind === "flute" ? 0.07 : 0.05, release: 0.25, cutoff: kind === "oboe" ? 3200 : 4200, q: 0.5, detune: 0, vib: { rate: 5.4, depth: kind === "flute" ? 14 : 11, delay: 0.3 }, shimmer: [[2, rich]], shimmerType: "sine", partials: 3, echo: 0.2, pan: "w" });
    if (kit && inst && sampleReady(inst) && inReach(inst, m)) return;
    // the breath: a quick burst of air above the pitch at the start (noise, so the pitch detector rejects it)
    try {
      noiseHit(when, 0.012 * v / 0.05, "bandpass", Math.min(8000, mtof(m) * 3), 1.4, 0.07);
    } catch (e) {}
  }
  function saxLine(when, m, dur, v) {
    section(when, [m], dur, { v: v * 0.8, type: "sawtooth", attack: 0.04, release: 0.2, cutoff: 1800, cutoff2: 2800, sweep: 0.3, q: 1.4, detune: 3, vib: { rate: 5.8, depth: 18, delay: 0.22 }, partials: 4, echo: 0.14, pan: "w" });
  }
  /* (2026-12-12: a recorded French horn, behind a corner of 2.6 kHz and with no sweep; the sawtooth pair behind 1-1.5 kHz is what
     plays until it is loaded. The callers keep its notes at or under HORN_TOP: the horn's loud layer was not recorded higher.) */
  function hornPad(when, midis, dur, v) {
    section(when, midis, dur, { sample: HORN, past: true, cutoffRec: 2600, v: v * 0.8, type: "sawtooth", attack: 0.16, release: 0.4, cutoff: 1000, cutoff2: 1500, sweep: 0.5, q: 0.7, detune: 4, partials: 3, echo: 0.12, pan: "e" });
  }
  function harpRoll(when, midis, beatSec, v) {
    midis.forEach((m, k) => pluck(when + k * 0.065, m, beatSec * 1.7, v * (1 - k * 0.06), "h", HARP));
  }
  function strumChord(when, midis, beatSec, v, up = false) {
    const seq = up ? midis.slice().reverse() : midis;
    seq.forEach((m, k) => pluck(when + k * 0.024, m, beatSec * 1.1, v * (up ? 0.8 : 1), "h", "acoustic_guitar_nylon"));
  }
  /* 2026-12-04 · the electric piano (and, for the bossa comping, the nylon guitar): a chord of sampled notes when the instrument is loaded,
     and a soft bell-like synthesised chord (a sine and its octave through a closing filter) when it is not. `stab`: a short comping chord. */
  function keys(when, midis, dur, v, inst, pan = "l", stab = false) {
    const { ac } = audioBus(), c = node();
    if (kit && inst && sampleReady(inst) && midis.every((m) => inReach(inst, m))) {
      if (labRec) labRec("keys", [when, midis.slice(), dur, v, inst, pan, stab]);
      const sg = ac.createGain(); sg.gain.value = 1;
      const es = ac.createGain(); es.gain.value = stab ? 0.12 : 0.2;
      sg.connect(panTo(pan)); sg.connect(es); es.connect(c.send);
      midis.forEach((m, k) => {
        const tn = toneOf(inst, mtof(m), stab ? v * 2.5 : v);   // (a comping stab is booked at a fraction of a held chord's loudness: it is not a softer touch)
        playSample(ac, sg, inst, m, when + (stab ? 0 : k * 0.012), dur, v * (PLUCK_K[inst] || 2) * (stab ? STAB_K : 1) * tn.mk, { attack: 0.003, release: stab ? 0.08 : 0.3, trim: true, shelf: tn.shelf });
        suppress(mtof(m), when, dur + 0.3, 3);
      });
      return;
    }
    section(when, midis, dur, { v: v * 0.85, type: "sine", attack: 0.005, release: stab ? 0.08 : Math.min(0.5, dur * 0.6), cutoff: 2600, cutoff2: 1200, sweep: stab ? 0.12 : 0.5, q: 0.5, detune: 3, shimmer: [[2, 0.22]], shimmerType: "sine", partials: 3, echo: stab ? 0.1 : 0.2, pan });
  }
  function vibesNote(when, m, dur, v) {
    section(when, [m], Math.min(dur, 1.4), { v: v * 1.0, type: "sine", attack: 0.004, release: 0.9, cutoff: 6000, q: 0.4, detune: 0, shimmer: [[4, 0.18]], shimmerType: "sine", echo: 0.4, partials: 3, pan: "v" });
  }

  /* 2026-12-10 · two voices of the mood devices. grand: one low piano note with the pedal down (the sampled grand the player's own piano
     uses, let ring). timp: one timpani stroke from one of two recorded takes (the
     roll alternates them, so it is never the same recording twice in a row), or the synthesised drum the band always had. Both are
     pitched sounds and both blacklist their pitch for the mic like every other voice. */
  function grand(when, m, dur, v) {
    const { ac } = audioBus(), c = node(), inst = "acoustic_grand_piano";
    if (sampleReady(inst) && inReach(inst, m)) {
      if (labRec) labRec("grand", [when, m, dur, v]);
      const sg = ac.createGain(); sg.gain.value = 1;
      const es = ac.createGain(); es.gain.value = 0.15;
      sg.connect(panTo("c")); sg.connect(es); es.connect(c.send);
      const tn = toneOf(inst, mtof(m), v);
      playSample(ac, sg, inst, m, when, Math.min(4.5, dur), v * PLUCK_K[inst] * tn.mk, { attack: 0.004, release: 0.7, trim: true, lp: 2600, shelf: tn.shelf });
      suppress(mtof(m), when, Math.min(4.5, dur) + 0.7, 4);
      return;
    }
    if (!sampleReady(inst)) {
      loadBandSamples(ac, [inst]).then(ok => {
        if (ok && when >= ac.currentTime) grand(when, m, dur, v);
      }).catch(() => {});
    }
  }
  function timp(when, m, v, take) {
    if (labRec) labRec("timp", [when, m, v, take]);
    const { ac } = audioBus(), inst = take % 2 ? "timpani_rr" : "timpani";
    if (sampleReady(inst) && inReach(inst, m)) {
      const tn = toneOf(inst, mtof(m), v);
      /* (2026-12-12: held for 1.2 s and faded over 0.5 s, so the stroke is over at 1.7 s, inside the microphone's mark below (1.75 s).
         It was held 1.5 s and ran to 2 s, a quarter of a second past the mark, at a gain that has since gone up 18 dB (PLUCK_K). A
         timpani stroke is 20 dB under its level 0.75 s after it is struck (verify-band-sampled.mjs `voices`), so the shorter hold takes
         away nothing that was heard. The mark is not moved: the arranger plans with its length.) */
      playSample(ac, node().pit, inst, m, when, 1.2, v * 0.05 * PLUCK_K[inst] * tn.mk, { attack: 0.002, release: 0.5, trim: true, lp: v < 0.6 ? 900 + 5000 * v : 0, shelf: tn.shelf });   // (the low-pass alone moved nothing that could be measured: a timpani has almost nothing above 900 Hz; the shelf sits just over its principal tone)
      suppress(mtof(m), when, 1.6, 3);
      return true;
    }
    tom(when, 72, 0.75 * v);
    return false;
  }
  if (LAB) LAB.voices = { section, bass, pluck, keys, grand, timp, shot, proKick, proSnare, proClap, proHat, proRide, proCrash, proTom, proRim, metal, noiseHit };
  /* the chord stacked upward with its seventh on top instead of the doubled root, when it has one (a rolled or strummed chord) */
  function stack7(c, oct) {
    const st = stack(c, oct);
    if (kit && c.pcs[3] != null) st[3] = st[0] + ((c.pcs[3] - c.root + 12) % 12);
    return st;
  }
  /* 2026-12-04 · the last chord in the style's own colour, rolled upward and left to ring: a harp for the styles that have one, a
     strummed guitar for the plucked ones, the electric piano; the harpsichord and the organ already play the last chord as the style's lead, and the strings styles let their pad speak. */
  function endRing(when, c, beatSec, A, entry) {
    /* (the notes the tune's last note leaves free: all of them, unless the tune ends on a note outside the chord; each is asked for
       the whole of what it sounds for: its place in the roll, its length and its ring) */
    const at = entry.beat + (entry.off || 0), ex = kit.extra || [];
    const ring = (ms, beats, roll, play) => {
      const span = beats + (RING + roll * Math.max(0, ms.length - 1)) / beatSec, ok = ms.filter((m) => clean(m, at, span, TOL, "end"));
      ok.forEach((m, k) => { play(m, k); note(entry, m, "chord", k * roll / beatSec, beats + RING / beatSec, "!"); });
    };
    if (kit.lead === "epiano") {
      const ep = stack(c, 3).slice(1).concat(stack(c, 4).slice(0, 2)), may = keysMay("electric_piano_1");
      const ok = ep.filter((m) => clean(m, at, 4 + (may.ring + may.roll * (ep.length - 1)) / beatSec, TOL, "end"));
      if (ok.length) { const did = keysDo("electric_piano_1", ok); keys(when, ok, beatSec * 4, 0.036 * A, "electric_piano_1", "l"); ok.forEach((m, k) => note(entry, m, "chord", k * did.roll / beatSec, 4 + did.ring / beatSec, "!")); }
    }
    else if (ex.includes("harp")) ring([...stack(c, 4), ...stack(c, 5).slice(1)].filter((m) => m <= HARP_TOP), 3, 0.07, (m, k) => pluck(when + k * 0.07, m, beatSec * 3, 0.04 * A * (0.8 + 0.04 * k), "h", HARP));
    else if (kit.lead === "pluck") ring(stack(c, 4), 3, 0.03, (m, k) => pluck(when + k * 0.03, m, beatSec * 3, 0.045 * A, "h", "acoustic_guitar_nylon"));
  }

  /* Book every half-beat from where we are up to LOOKAHEAD ahead.
     songTime = the song clock now; toAudio(t) = the audio time of song
     time t. Beat k (from the first note) is at song time lead + k·spb.
     Nothing before song time minSong plays (a practice pass's count-in). */
  function pump(songTime, toAudio, tempo, minSong = 0) {
    try { const { ac: gac } = audioBus(); if (!grid) grid = { song: 0, at: 0, toAudio, tempo }; grid.song = songTime; grid.at = gac.currentTime; grid.toAudio = toAudio; grid.tempo = tempo; } catch (e) {}   // one object for the whole run: pump runs every 60 ms and every frame
    if (!level || _sfxMuted) { nextHalf = null; return; }
    const { ac } = audioBus();
    if (chain && Math.abs(tempo - lastTempo) > 0.005) {        // the echo keeps to the beat when a drill changes the tempo
      lastTempo = tempo;
      for (const d of [chain.delay, chain.delayB]) d.delayTime.setTargetAtTime(Math.min(1.1, 0.75 * spb / tempo), ac.currentTime, 0.05);
    }
    // Fever begins: the screen reacts at once, the band takes the drop on the next bar line (play(), P07)
    wasFever = !!(state.fever && state.pitched && !state.soft);
    /* P03 · the count-in leads into the song: on its last beat a riser climbs into the first downbeat (and, for a band with a kit,
       a quiet flam), and the pitched voices come in through a filter that opens over the first two bars. The riser is noise and
       is booked for a pianist too, at half the level; the filter and the flam only for a full band. */
    if (!introDone && minSong <= 0 && lead > 0) {
      const tb = toAudio(lead - spb), te = toAudio(lead);
      if (tb - ac.currentTime <= LOOKAHEAD && te - ac.currentTime > 0.06) {
        introDone = true;
        const t0 = Math.max(tb, ac.currentTime);
        riser(t0, te - t0, state.soft ? 0.045 : 0.09);
        if (state.pitched && !state.soft) {
          if (kit && kit.drums === "none") { /* a Baroque or Impressionist piece has no drums to flam */ }
          else if (kit && kit.drums === "timpani") tom(Math.max(t0, te - 0.05), 110, 0.5);
          else snare(Math.max(t0, te - 0.045), 0.3);
          for (const b of node().pits) { const f = b.arr.frequency; f.cancelScheduledValues(te); f.setValueAtTime(1100, te); f.exponentialRampToValueAtTime(20000, te + 2 * bpb * spb / tempo); }
        }
      }
    }
    let h = nextHalf;
    if (h == null) h = Math.ceil(((songTime - lead) / spb) * 2 - 1e-6);
    for (let guard = 0; guard < 32; guard++) {
      const beat = h / 2, st = lead + beat * spb;
      const when = toAudio(st);
      if (when > ac.currentTime + LOOKAHEAD) break;
      if (beat > endBeat + 0.01) { h++; continue; }
      if (beat >= 0 && st >= minSong - 1e-3 && when >= ac.currentTime - 0.02) {
        try { play(beat, Math.max(when, ac.currentTime), spb / tempo); } catch (e) { /* one beat that throws is a beat the band skips: it must not stop the pump advancing (nextHalf), or the same beats would be booked again every 60 ms, nor reach the run */ }
      }
      h++;
    }
    nextHalf = h;
  }
  function play(beat, when, beatSec) {
    const pos = ((((beat - pickup) % bpb) + bpb) % bpb);
    const onBeat = Math.abs(pos - Math.round(pos)) < 1e-6;
    const p = Math.round(pos);
    const bar = Math.floor((beat - pickup) / bpb + 1e-6);
    const full = state.pitched && !state.soft;
    const c = chordAt(beat);
    /* 2026-12-12 · the recorded string parts come in ON A BAR LINE. The first beat the band plays in full asks each set once: there
       (its part plays from this beat, like every other voice), or not (its part rests). A set that arrives while the song runs is
       let in on the next first beat of a bar, never in the middle of one. */
    if (kit && full) for (const set of [STR, TREM, PIZZ[0], PIZZ[1]]) {
      if (came[set] == null) came[set] = sampleReady(set);
      else if (!came[set] && pos < 1e-6 && sampleReady(set)) came[set] = true;
    }
    /* after the ending nothing is booked: the last chord rings (a pianist on the microphone keeps the soft drums to the end, as before) */
    if (full && FINH != null && beat > FINH + 1e-6) { log.push({ beat, when, drum: "", pos, parts: "", extras: "", notes: [], lvl, bar, mood: "" }); if (log.length > 400) log.shift(); return; }
    /* 2026-12-10 · `mood`: the device set, for a beat the band plays in full (null for a pianist on the microphone and for a song with
       none). Its `drums` decides how much kit there is (lever: loudness): "light" and "brush" turn it down, "brush" plays the soft kit
       with a brushed backbeat, "none" and "heart" leave only a quiet tick (and "heart" adds a low two-part pulse, below). */
    const mood = full ? MD : null, mDr = mood ? mood.drums : "full";
    const dv = (state.soft ? 0.5 : 1) * (mDr === "light" ? 0.8 : mDr === "brush" ? 0.62 : mDr === "none" ? 0.7 : mDr === "heart" ? 0.5 : 1);
    const kitdrums = !kit ? "rock" : (mDr === "none" || mDr === "heart") ? "none" : (mDr === "brush" && kit.drums !== "none" && kit.drums !== "timpani") ? "soft" : kit.drums;
    const hasKit = !!kit && kit.drums !== "none" && kit.drums !== "timpani";      // a style with a drum kit: the only place hand percussion belongs
    /* 2026-12-04 · the produced kit, the swing and the human touch, for a styled song only. `hi` is the half-beat's own number: everything
       "human" below is a function of it, so the same song books the same thing every time. hV: a velocity near 1; hT: a few ms late, never
       early (a note booked in the past would be played at once, out of time). An off-beat eighth of a swung style is late by the swing. */
    pro = !!kit && full && MX.pro !== false;      // (opts.mix.pro = false: the offline lab renders a styled band with the old drum voices, to measure the new ones against)
    const hi = Math.round(beat * 2);
    const sw = kit && SW > 0.5 && !onBeat ? SW - 0.5 : 0;      // how late (beats) this half-beat is played: the swing
    if (sw) when += sw * beatSec;
    /* 2026-12-11 · the human touch belongs to the song, and the downbeat is firm. `hk`: the half-beat's number moved by the song's own
       (SEED), so the accents and the few milliseconds of lateness are this song's and no other's; on the first beat of a bar nothing is
       late and nothing is soft (hV 1.00-1.06, hT 0): the bar line is where the player takes the time from, and where the kick and the
       bass must land together. A pianist on the microphone keeps the old numbers exactly (`full` is false there). */
    const hk = full ? hi + SEED : hi, firm = full && onBeat && p === 0;
    const hV = (k) => (kit ? (firm ? 1 + 0.06 * hsh(hk, k) : 0.9 + 0.2 * hsh(hk, k)) : 1);
    const hT = (k, ms) => (kit && !firm ? ms * 0.001 * hsh(hk, k + 40) : 0);
    /* (2026-12-11 · the same touch for the kits that had none: the waltz, the march, the hand-clap kit and the tick of a style without
       drums, 925 of the 1,377 songs, were struck at one velocity on the exact grid. gV / gT: for a band that plays in full only, so a
       pianist on the microphone hears the drums as they were.) */
    const gV = (k) => (full ? hV(k) : 1), gT = (k, ms) => (full ? hT(k, ms) : 0);
    /* the bar's number on the band's phrase grid (PO), and its place in a two-bar pattern. A pianist on the microphone keeps the count
       from the first bar: nothing of this round changes the soft drums that player hears (scripts/verify-band-notes.mjs pins them). */
    const pb = full ? pbOf(bar) : bar, pb2 = ((pb % 2) + 2) % 2;
    /* ── P02 · P08 · which layers play. The combo says which layer the player has earned (3: bass and chords, 8: strings), but the
       band does not switch on in the middle of a bar: a layer waits for the next bar line, and the last two beats before it carry a
       riser and a pickup, so the new layer lands on the downbeat like a produced build. Leaving is the other way round: a miss is
       heard at once. And it is not all-or-nothing — `recent` (how the last ten judgements went, 0..1) decides how far the band
       falls: one slip in a good run only thins it (the strings stay), a second one takes the strings, a run of them leaves the
       drums, and the layers earn their way back by the combo as before. A caller that passes no `recent` gets the plain combo. */
    const first = full && lvl < 0;
    const wantLv = state.combo >= 8 ? 2 : state.combo >= 3 ? 1 : 0;
    let leadIn = false;
    if (full) {
      if (first) lvl = wantLv;                                  // the first beat: whatever the player already has, with no ceremony
      else if (wantLv > lvl) {
        if (pendBar < 0) { pendBar = bar + 1; leadIn = true; }
        if (bar >= pendBar) { lvl = wantLv; pendBar = -1; leadIn = false; }
      } else {
        pendBar = -1;
        if (wantLv < lvl) {
          const r = state.recent, cap = r == null ? -1 : r >= 0.7 ? 2 : r >= 0.45 ? 1 : 0;
          lvl = cap < 0 ? wantLv : Math.max(wantLv, Math.min(lvl, cap));
        }
      }
    }
    const L1 = full && lvl >= 1, L2 = full && lvl >= 2;
    /* ── P07 · Fever on the grid. The screen says FEVER the moment the flag flips, but the band takes the drop on the next bar line:
       a riser and a filter closing over the pitched voices until then, and on the line the filter snaps open, the crash lands and
       the Fever layers (brass, arpeggio, clap, the extra hats) enter together. Mega gets a smaller version: the beat before its bar
       line the kick and the snare drop out. Leaving Fever is immediate. */
    let dropNow = false, preDrop = false, megaNow = false;
    if (full && state.fever) {
      if (!feverOn && feverDrop < 0) { if (first) feverOn = true; else { feverDrop = pickup + (bar + 1) * bpb; preDrop = !feverRiser; feverRiser = true; } }
      if (!feverOn && feverDrop >= 0 && beat >= feverDrop - 1e-6) { feverOn = true; feverDrop = -1; dropNow = true; }
    } else if (feverOn || feverDrop >= 0) {
      feverOn = false; feverDrop = -1; feverRiser = false; megaOn = false; megaDrop = -1;
      if (chain) for (const b of chain.pits) { const f = b.arr.frequency; f.cancelScheduledValues(when); f.setValueAtTime(20000, when); }
    }
    exLevel(when, !full ? 0.2 : feverOn ? 1 : lvl >= 2 ? 0.6 : lvl >= 1 ? 0.3 : 0.2);
    if (feverOn && state.mega) {
      if (!megaOn && megaDrop < 0) { if (first) megaOn = true; else megaDrop = pickup + (bar + 1) * bpb; }
      if (!megaOn && megaDrop >= 0 && beat >= megaDrop - 1e-6) { megaOn = true; megaDrop = -1; megaNow = true; }
    } else { megaOn = false; megaDrop = -1; }
    const fever = full && feverOn, mega = fever && megaOn;
    const megaPre = fever && !megaOn && megaDrop >= 0 && beat >= megaDrop - 1 - 1e-6;
    /* ── P10 · the form. Eight bars of verse, eight of chorus (the second voice moves up, the off-beat hats open), and the last bar
       of every sixteen is a break: the kick and the snare leave on its last beat, a riser climbs, the voices other than the
       pad and the first bass note rest, and the next downbeat lands harder. All of it from the bar number. */
    const chorus = Math.floor(pb / 8) % 2 === 1;
    const brk = full && pb % 16 === 15 && bar < lastBar - 1;
    /* 2026-12-10 · the build bar: the last bar of every phrase (lever: expectation). `hushNow`: a "hush" build empties its second half. */
    const q8 = ((pb % PH) + PH) % PH, lastSec = lastBar >= 2 * PH && bar >= lastBar - PH;
    const buildBar = !!mood && q8 === PH - 1 && bar > 0 && bar < lastBar - 1 && !brk;
    const hushNow = buildBar && mood.build === "hush" && pos >= bpb / 2 - 1e-6;
    const relNow = !!mood && (pb >= PH || (pb === 0 && PO >= 2)) && q8 === 0 && pos < 1e-6 && bar < lastBar;
    const dropout = megaPre || (brk && pos >= bpb - 1 - 1e-6) || hushNow;
    /* M7 · the shape of the song, applied to every voice — and whether the
       player's own note is sounding here, which decides how high the band is
       allowed to reach. */
    const A = arcAt(bar, p, onBeat, pb);
    /* 2026-12-10 · the phrase's loudness for this half-beat, on the gain after the compressor: it glides there (a crescendo is a line, not
       steps), and the downbeat a build lands on arrives at once (the release is sudden on purpose: lever "loudness and sudden change") */
    if (MD) {
      const mg = node().mdG;
      if (mg) { const gv = mood ? moodDyn(bar, pos) : 1; mg.gain.setTargetAtTime(gv, when, relNow ? 0.008 : Math.min(0.12, beatSec * 0.2)); }      // (the release arrives in about 25 ms: sudden to the ear, and no step for a held pad to click on)
    }
    const melHere = melBusy(beat);
    // ── M1 · M2 · M4 · the drums follow the song's metre and its style.
    //    A waltz has no snare (ONE-two-three is carried by the bass and the
    //    chords), a march is all snare, a kit we do not have keeps a soft tick
    //    so the player never loses the beat, and a slow piece drops the
    //    off-beat hats instead of hurrying them along.
    const kickF = dropout ? () => {} : kick, snareF = dropout ? () => {} : snare, clapF = dropout ? () => {} : clap;
    let drum = "";
    if (on("drums")) if (onBeat) {
      if (kitdrums === "none") { hat(when + gT(1, 4), 0.34 * dv * A * gV(1), false); drum = "tick"; }
      else if (waltz) { if (p === 0) { kickF(when, 0.85 * dv * A * gV(1)); drum = "kick"; } else { hat(when + gT(1, 4), 0.3 * dv * A * gV(1), false); drum = "tick"; } }
      else if (march) { snareF(when + gT(1, 3), (p === 0 ? 1 : 0.62) * dv * A * gV(1)); drum = "snare"; }
      else if (kitdrums === "clap") {
        if (p === 0 || p === 2) { kickF(when + gT(1, 3), dv * A * gV(1)); drum = "kick"; } else { clapF(when + gT(3, 5), 0.9 * dv * A * gV(3)); drum = "clap"; }
      }
      else if (kitdrums === "ride") {
        /* the jazz ride pattern (2026-12-04): the cymbal on every beat, its skip note on the swung eighth after 2 and 4 (below), and the
           foot closing the hi-hat on 2 and 4. Before this the ride kit also ticked a hat on every eighth, which is a rock pattern. */
        ride(when + hT(1, 4), dv * A * (p === 0 ? 1.1 : 0.8) * hV(1)); drum = "ride";
        if (bpb === 4 && (p === 1 || p === 3)) hat(when + hT(2, 3), 0.55 * dv * A, false);
      }
      else if (kitdrums === "timpani") { tom(when, 72, 0.7 * dv * A * hV(1)); drum = "timp"; }
      else if (kitdrums === "bossa") {
        /* bossa nova (2026-12-04): the kick on 1 and 3, the side stick playing the clave (the off-beats are below), even eighths on the hat */
        if (p === 0 || p === 2) { kickF(when, (p === 0 ? 0.85 : 0.7) * dv * A * hV(1)); drum = "kick"; }
        else drum = "hat";
        if (bpb === 4 && !dropout && (pb2 === 0 ? (p === 0 || p === 3) : p === 1)) rim(when + hT(3, 4), 0.75 * dv * A * hV(3));
      }
      else if (kitdrums === "soft") {
        if (p === 0) { kickF(when, 0.72 * dv * A * hV(1)); drum = "kick"; }
        else if (kit.back === "rim" && L1 && bpb === 4 && p === 2) { kickF(when + hT(1, 3), 0.56 * dv * A * hV(1)); drum = "kick"; }   // the second kick, once the bass is in
        else { hat(when + hT(1, 4), 0.6 * dv * A * hV(1), false); drum = "hat"; }
        /* the backbeat of a soul or gospel ballad is a side stick on 2 and 4, a little behind the beat, once the bass is in */
        if (kit.back === "rim" && L1 && !dropout && bpb === 4 && (p === 1 || p === 3)) rim(when + 0.004 + hT(3, 6), 0.8 * dv * A * hV(3));
      }
      else if (p === 0 || p === 2) { kickF(when, dv * A); drum = "kick"; }
      else { snareF(when, dv * A); drum = "snare"; if (fever && !dropout) clap(when, 0.8 * A); }
      if (dropout && (drum === "kick" || drum === "snare" || drum === "clap")) drum = "";
    }
    if (on("drums")) {
      if (kitdrums === "ride") {
        if (!onBeat && !waltz && !march && (bpb !== 4 || Math.abs(pos - 1.5) < 1e-6 || Math.abs(pos - 3.5) < 1e-6)) { ride(when + hT(1, 4), 0.58 * dv * A * hV(1)); drum = "ride"; }      // the skip note
      }
      else if (kitdrums === "bossa" && !waltz && !march) {
        hat(when + hT(1, 3), (onBeat ? 0.7 : 0.5) * dv * A * hV(2), false); if (!onBeat) drum = "hat";
        if (!onBeat && bpb === 4 && !dropout && Math.abs(pos - (pb2 === 0 ? 1.5 : 2.5)) < 1e-6) rim(when + hT(3, 4), 0.7 * dv * A * hV(3));                 // the clave's off-beats: the "and" of 2, then the "and" of 3
      }
      else if (kitdrums !== "none" && !waltz && !march) { hat(when + (onBeat ? 0 : hT(1, 5)), (onBeat ? 1 : L2 ? 0.75 : 0.7) * dv * A * hV(2), !onBeat && L2 && (chorus || fever)); if (!onBeat) drum = "hat"; }   // open hats on the off-beats from combo 8, in the chorus and in Fever
      else if (kitdrums === "none" && !onBeat && fast && fever) { hat(when, 0.4 * dv * A, false); drum = "hat"; }
      if (mega) { hat(when + beatSec * 0.25, 0.5 * A, false); if (!drum) drum = "hat"; }      // sixteenths
    }
    /* a ghost note (2026-12-04): a very soft snare on the last sixteenth of some beats of a soul / gospel groove, chosen by the half-beat's number */
    if (on("drums") && kit && kit.back === "rim" && L2 && !dropout && !waltz && !march && !onBeat && hsh(hk, 9) > 0.62) snare(when + beatSec * 0.25, 0.16 * A);
    /* ── 2026-12-10 · the mood's own percussion (unpitched, so the pitch detector rejects all of it) ──
       heart   a low "lub-dub" on the strong beats instead of a kit: the pulse of a tense piece (lever: a steady low pulse, register)
       brush   a brushed stroke on the weak beats of the soft kit (lever: articulation, loudness)
       tamb / shaker / clap   hand percussion once the first layer is earned, more of it in the chorus and the last section
               (lever: groove: a steady pulse with a moderate amount of off-beat accent) */
    let mt = "";
    if (mood && on("drums")) {
      if (mDr === "heart" && onBeat && !hushNow && (p === 0 || (bpb === 4 && p === 2))) {
        thump(when, "sine", 64, 42, 0.12, 0.3 * A, 0.24); thump(when + Math.min(0.3, beatSec * 0.42), "sine", 58, 40, 0.1, 0.2 * A, 0.2); mt += "H";
      }
      if (mDr === "brush" && kitdrums === "soft" && onBeat && p !== 0 && !(bpb === 4 && p === 2) && !dropout) { sweep(when, beatSec * 0.45, 0.04 * A, "bandpass", 2400, 5200); mt += "B"; }
      if (hasKit && lvl >= 1 && !dropout && mood.perc.length) {
        const busy = chorus || lastSec;
        if (mood.perc.includes("tamb") && (onBeat ? (bpb === 3 ? p > 0 : p % 2 === 1) : busy && !fast)) {
          const tv = (onBeat ? 0.62 : 0.42) * A * hV(12);
          if (!shot(54, when + hT(12, 4), tv, 0.25)) { metal(when, 0.1 * tv, 0.07, 6500, 2.3); noiseHit(when, 0.05 * tv, "highpass", 8000, 0.7, 0.05); }
          mt += "T";
        }
        if (mood.perc.includes("shaker") && !(fast && !onBeat)) { noiseHit(when + hT(13, 5), (onBeat ? 0.05 : 0.085) * A * hV(13), "highpass", 6200, 0.8, 0.05); mt += "S"; }
        if (mood.perc.includes("clap") && lvl >= 2 && busy && onBeat && bpb === 4 && (p === 1 || p === 3) && kit.drums !== "clap") { clap(when + 0.006, 0.55 * A); mt += "C"; }
      } else if (!hasKit && lvl >= 1 && !dropout && mood.perc.length) {
        /* 2026-12-11 · the styles with no drum kit (Baroque, carols and impressionism: none; classical: timpani) had no hand percussion at
           all, so their joyful, playful and triumphant songs, 147 of the 369 there are, were the old band with one note
           more in the pad. They get the percussion their own music has: a tambourine on the weak beats (the tambourin of a Baroque
           dance, the jingles of a carol, the "Turkish" percussion of a classical march or rondo), lighter than beside a kit and
           never on the off-beats; and, where a kit style shakes a shaker, a triangle: one stroke on the last beat of the bar and,
           in the fuller sections, one on the off-beat before it. No hand claps: they belong beside a kit. Like the kit's own
           percussion all of it is noise above 6 kHz, which the pitch detector's low-pass never lets through. */
        const busy = chorus || lastSec;
        if (mood.perc.includes("tamb") && onBeat && (bpb === 3 ? p > 0 : p % 2 === 1)) {
          const tv = 0.46 * A * hV(12);
          if (!shot(54, when + hT(12, 4), tv, 0.25)) { metal(when, 0.1 * tv, 0.07, 6500, 2.3); noiseHit(when, 0.05 * tv, "highpass", 8000, 0.7, 0.05); }
          mt += "T";
        }
        if (mood.perc.includes("shaker") && (onBeat ? p === bpb - 1 : busy && !fast && Math.abs(pos - (bpb - 1.5)) < 1e-6)) {
          const gv = (onBeat ? 0.5 : 0.34) * A * hV(13);
          metal(when + hT(13, 4), 0.07 * gv, 0.24, 7000, 2.9); noiseHit(when, 0.02 * gv, "highpass", 9000, 0.7, 0.03);
          mt += "S";
        }
      }
    }
    const entry = { beat, when, drum, pos, parts: "", extras: "", notes: [], lvl, bar, mood: mt };   // parts: the pitched layers; extras: crash and toms; notes: [midi, role] of every pitched note; mood: the mood devices booked on this beat (one letter each)
    if (sw) (entry as any).off = sw;                       // (the beats this entry's notes start after its own beat: the swing, and for the ending the tune's last note)
    log.push(entry);
    if (log.length > 400) log.shift();
    if (!full || !c) return;
    /* 2026-12-10 · laid back (lever: articulation): the pitched voices of a tender or sad song sit a few milliseconds behind the drums' beat.
       Later, never earlier: a note booked in the past would be played at once, out of time. */
    if (mood && LATE) when += LATE;
    const chordStart = Math.abs(beat - c.at) < 1e-6;
    const last = c === bars[bars.length - 1];
    /* 2026-12-04 · a styled song ends on its last chord whatever the combo (a beginner who never built one used to get no ending at all);
       `big`: the player has earned the full finale. The default band keeps its rule: no finale under a combo of 3. */
    const big = L1;
    const finale = FINH != null ? Math.abs(beat - FINH) < 1e-6 : chordStart && last && (L1 || !!kit) && bars.length > 1;
    const lastC = bars[bars.length - 1];
    /* the ending is struck on the tune's last note, which may fall a sixteenth after this half-beat: everything pitched on this beat IS the ending */
    if (finale && FIN != null && (sw || FIN > FINH + 1e-6)) { (entry as any).off = FIN - FINH; when += (FIN - FINH - sw) * beatSec; }      // (not the swung off-beat: the note itself)
    /* the beats of this chord the band plays: to the end of the song, and no further than the ending when that falls inside the chord */
    const clen = finale && FIN != null ? Math.max(1, Math.min(lastC.at + lastC.len, endBeat + 1) - FIN)
      : Math.min(FIN != null && FIN > c.at + 1e-6 && FIN < c.at + c.len - 1e-6 ? FIN - c.at : c.len, Math.max(1, endBeat - c.at + 1));
    /* ── the band listens (room / hear, above). at0: the beat this entry's notes start on.
       heard()     books a chord wanted for `secs` from `at` beats after it: `fn(notes, seconds later, seconds)` plays one group, and the
                   log takes each note with the span it really sounds for. A group the tune leaves alone is handed the caller's own
                   numbers, untouched. What a voice adds to the seconds it is handed belongs to the note, and the tune is asked about
                   all of it: `ring` (a plucked or struck note rings on: the 0.3 s the voice itself blacklists for the microphone)
                   and `roll` (the seconds between the strings of a rolled or strummed chord; `up`: struck from the top). `head`: a
                   note of a rhythm (a stab, a pluck) sounds on its own beat or not at all. A voice that may or may not be a
                   recording says what it really did (`fn` returns { ring, roll }).
       bassRoom()  where a bass note may sound, [note, beats later, beats]: the note itself, cut off before the tune gets there when a
                   beat of it is left (so a root still lands on its own beat); else one of `alts` (the chord's fifth, its third) for the
                   whole span; else the note once the tune has moved on; else null: the bass rests. */
    const at0 = beat + ((entry as any).off || 0);
    /* 2026-12-11 · a suspension is a fourth that sounds INSTEAD of the third. The pad held the fourth while the horn, the pizzicato and
       an answering instrument played the third beside it (90 such pairs in the shipped songs): a cluster, not a suspension. susOut:
       is this note the third the pad is holding back right now? */
    const susOut = (m, at = 0) => !!(vl.sus && at0 + at < vl.sus.until - 1e-6 && ((m % 12) + 12) % 12 === vl.sus.pc);
    const heard = (ms, at, secs, role, vc, fn, o: any = {}) => {
      const ring = o.ring || 0, roll = o.roll || 0, more = (ring + roll * Math.max(0, ms.length - 1)) / beatSec, len = secs / beatSec + more;
      let any = false;
      for (const [g, off, ln] of hear(ms, at0 + at, len, o.tol == null ? TOL : o.tol, o.min == null ? 0.75 : o.min, o.who || "", !!o.head)) {
        const whole = off === 0 && ln === len, nom = whole ? secs : (ln - more) * beatSec;
        if (!(nom >= Math.min(secs, 0.08))) continue;                    // (too little of it is left to be a note)
        /* (`o.rest`: a string part that is resting writes the same notes with plan(), and nothing sounds: see plan()) */
        const did = (o.rest ? null : fn(g, whole ? 0 : off * beatSec, nom)) || o, rg = did.ring || 0, rl = did.roll || 0;
        g.forEach((m, j) => (o.rest ? plan : note)(entry, m, typeof role === "function" ? role(m) : role, at + off + (o.up ? g.length - 1 - j : j) * rl / beatSec, (nom + rg) / beatSec, vc));
        if (!o.rest) any = true;
      }
      return any;
    };
    /* the timpani's note: the chord's root (F2 to E3), or its fifth where the tune would sit a semitone from the root (the two notes a
       pair of timpani is tuned to); null when neither is free: the stroke is then the unpitched drum */
    const timpNote = (strokes) => {
      const lenB = (strokes > 1 ? 0.25 : 0) + 1.6 / beatSec;      // (a stroke is blacklisted for 1.6 s: the drum rings)
      for (const pc of [c.root, pcOf3(c)[2]]) { let tm = 36 + (((pc % 12) + 12) % 12); if (tm < 41) tm += 12; if (clean(tm, at0, lenB, TOL, "timp")) return tm; }
      return null;
    };
    const bassRoom = (m, lenB, alts) => {
      if (!TUNE || !(lenB > TOL)) return [m, 0, lenB];
      const hd = room(m, at0, lenB, TOL, Math.min(1, lenB * 0.6), true, "bass");
      if (hd) return [m, 0, hd[1]];
      const alt = alts.find((x) => x !== m && clean(x, at0, lenB, TOL, "bass"));
      if (alt != null) return [alt, 0, lenB];
      const r = room(m, at0, lenB, TOL, 0.5, false, "bass");
      return r ? [m, r[0], r[1]] : null;
    };
    // ── P02 · a layer about to enter: a riser into the bar line over its last two beats, a pickup on its last half-beat
    if (pendBar >= 0 && bar + 1 === pendBar && kitdrums !== "none") {
      const left = bpb - pos;
      if ((leadIn && left <= 2.01) || (!leadIn && Math.abs(left - 2) < 1e-6)) {
        if (left * beatSec >= 0.25) riser(when, left * beatSec, 0.08);
        entry.extras += "r";
      }
      if (Math.abs(left - 0.5) < 1e-6) {
        if (waltz) rim(when, 0.9 * A);
        else if (kitdrums === "clap") clap(when, A);
        else if (kitdrums === "ride") { ride(when, 0.9 * A); noiseHit(when, 0.1 * A, "bandpass", 3800, 1, 0.09); }
        else if (kitdrums === "timpani") tom(when, 110, 0.7 * A);
        else snare(when, 0.65 * A);
        entry.extras += "u";
      }
    }
    // ── P07 · Fever's pre-drop and its drop
    if (preDrop) {
      const left = (feverDrop - beat) * beatSec;
      if (left >= 0.2) { riser(when, left, 0.1); entry.extras += "r"; }
      const fl = Math.min(beatSec, left * 0.9);
      if (fl > 0.06) for (const b of node().pits) { const f = b.arr.frequency; f.cancelScheduledValues(when); f.setValueAtTime(20000, when); f.exponentialRampToValueAtTime(700, when + fl); }
    }
    if (dropNow) {
      for (const b of node().pits) { const f = b.arr.frequency; f.cancelScheduledValues(when); f.setValueAtTime(20000, when); }
      crash(when, 0.9);
      if (drum === "kick") kick(when, 0.4 * A);
      entry.extras += "F";
    }
    if (megaPre && Math.abs(pos - (bpb - 0.5)) < 1e-6 && kitdrums !== "none") tom(when, 130, 0.6 * A);
    if (megaNow) { crash(when, 0.5); entry.extras += "M"; }
    // ── the opening: a crash on the first note of the song
    if (beat < 1e-6 && kitdrums !== "none") { crash(when, 0.55); entry.extras += "o"; }
    // ── P17 · the end of every fourth bar: the genre's own fill (a style the table does not name keeps the toms), then a crash on the bar after it
    if (L2 && kitdrums !== "none" && (((pb + 1) % 4) + 4) % 4 === 0 && !brk && !buildBar) {      // (a mood's build bar has its own roll: not both)
      const fk = !kit ? "tom" : march ? "roll" : waltz ? "rimtap" : (kit.fill || "tom");
      const fe = fillAt(fk, pos, when, beatSec, A);
      if (fe && !entry.extras.includes(fe)) entry.extras += fe;
    }
    if (L2 && kitdrums !== "none" && bar > 0 && pb >= 0 && pb % 4 === 0 && p === 0 && onBeat) { crash(when, pb % 16 === 0 ? 0.6 : 0.4); entry.extras += "k"; }
    // the break: a riser on its last beat, so the next downbeat hits harder
    if (brk && kitdrums !== "none" && Math.abs(pos - (bpb - 1)) < 1e-6) { riser(when, beatSec * 0.95, 0.07 * A); entry.extras += "z"; }
    /* ── 2026-12-10 · anticipation, then reward (lever: expectation). The last bar of every phrase BUILDS and the next downbeat RELEASES:
         snare  a roll in sixteenths over the last two beats that grows, with a riser         clap   claps that double on the last beat
         timp   a timpani roll on the chord's root (two recorded takes in turn)               swell  a cymbal-like swell
         hush   nothing is added: the band empties (hushNow) so the downbeat is the event
       and through the bar the pitched voices open from a closed filter (the "rising pad filter" of a pre-chorus), unless Fever owns
       that filter. On the downbeat: a crash and, for an energetic song, a low impact; moodDyn lifts the whole band `release` dB there. */
    if (buildBar) {
      const left = bpb - pos, pr = Math.max(0, Math.min(1, 1 - left / 2));
      const kd = kitdrums !== "none" || mood.build === "timp" || mood.build === "hush" ? mood.build : "swell";
      if (pos < 1e-6 && kd !== "hush" && !state.fever && feverDrop < 0) for (const b of node().pits) { const f = b.arr.frequency; f.cancelScheduledValues(when); f.setValueAtTime(1500, when); f.exponentialRampToValueAtTime(20000, when + bpb * beatSec * 0.97); }
      if (left <= 2 + 1e-6) {
        if (kd === "snare") { snare(when, (0.2 + 0.5 * pr) * A); snare(when + beatSec * 0.25, (0.26 + 0.5 * pr) * A); if (Math.abs(left - 2) < 1e-6 && 2 * beatSec >= 0.25) riser(when, 2 * beatSec, 0.07); }
        else if (kd === "clap") { if (onBeat || left <= 1 + 1e-6) clap(when, (0.55 + 0.3 * pr) * A); if (left <= 1 + 1e-6) clap(when + beatSec * 0.25, (0.6 + 0.3 * pr) * A); }
        else if (kd === "timp") {
          const tm = timpNote(2);
          if (tm == null) { tom(when, 72, 0.75 * (0.3 + 0.6 * pr) * A); tom(when + beatSec * 0.25, 72, 0.75 * (0.36 + 0.6 * pr) * A); }
          else {
            if (timp(when, tm, (0.3 + 0.6 * pr) * A, Math.round(beat * 2))) note(entry, tm, "chord", 0, 1.6 / beatSec, "t");
            if (timp(when + beatSec * 0.25, tm, (0.36 + 0.6 * pr) * A, Math.round(beat * 2) + 1)) note(entry, tm, "chord", 0.25, 1.6 / beatSec, "t");
          }
        }
        else if (kd === "swell" && Math.abs(left - 2) < 1e-6) sweep(when, 2 * beatSec, 0.045 * A, "highpass", 2500, 9000);
      }
      entry.mood += "U";
    }
    if (relNow) {
      if (kitdrums !== "none") {
        if (!entry.extras.includes("k")) crash(when, mDr === "brush" ? 0.22 : 0.45);
        if (M.arousal >= 0.5) thump(when, "sine", 95, 36, 0.3, 0.2 * A, 0.55);
      } else if (mood.build === "timp") { const tm = timpNote(1); if (tm == null) tom(when, 72, 0.75 * A); else if (timp(when, tm, A, 0)) note(entry, tm, "chord", 0, 1.6 / beatSec, "t"); }
      entry.mood += "X";
    }
    // ── bass. The default band: root, root, fifth, root on the beats (waltz: root, fifth, fifth), an octave bump on the off-beats in
    //    Fever and a step into the next root before a chord change. A style with a `bass` plays its own line (P17-style arranging):
    //    a walking line (jazz, blues, swing, baroque), boom-chick (folk, kids), a pedal (strings, carol, impressionism), the bossa
    //    pattern and a soul push. Every note is a chord tone, a step of the song's own scale or the next chord's root. Not when the
    //    player has the left hand.
    const sing = kit && (kit.lead === "epiano" || kit.pad === "strings" || kit.pad === "pad");
    /* the lament step (mood.bass "lament"): on the way into a new root the bass takes the note of the KEY just above it and steps down.
       It is a note the band adds, so it sounds only where no note of the tune is a semitone from it (a tolerance of 0). */
    const nxC = bars.find((b) => b.at > c.at + 1e-6);
    const lamOK = !!mood && mood.bass === "lament" && L1 && hand === "right" && !finale && !brk && !hushNow && on("b") && !!nxC && nxC.root !== c.root;
    const lamentStep = (lenB) => {
      const nr = 12 * 3 + nxC.root;
      let t = null; for (const d of [1, 2]) if (keyPcs.has((nr + d) % 12)) { t = nr + d; break; }
      if (t == null || !clean(t, at0, lenB, 0, "lament") || !lowFree(t, at0, lenB, 0.1 / beatSec)) return false;
      bass(when, t, beatSec * lenB, 0.085 * A, true); entry.parts += "b"; note(entry, t, "key", 0, lenB, "b"); entry.mood += "L";
      /* (2026-12-12: the cellos take the step with the bass, on the same pitch, when the string section is in: a lament is a bowed line) */
      if (strCan()) { section(when, [t], beatSec * lenB, { ...SO("lament"), recK: 0.8, v: 0.02 * A, type: "sawtooth", attack: 0.05, release: Math.min(0.25, beatSec * lenB * 0.5), cutoff: 900, q: 0.6, detune: 5, partials: 3, pan: "c" }); note(entry, t, "key", 0, lenB, "b"); }
      else if (kit) plan(entry, t, "key", 0, lenB);      // (the cellos rest until their set is in: the step is still written, see plan())
      if (lenB > 0.5) vl.lam = beat;
      return true;
    };
    if (L1 && hand === "right" && !finale && on("b") && !(brk && !(onBeat && p === 0))) {
      const root = 12 * 3 + c.root;                                            // C2 = 36
      const fifth = root + ((c.pcs[2] - c.root + 12) % 12);
      const third = root + ((c.pcs[1] - c.root + 12) % 12);
      /* M7 · the last eighth before a chord change steps to the next root
         instead of repeating itself. A bass that only says "root, fifth" is
         what makes a loop sound like a loop — the approach note is the whole
         difference, and it costs one note. */
      const nx = bars.find((b) => b.at > c.at + 1e-6);
      const nxRoot = nx ? 12 * 3 + nx.root : null;
      const apr = nxRoot != null ? root + (((nxRoot - root) % 12) + 12) % 12 : null;
      const lastHalf = Math.abs(pos - (bpb - 0.5)) < 1e-6;
      const vb = (slow ? 0.85 : 1) * A;
      let bk = kit && kit.bass ? kit.bass : "";
      if ((bk === "bossa" || bk === "push") && bpb !== 4) bk = bk === "bossa" ? "boom" : "";
      /* 2026-12-11 · a bass note listens to the tune (room()). Where the tune would sit a semitone from it for longer than an eighth, the
         note is cut off before the tune gets there when a beat of it is left (the root still lands on its own beat); failing that the
         chord's fifth or third takes its place; failing that it comes in once the tune has moved on; failing that the bass rests. */
      const put = (m, dur, v, role) => {
        const ln = dur / beatSec, fit = bassRoom(m, ln, [fifth, third, root]);
        if (!fit) return false;
        /* (a note the bass adds, an approach or a walking step, gives way to any low note of the band a semitone from it; a chord tone only to the pedal) */
        if (!lowFree(fit[0], at0 + fit[1], fit[2], 0.1 / beatSec, role === "chord" || fit[0] !== m ? "pedal" : "")) return false;
        const whole = fit[0] === m && fit[1] === 0 && fit[2] === ln;
        bass(when + fit[1] * beatSec + hT(5, 6), fit[0], whole ? dur : fit[2] * beatSec, v * hV(5), sing); entry.parts += "b";
        note(entry, fit[0], fit[0] === m ? role : "chord", fit[1], fit[2], "b");
        return true;
      };
      /* the way into the next root on the last half-beat of the bar. In a song whose mood is a lament the bass comes DOWN into the root
         instead (lamentStep): when the step already sounds from the beat before, this half-beat is left to it; when the tune left that
         beat no room, the step is taken here, half as long. */
      const approach = (durB, v) => {
        if (vl.lam != null && Math.abs(vl.lam - (beat - 0.5)) < 1e-6) return;
        if (lamOK && Math.abs(nx.at - beat - 0.5) < 1e-6 && lamentStep(0.45 - sw)) return;
        put(apr, beatSec * durB, v, "next");
      };
      if (bk === "walk") {
        if (onBeat) {
          let m = root, role = "chord", lam = false;
          if (p === bpb - 1 && nx && nx.root !== c.root) {
            // a step into the next chord: the tone of the song's scale just under its root, else the fifth below it
            m = nxRoot - 5; role = "next";
            for (let d = 1; d <= 3; d++) { const t = nxRoot - d; if (songPcs.has(t % 12)) { m = t; role = "scale"; break; } }
            lam = lamOK && Math.abs(nx.at - beat - 1) < 1e-6 && lamentStep(0.85);      // a sad walking line steps down into the root, not up (the lament bass is a Baroque figure to begin with)
          } else if (p > 0) { m = (bpb === 2 || (p === bpb - 1 && bpb === 3)) ? fifth : (p % 2 === 1 ? third : fifth); }
          if (!lam) put(m, beatSec * 0.85, 0.098 * vb, role);       // a walking line has a note on every beat, so each is a little shorter and softer than the default band's long notes (energy under 250 Hz)
        }
      } else if (bk === "boom") {
        const hit = bpb === 3 ? p === 0 : (p === 0 || (bpb === 4 && p === 2) || (bpb === 2 && p === 1));
        if (onBeat && hit) put(bpb === 3 ? (pb2 === 0 ? root : fifth) : (p === 0 ? root : fifth), beatSec * 0.55, 0.125 * vb, "chord");
        else if (lastHalf && apr != null && bpb === 4) approach(0.4, 0.1 * A);
      } else if (bk === "pedal") {
        if (chordStart) put(root, clen * beatSec * 0.85, 0.078 * vb, "chord");      // a held note carries three times the energy of a short one: 0.105 -> 0.078 took the classical waltz from 94 % of its energy under 250 Hz to the old band's level
        else if (c.len >= 3 && Math.abs(beat - c.at - Math.floor(c.len / 2)) < 1e-6) put(fifth, beatSec * 0.9, 0.066 * vb, "chord");
        else if (lastHalf && apr != null) approach(0.4, 0.09 * A);
      } else if (bk === "bossa") {
        if (Math.abs(pos) < 1e-6) put(root, beatSec * 1.4, 0.13 * vb, "chord");
        else if (Math.abs(pos - 1.5) < 1e-6) put(fifth, beatSec * 0.45, 0.1 * vb, "chord");
        else if (Math.abs(pos - 2) < 1e-6) put(root, beatSec * 0.9, 0.11 * vb, "chord");
        else if (lastHalf) { if (apr != null) approach(0.45, 0.1 * vb); else put(fifth, beatSec * 0.45, 0.1 * vb, "chord"); }
      } else if (bk === "push") {
        if (Math.abs(pos) < 1e-6) put(root, beatSec * 1.1, 0.115 * vb, "chord");
        else if (Math.abs(pos - 1.5) < 1e-6) put(root, beatSec * 0.3, 0.075 * vb, "chord");   // the ghost note
        else if (Math.abs(pos - 2) < 1e-6) put(fifth, beatSec * 0.8, 0.1 * vb, "chord");
        else if (lastHalf) { if (apr != null) approach(0.45, 0.105 * vb); else put(root, beatSec * 0.45, 0.1 * vb, "chord"); }
      } else if (onBeat) {
        const long = p === 0 || (bpb === 4 && p === 2);
        const m = bpb === 4 ? (p === 2 ? fifth : root) : (p === 0 ? root : fifth);
        put(m, beatSec * (long ? 0.92 : 0.45) * (fast ? 0.8 : 1), (long ? 0.13 : 0.11) * vb, "chord");
      } else if (fever) {
        put(root + 12, beatSec * 0.32, 0.095 * A, "chord");
      } else if (apr != null && lastHalf) {
        approach(0.4, 0.1 * A);
      }
    }
    /* ── 2026-12-10 · the bass by mood (levers: groove, register, consonance), on top of the style's own line and only where it rests:
         bounce  an octave jump on the off-beats after 1 and 3: the bass of a song that should move
         lament  on the last beat before a change of chord, the note of the key just above the next root: the line steps DOWN into it
         pedal   the key note held low on the cellos under a bar whose chord is not the tonic: the harmony moves, the floor does not */
    if (mood && L1 && hand === "right" && !finale && !brk && !hushNow && on("b")) {
      const root = 12 * 3 + c.root, had = entry.parts.includes("b"), bk0 = kit.bass || "";
      /* 2026-12-11 · the bounce in every style and metre (it used to need a folk or kids bass and 4/4 or 3/4, so it sounded in 10 of the 147
         joyful songs and 14 of the 201 playful ones): the octave above the root on the off-beat after a strong beat, wherever the style's own line rests there. Over
         a walking line (Baroque, jazz) that is the broken-octave bass; over a held root (classical, romantic, carol) the bass in
         broken octaves; over a boom-chick or a soul line an octave pop. The bossa pattern is left alone: it has its own syncopation. */
      const offStrong = !onBeat && (bpb === 4 ? (Math.abs(pos - 0.5) < 1e-6 || Math.abs(pos - 2.5) < 1e-6) : bpb === 3 ? Math.abs(pos - 1.5) < 1e-6 : bpb === 2 ? Math.abs(pos - 0.5) < 1e-6 : false);
      if (mood.bass === "bounce" && !had && offStrong && !slow && bk0 !== "bossa") {
        bass(when + hT(5, 5), root + 12, beatSec * 0.28, 0.07 * A * hV(5), sing); entry.parts += "b"; note(entry, root + 12, "chord", 0, 0.28, "b"); entry.mood += "O";
      } else if (mood.bass === "lament" && !had && onBeat && p === bpb - 1 && lamOK && Math.abs(nxC.at - beat - 1) < 1e-6) {
        lamentStep(0.9);
      } else if (mood.bass === "pedal" && pos < 1e-6) {
        /* the floor under a tense piece: the key note held low while the harmony moves. Where the tune would sit a semitone from it (the
           leading tone is in the bar) it is the other pedal point there is, the fifth of the key; when neither is free for the whole
           bar, the key note for the part of the bar the tune leaves it (half a bar or more), or no pedal in this bar. Not under the
           tonic chord: there the bass already holds it. */
        const span = bpb * 0.98;
        let pm = null, pl = span;
        /* (2026-12-11 · and never a semitone from a root of its own bar, which the bass plays in the same octave, nor a B under a chord
           with a C in it, which the pad may voice right above it: the fifth of the key then, or no pedal) */
        const inBar = bars.filter((b) => b.at < beat + bpb - 1e-6 && b.at + b.len > beat + 1e-6), barRoots = inBar.map((b) => ((b.root % 12) + 12) % 12);
        const nearRoot = (pc) => !(DEAF && DEAF.has("low")) && (barRoots.some((r) => { const d = (((r - pc) % 12) + 12) % 12; return d === 1 || d === 11; }) || (pc === 11 && inBar.some((b) => pcOf3(b).includes(0))));
        if (((c.root % 12) + 12) % 12 !== M.tonic) {
          for (const pc of [M.tonic, (M.tonic + 7) % 12]) if (clean(12 * 3 + pc, beat, span, 0, "pedal")) { pm = 12 * 3 + pc; break; }
          if (pm == null) { const r = room(12 * 3 + M.tonic, beat, span, 0, bpb / 2, true, "pedal"); if (r) { pm = 12 * 3 + M.tonic; pl = r[1]; } }
          if (pm != null && nearRoot(pm % 12)) { const dm = 12 * 3 + (M.tonic + 7) % 12; pm = pm !== dm && !nearRoot(dm % 12) && clean(dm, beat, span, 0, "pedal") ? dm : null; pl = span; }
          if (pm != null && !lowFree(pm, beat, pl, 0.1 / beatSec)) pm = null;
        }
        /* (2026-12-12: the pedal is the cellos of the string section, SUSTAINED: the players' tremolo is in the chords above it, the
           floor under them is a held note) */
        if (pm != null && strCan()) {
          section(when, [pm], pl * beatSec, { ...SO("pedal"), v: 0.03 * A, type: "sawtooth", attack: 0.2, release: 0.4, cutoff: 900, q: 0.6, detune: 5, partials: 3, pan: "c" });
          note(entry, pm, "pedal", 0, pl, "b"); entry.mood += "D";
        } else if (pm != null) plan(entry, pm, "pedal", 0, pl);      // (resting until the set is in, and still written: plan())
      }
    }
    // ── chords, at the start of each: a drone from the beginning, strings once the combo is 8
    if (chordStart || finale) {
      const dur = clen * beatSec;
      const low = hand === "right";
      const notes = stack(c, low ? 3 : 4);
      /* (2026-12-12 review · not in the styles whose bed is the electric piano or the comping: jazz, blues, swing, bossa, soul and neosoul.
         A bowed open fifth held under a ride cymbal, a walking bass and a bossa pattern from the first hit to the end is not those
         genres' sound; there the drone was a sine hum nobody could hear, and the electric piano's bed holds the harmony from bar 1.) */
      if (!finale && state.combo >= 1 && on("n") && !(kit && keysInstOf(kit))) {       // (before a first hit the band cannot know it is not a piano on the mic)
        /* P03 · the drone fades in over the first bar instead of arriving at full level on the first hit */
        /* (2026-12-12: in a styled song the drone is the string section holding the root and the fifth, soft and behind a low corner,
           not two sine oscillators; it starts a second into the bow, so that where the pad holds the same pitch the two are not one
           waveform twice. The plain band keeps its sines.) */
        if (heard([notes[0], notes[2]], 0, dur * 0.98, "chord", "n", (g, t, d) => section(when + t, g, d, { ...SO("drone"), from: 0.9, cutoffRec: 1100, recK: 0.63, v: 0.03 * A, type: "sine", attack: bar === 0 ? Math.min(1.1, dur * 0.45) : 0.25, release: 0.4, cutoff: 3000, detune: 0, partials: kit ? 3 : 2, echo: 0.08, pan: "n" }), { rest: !!kit && !strCan() })) entry.parts += "d";
      }
      /* ── 2026-12-04 · the bed. Before the combo reached 3 a styled band was drums and a faint drone: for a beginner, who is exactly the
         player that stays under a combo of 3, the "backing track" had no harmony at all. Now a soft chord (the style's own keyboard or
         strings when they are loaded) and a quiet bass root sit under the tune from the first bar, well under the layers the combo adds
         (which still arrive on a bar line, each clearly louder: the bed pad leaves when the real pad comes in, the bed bass when the real
         bass does). Only for a player the band may play pitched notes for: a pianist on the microphone still gets unpitched drums only. */
      if (kit && !finale && !L2 && !brk && on("q")) {
        const ki = keysInstOf(kit);
        const bedKeys = !!ki && sampleReady(ki);
        /* (2026-12-12: the bed is the style's electric piano when it has one loaded, else the string section; while neither is there
           the bed is its bass root alone, and the string bed is still written: plan()) */
        {
          const bn = voice(c, "q", low ? 48 : 60, low ? 64 : 76, melDuring(c));
          heard(bn, 0, dur * (bedKeys ? 0.95 : 0.98), "chord", "q", (g, t, d) => {
            if (bedKeys) { keys(when + t + hT(6, 8), g, d, 0.011 * A, ki, "c"); return keysDo(ki, g); }
            section(when + t, g, d, { ...SO("bed"), v: (kit.pad === "strings" ? 0.02 : 0.024) * A, type: "triangle", attack: 0.3, release: 0.5, cutoff: 1700, q: 0.5, detune: 5, partials: 3, echo: 0.1, pan: "c", swell: !!(mood && mood.swell) });
            return EXACT;
          }, bedKeys ? keysMay(ki) : { ...EXACT, rest: !strCan() });
        }
        if (!L1 && hand === "right") {
          const br = 12 * 3 + c.root, bl = Math.min(dur, beatSec * 2) * 0.9 / beatSec;
          const fit = bassRoom(br, bl, [br + ((c.pcs[2] - c.root + 12) % 12), br + ((c.pcs[1] - c.root + 12) % 12)]);
          if (fit) { bass(when + fit[1] * beatSec, fit[0], fit[2] * beatSec, 0.05 * A, true); note(entry, fit[0], "chord", fit[1], fit[2], "b"); }
        }
        entry.parts += "q";
      }
      /* ── 2026-12-10 · the low piano (lever: articulation: legato, the pedal down; register: low and warm). For the tender, nostalgic and
         melancholy songs: the chord broken upward from a low root, one note a beat, left to ring: the sparse left hand of a slow piece.
         From the first bar (it is part of the bed), under the pad, never on a pitch next to a note the player plays over the chord, and
         not when the left hand is the player's. (2026-12-11: a note of it rings only as long as the tune leaves it free.) */
      if (mood && mood.piano && !finale && !brk && hand === "right" && on("g")) {
        const pcs = pcOf3(c), r0 = 12 * 3 + c.root + (c.root < 4 ? 12 : 0);                    // E2 .. D#3
        const th = (pcs[1] - pcs[0] + 12) % 12, fi = (pcs[2] - pcs[0] + 12) % 12, av = melDuring(c);
        const fig = [r0, r0 + fi, r0 + 12 + th <= 62 ? r0 + 12 + th : r0 + 12].filter((m) => !av.some((a) => Math.abs(a - m) <= 1));
        const stepB = c.len >= 3 ? 1 : 0.5, nn = Math.min(fig.length, Math.max(1, Math.floor(c.len / stepB)));
        let played = 0;
        for (let k = 0; k < nn; k++) {
          /* what grand() sounds for: the recorded grand rings to the end of the chord (4.5 s at most) and 0.7 s on, its pedal down;
             the synthesised note 3 s at most */
          const left = dur - k * stepB * beatSec, rec = sampleReady("acoustic_grand_piano") && inReach("acoustic_grand_piano", fig[k]);
          if (!(left > 0.2)) break;
          const want = (rec ? Math.min(4.5, left) + 0.7 : Math.min(3, left)) / beatSec;
          const r = room(fig[k], at0 + k * stepB, want, TOL, Math.min(1, want), true, "piano");
          if (!r) continue;
          const hand = r[1] < want - 1e-6 ? r[1] * beatSec - (rec ? 0.7 : 0) : left;
          if (!(hand > 0.15)) continue;
          grand(when + k * stepB * beatSec + hT(9 + k, 10), fig[k], hand, 0.03 * A * (1 - 0.14 * k) * hV(9 + k));
          note(entry, fig[k], "chord", k * stepB, (rec ? Math.min(4.5, hand) + 0.7 : Math.min(3, hand)) / beatSec, "g"); played++;
        }
        if (played) { entry.parts += "g"; entry.mood += "P"; }
      }
      if ((L2 || finale) && on("c") && !(kit && kit.pad === "comping" && !finale)) {      // (2026-12-12: a styled song's pad is the string section, in every style; it rests until that is in, and is still written: plan())
        const rest = !!kit && !strCan();
        /* ── M9 · the pad is the band's body, and it was the reason the whole mix
           measured 81–92 % of its energy under 250 Hz with almost nothing above
           800 Hz. Two causes, both here: the pad sat at v 0.03–0.042 while the
           bass sat at 0.16–0.20, and its filter closed at 1500–2100 Hz, which
           removed the saw's own harmonics — the part of a chord you actually
           hear as "chord" rather than as "note". Opened up and brought forward;
           the bass came down to match. Every line here is checked against the
           melody-masking gate (M12), because this is the one part of the band
           that lives in the player's octave. */
        /* The filter is opened, the LEVEL IS NOT. Measured: opening the pad to
           3100–3800 Hz moved the mix from 6.4–18.1 % to 9.1–25.1 % of its energy
           into 250–800 Hz and lifted the centroid from 109–164 Hz to 123–189 Hz
           — a real improvement. Raising its level on top of that pushed the band
           up against the player's own note (median went from −17.9 to −15.5 dB,
           and carol's p90 to −12.0 dB), so the level went back to where it was.
           The brightness stays; the loudness does not. */
        const pad = kit && kit.pad === "strings" ? { v: 0.044, cutoff: 3600 }     // a string pad opens up over the same notes (0.031 while the pad sat in root position inside the tune and the classical waltz measured -11.7 dB under the player; with the voicing leaving the tune's own pitches free it is 0.044 and the worst string style measures -13.3 dB)
          : kit && kit.pad === "continuo" ? { v: 0.036, cutoff: 3800 }
          : kit && (kit.pad === "softpad" || kit.pad === "pad") ? { v: 0.03, cutoff: 2400 }
          : { v: 0.04, cutoff: 3100 };                                        // the band as it was before M2
        if (finale && !big) {
          /* a soft ending for a player who has not built a combo: the chord, held and let go, no hit */
          heard(notes, 0, Math.max(dur * 1.4, beatSec * 3, 2.4) + (mood ? mood.tail * 0.5 : 0), "chord", "c", (g, t, d) => section(when + t, g, d, { ...pad, ...SO("pad"), v: pad.v * 0.6 * A, type: "sawtooth", attack: 0.12, release: 1.4, q: 0.7, detune: 7, partials: 3, echo: 0.4, pan: "c", shimmer: [[4, 0.1]] }), { min: 1, rest });
        } else if (finale) {
          /* P13 · the hit, then the hall: the full chord strikes and lets go, and the swell blooms in under the echo after it —
             the pad ducks after the hit and breathes back, instead of one flat sustain */
          if (rest) plan(entry, notes, "chord", 0, 0.5);
          else {
            section(when, notes, beatSec * 0.5, { ...pad, ...SO("pad"), recK: 1.15, v: pad.v * A, type: "sawtooth", attack: 0.03, release: 0.25, q: 0.7, detune: 7, partials: 3, echo: 0.4, pan: "c", shimmer: [[4, 0.13], [6, 0.07]] });
            note(entry, notes, "chord", 0, 0.5, "c");
          }
          heard(notes, 0.2 / beatSec, Math.max(dur * 1.6, beatSec * 3, 3) + (mood ? mood.tail * 0.5 : 0), "chord", "c", (g, t, d) => section(when + 0.2 + t, g, d, { ...pad, ...SO("pad"), v: pad.v * A, type: "sawtooth", attack: 0.6, release: 1.6, q: 0.7, detune: 7, partials: 3, echo: 0.5, pan: "c", shimmer: [[4, 0.13], [6, 0.07]] }), { min: 1, rest });
        } else {
          const pn = voice(c, "pad", low ? 48 : 60, low ? 65 : 77, melDuring(c));          // the triad voiced to move as little as possible from the last one, and away from the notes the player is about to play (measured: a plain voice-led pad up to F4 sat inside the tune and took the kids style to -11.1 dB under the player's note)
          const s7 = kit ? seventhNear(c, pn[2] + 2, low ? 48 : 60, low ? 67 : 79, melDuring(c)) : null;   // 2026-12-04 · the chord's seventh, when it has one and the tune leaves room
          if (s7 != null && !pn.includes(s7)) pn.push(s7);
          /* 2026-12-10 · with a mood the pad is brighter or darker by the mood (register), swelling or shivering (loudness, tension), and
             it carries the mood's added tone (moodColor). 2026-12-12 · a shivering pad plays the tremolo the players bowed (SO: the
             tremolo set once it is in), not a volume LFO. */
          const mc = mood ? moodColor(c, pn, melDuring(c)) : null;
          if (mc && mc.open != null) pn.push(mc.open);
          const padO = { ...pad, cutoff: pad.cutoff * (mood ? mood.bright : 1), ...SO("pad", !!(mood && mood.trem)), v: pad.v * A * (pn.length > 3 ? 0.9 : 1), type: "sawtooth", attack: 0.16, release: 0.4, q: 0.7, detune: 7, partials: 3, echo: 0.1, pan: "c", shimmer: [[2, 0.2], [4, 0.13], [6, 0.07]], swell: !!(mood && mood.swell), trem: mood && mood.trem ? 6.8 : 0 };   // [2, .2]: the octave above, the body the voice-led pad lost when it moved down out of the tune's way
          const roleOf = (m) => (mc && mc.open === m ? "open" : mc && mc.color === m ? "color" : mc && mc.sus && mc.sus[1] === m ? "sus" : "chord");
          if (mc && mc.sus) {
            const sv = pn.slice(); sv[mc.sus[0]] = mc.sus[1];
            vl.sus = { pc: pn[mc.sus[0]] % 12, until: at0 + (dur * 0.5) / beatSec };      // (the third waits: the horn, the pizzicato and an answer wait with it; see susOut)
            heard(sv, 0, dur * 0.5, roleOf, "c", (g, t, d) => section(when + t, g, d, { ...padO, swell: false }), { rest });
            heard(pn, (dur * 0.5 - 0.03) / beatSec, dur * 0.48 + 0.03, roleOf, "c", (g, t, d) => section(when + dur * 0.5 - 0.03 + t, g, d, { ...padO, attack: 0.06, swell: false }), { rest });      // the third arrives when the fourth resolves
            if (!rest) entry.mood += "V";
          } else if (mc && mc.color != null) {
            heard(pn.concat(mc.color), 0, dur * 0.98, roleOf, "c", (g, t, d) => section(when + t, g, d, { ...padO, v: padO.v * 0.92 }), { rest });
            if (!rest) entry.mood += "K";
          } else heard(pn, 0, dur * 0.98, roleOf, "c", (g, t, d) => section(when + t, g, d, padO), { rest });
          if (mood && (mood.swell || mood.trem) && !rest) entry.mood += mood.trem ? "R" : "W";
        }
        if (!rest) entry.parts += "c";
      }
      // ── M2 · M3 · the style's own voice on the chord change: harpsichord, organ,
      //    celesta, or a plucked guitar for the folk/kids styles.
      if (kit && kit.lead === "epiano" && L1 && !finale && on("l") && !brk) {
        /* 2026-12-04 · the electric piano these styles are named for (until now `epiano` booked NO lead voice at all): a shell voicing
           (third, fifth and the seventh when the chord has one) under the tune, held for most of the chord */
        const ep = shell(c, "k", 52, 67, melDuring(c));
        if (heard(ep, 0, Math.min(dur * 0.9, beatSec * 3), "chord", "l", (g, t, d) => { keys(when + t + hT(6, 8), g, d, 0.03 * A * hV(6) * (melHere ? 0.8 : 1), "electric_piano_1", "l"); return keysDo("electric_piano_1", g); }, keysMay("electric_piano_1"))) entry.parts += "l";
      }
      if (kit && kit.lead !== "strings" && kit.lead !== "epiano" && (L1 || finale) && on("l") && !brk) {
        /* M7 · when the player's note is sounding, this voice drops an octave
           instead of doubling it an octave up. */
        const led = stack(c, melHere ? 4 : (low ? 5 : 6)).slice(0, 3);
        const ldur = beatSec * (waltz ? 1 : (fever ? 0.9 : 2)) * (mood ? mood.stacc : 1);      // (2026-12-10 · articulation: shorter for the playful, longer for the tender)
        const lv = 0.05 * A * (melHere ? 0.7 : 1);
        let ok;
        if (kit.lead === "harpsichord") ok = heard(led, 0, ldur, "chord", "l", (g, t, d) => harpsichord(when + t, g, d, lv));
        else if (kit.lead === "organ") ok = heard(led, 0, ldur * 1.2, "chord", "l", (g, t, d) => organ(when + t, g, d, lv));
        else if (kit.lead === "celesta") ok = heard([led[0] + 12, led[1] + 12].map((m) => (m > 103 ? m - 12 : m)), 0, ldur, "chord", "l", (g, t, d) => celesta(when + t, g, d, lv));      // (a celesta has no notes above the piano's top C: with the left hand the player's, the stack sat an octave over it)
        else ok = heard([led[2]], 0, ldur * 0.9, "chord", "l", (g, t, d) => { pluck(when + t + hT(6, 6), g[0], d, lv * hV(6), "l", "acoustic_guitar_nylon"); }, { ring: RING, head: true, min: 0.5 });   // folk / kids / cn: a guitar pluck
        if (ok) entry.parts += "l";
      }
      if ((fever || (finale && big)) && on("x") && !brk) {                              // brass stabs on the chord changes
        const br = voice(c, "x", melHere ? 48 : 57, melHere ? 65 : 74);       // voice-led, so the stabs move by step from chord to chord
        if (heard(br, 0, beatSec * (finale ? 1.2 : 0.34), "chord", "x", (g, t, d) => section(when + t, g, d, { sample: BRASS, v: 0.045 * A, type: "sawtooth", attack: 0.012, release: 0.14, cutoff: 3600, cutoff2: 950, sweep: 0.13, q: 0.8, detune: 6, echo: finale ? 0.6 : 0.3, partials: 3, pan: "x" }))) entry.parts += "x";
      }
      /* M7 · the run into the end: the bar before the last chord lifts, so the
         finale arrives instead of simply starting. */
      if (L2 && !finale && bar === lastBar - 1 && kitdrums !== "none") {
        crash(when, 0.5 * A);
        entry.extras += "s";
      }
      if (finale && !big) {                                                    // 2026-12-04 · the quiet ending: a bass note, a soft cymbal, the style's own rolled chord
        if (hand === "right") {
          const br = 12 * 3 + c.root, fit = bassRoom(br, 2.5, [br + ((c.pcs[2] - c.root + 12) % 12), br + ((c.pcs[1] - c.root + 12) % 12)]);
          if (fit) { bass(when + fit[1] * beatSec, fit[0], fit[2] * beatSec, 0.12, true); note(entry, fit[0], "chord", fit[1], fit[2], "b"); }
        }
        if (kitdrums !== "none") crash(when, 0.3);
        endRing(when, c, beatSec, 0.7 * A, entry);
        entry.parts += "!";
      } else if (finale) {                                                     // the finale: everything at once
        /* 2026-12-11 · ...everything the song HAS. The kick, the cymbal and the low drum used to land on every last chord: under a
           Baroque piece and a carol, which have no drums, and under a melancholy or a tense song, whose mood plays none. Now only a
           band with a kit strikes them, as hard as its mood's kit is played (fv), and the last bass note follows the same number;
           the others end on their chord, their bass and the style's own rolled chord. The default band and a styled song with
           its full kit: exactly as before (fv 1). */
        const fv = mood ? dv : 1;
        if (kitdrums !== "none") { kick(when, fv); crash(when, fv); }
        const br = 12 * 3 + c.root, fit = bassRoom(br, kit ? 3 : 2, [br + ((c.pcs[2] - c.root + 12) % 12), br + ((c.pcs[1] - c.root + 12) % 12)]);
        if (fit) { bass(when + fit[1] * beatSec, fit[0], fit[2] * beatSec, 0.26 * fv); note(entry, fit[0], "chord", fit[1], fit[2], "b"); }
        if (kitdrums !== "none") tom(when, 90, 0.9 * fv);
        if (kit) endRing(when, c, beatSec, A, entry);
        entry.parts += "!";
      }
    }
    // ── P13 · into the finale: a roll on the last beat before it, and over the last half-bar a rising run of the final chord's
    //    notes that ends on its top note (the chord is anticipated, which is what a harp glissando into a last chord does)
    const finAt = FINH != null ? FINH : (lastC ? lastC.at : -1);
    if (L1 && !finale && bars.length > 1 && lastC && finAt - beat > 1e-6) {
      const toGo = finAt - beat;
      if (kitdrums !== "none" && Math.abs(toGo - 1) < 1e-6) {
        for (let k = 0; k < 4; k++) {
          const t = when + k * beatSec * 0.25, v = (0.5 + 0.13 * k) * A;
          if (kitdrums === "ride") snare(t, 0.35 * v); else if (kitdrums === "clap") clap(t, v); else tom(t, [200, 170, 140, 110][k], v);
        }
        entry.extras += "R";
      }
      if (on("y") && toGo > 1e-6 && toGo <= bpb / 2 + 1e-6 && Math.abs(toGo * 2 - Math.round(toGo * 2)) < 1e-6) {
        const pcs = pcOf3(lastC), ladder = [];
        for (let m = 60; m <= 90; m++) if (pcs.includes(m % 12)) ladder.push(m);
        const n = bpb * 2, run = ladder.slice(-n), i = Math.round((bpb / 2 - toGo) * 2);
        if (run.length === n && 2 * i + 1 < n) {
          for (let j = 0; j < 2; j++) {
            const rb = RING / beatSec, r = room(run[2 * i + j], at0 + j * 0.25, 0.9 + rb, TOL, 0.25 + rb, true, "run");      // a note of the run the tune would fight is cut short, or left out (its ring is part of it)
            if (!r) continue;
            pluck(when + j * beatSec * 0.25, run[2 * i + j], beatSec * (r[1] - rb), 0.04 * A * (melHere ? 0.7 : 1) * (0.75 + 0.25 * (2 * i + j) / (n - 1)), "h", HARP);
            note(entry, run[2 * i + j], "ant", j * 0.25, r[1], "y");
          }
          entry.parts += "y";
        }
      }
    }
    /* ── 2026-12-04 · comping. The jazz, blues, swing and bossa styles asked for a `comping` pad and got a held saw chord. Now it is a
       rhythm part: short shell-voiced stabs (third and seventh, or third and fifth) on a two-bar pattern, the first bar "one, and-of-two"
       (the Charleston), the second "one, and-of-three"; the bossa plays its own three-stab bar on a nylon guitar. Under the tune's
       register, never on the tune's own pitches (shell() avoids them), and it rests in a break. From the strings layer (combo 8). */
    if (kit && kit.pad === "comping" && L2 && !finale && !brk && on("c")) {
      const odd = pb2 === 1;
      const pat = kitdrums === "bossa" ? (odd ? [0, 1, 2.5] : [0, 1.5, 3]) : bpb === 3 ? [0, 2] : (odd ? [0, 2.5] : [0, 1.5]);
      if (pat.some((x) => Math.abs(x - pos) < 1e-6)) {
        const cn = shell(c, "k", 52, 69, melDuring(c)), ci = compInstOf(kit);
        const cv = 0.034 * A * (0.85 + 0.3 * hsh(hk, 11)) * (onBeat ? 1 : 0.86) * (melHere ? 0.8 : 1);
        let ok;
        if (ci === "acoustic_guitar_nylon" && sampleReady(ci)) ok = heard(cn, 0, beatSec * 0.5, "chord", "k", (g, t, d) => { g.forEach((m, k) => pluck(when + t + hT(7, 6) + k * 0.014, m, d, cv * 1.1, "c", ci)); }, { ring: RING, roll: 0.014, head: true, min: 0.3, who: "comp" });
        else ok = heard(cn, 0, beatSec * (onBeat ? 0.5 : 0.36), "chord", "k", (g, t, d) => { keys(when + t + hT(7, 8), g, d, cv, ci, "c", true); return keysDo(ci, g); }, { ...keysMay(ci), head: true, min: 0.3, who: "comp" });
        if (ok) entry.parts += "c";
      }
    }
    /* ── 2026-12-04 · pizzicato: the classical style plucks two chord tones on the weak beats (the "pah-pah" of a waltz, 2 and 4 of a
       common-time bar), under the tune and off its pitches. 2026-12-12 · the string sections plucking, two takes in turn (the two
       notes of one beat are two different takes); the part rests until the set is in. */
    if (kit && kit.pizz && L1 && onBeat && p !== 0 && !(bpb === 4 && p === 2) && !finale && !brk && on("p")) {
      /* (two of the three voiced notes: the lower two, or the third in place of one the tune would sit a semitone from while it rings) */
      const pz = voice(c, "p", 55, 70, melDuring(c)).filter((m) => !susOut(m) && clean(m, at0, 0.45 + (RING + 0.004) / beatSec, TOL, "pizz")).slice(0, 2);
      /* (the take: by the weak beat's place in the song, so the same note on the next weak beat is the other recording; resting until
         the set is in, and still written: plan()) */
      const weak = []; for (let q = 1; q < bpb; q++) if (!(bpb === 4 && q === 2)) weak.push(q);
      const wi = bar * weak.length + weak.indexOf(p), live = isIn(PIZZ[0]);
      pz.forEach((m, k) => {
        if (!live) { plan(entry, m, "chord", k * 0.004 / beatSec, 0.45 + RING / beatSec); return; }
        pluck(when + hT(8, 5) + k * 0.004, m, beatSec * 0.45, 0.026 * A * hV(8), "m", pizzTake(wi + k), "pizz"); note(entry, m, "chord", k * 0.004 / beatSec, 0.45 + RING / beatSec, "p");
      });
      if (pz.length && live) entry.parts += "p";
    }
    // ── M5 · the strings stop being a pad: a line moves over the chord, a note
    //    or two above it, in the notes of the chord playing now. Only for the
    //    styles that ARE string music — the default band is left as it was.
    if (kit && kit.lead === "strings" && L1 && onBeat && !finale && !melHere && !brk && on("m")) {
      /* M7 · the line moves where the player's note is NOT — the gaps are the
         only place a counter-line does not fight the tune. It steps from chord tone to chord tone (nearTone), so it follows the
         harmony and the voice leading instead of hopping to a new register every beat. */
      const mel = nearTone(c, "m", 64, 81);
      if (mel != null && heard([mel], 0, beatSec * (waltz ? 0.8 : 0.9), "chord", "m", (g, t, d) => section(when + t, g, d, { ...SO("line"), v: 0.016 * A, type: "sawtooth", attack: 0.09, release: 0.22, cutoff: 2600, q: 0.6, detune: 9, partials: 3, echo: 0.12, pan: "m" }), { min: 0.5, head: true, rest: !strCan() })) entry.parts += "m";      // (2026-12-12: the violins and violas of the string section; it was two sawtooth oscillators in every classical and romantic song)
    }
    /* ── the style's other instruments. The first joins with the combo's first layer (3), the second with the strings (8). They
       leave the player alone the same way the string line does: a line only plays where the player's note is NOT sounding, and a
       voice that lives in the player's octave is only a pad below it. Nothing here runs for a style without `extra`. */
    if (kit && kit.extra && !finale && !brk) {
      for (let i = 0; i < 2; i++) {
        const nm = kit.extra[i];
        if (!nm || !(i === 0 ? L1 : L2)) continue;
        const ev = 0.026 * A;
        if (nm === "flute" || nm === "oboe" || nm === "sax") {
          const gap = onBeat && (p === 0 || p === Math.floor(bpb / 2)) && !melHere && !(slow && p !== 0);
          if (gap && on("w")) {
            /* the line steps from chord tone to chord tone (nearTone); in the chorus the second voice moves up an octave */
            const sh = chorus && i === 1 && nm !== "flute" ? 12 : 0;
            const rg = nm === "flute" ? [76, 91] : nm === "oboe" ? [67, 84] : [57, 76];
            const m = nearTone(c, "w" + i, rg[0] + sh, rg[1] + sh);
            const ld = beatSec * (waltz ? 1.4 : 1.8);
            const wr = m != null ? room(m, at0, ld / beatSec, TOL, 0.75, true, "wind") : null;      // the line stops where the tune would come to sit a semitone from it
            if (wr) {
              const wd = wr[1] < ld / beatSec - 1e-6 ? wr[1] * beatSec : ld;
              if (nm === "sax") saxLine(when + hum(beat, i), m, wd, ev); else windLine(when + hum(beat, i), m, wd, ev, nm);
              entry.parts += "w"; note(entry, m, "chord", 0, wr[1], "w");
            }
          }
        } else if (nm === "horn") {
          if (chordStart && on("e")) { const hn = stack(c, 3).slice(1, 3).map((m) => (m > HORN_TOP ? m - 12 : m)).filter((m) => !susOut(m));   /* (2026-12-12: at or under HORN_TOP, where the recorded horn plays) */ if (hn.length && heard(hn, 0, clen * beatSec * 0.96, "chord", "e", (g, t, d) => hornPad(when + t, g, d, 0.03 * A))) entry.parts += "e"; }
        } else if (nm === "harp") {
          if (chordStart && on("h")) { const hp = stack7(c, melHere ? 4 : 5).filter((m) => m <= HARP_TOP); if (heard(hp, 0, beatSec * 1.7, "chord", "h", (g, t, d) => harpRoll(when + t + hum(beat, i), g, d / 1.7, 0.04 * A), { min: 0.5, ring: RING, roll: 0.065, head: true })) entry.parts += "h"; }      // (harpRoll rings each string 1.7 x the beat it is handed, 0.065 s after the last)
        } else if (nm === "strum") {
          if ((chordStart || (onBeat && p === Math.floor(bpb / 2) && bpb === 4)) && on("h")) { const sm = stack7(c, 4); if (heard(sm, 0, beatSec * 1.1, "chord", "h", (g, t, d) => strumChord(when + t + hum(beat, i), g, d / 1.1, 0.04 * A, !chordStart), { min: 0.5, ring: RING, roll: 0.024, up: !chordStart, head: true })) entry.parts += "h"; }
        } else if (nm === "vibes") {
          if (!melHere && !onBeat && (bar + Math.round(pos * 2)) % 2 === 0 && on("h")) {
            const pc = (c.pcs[(bar + Math.round(pos * 2)) % 3] - c.root + 12) % 12;
            const vm = 12 * 6 + c.root % 12 + pc;
            if (heard([vm], 0, Math.min(beatSec * 1.2, 1.4), "chord", "h", (g, t, d) => vibesNote(when + t + hum(beat, i), g[0], d, 0.03 * A), { min: 0.5, head: true })) entry.parts += "h";
          }
        }
      }
    }
    /* ── 2026-12-10 · call and response (lever: repetition with variation; expectation). When the player's phrase stops and the tune
       rests for a beat and a half or more, an instrument ANSWERS it: the shape of the player's last two or three notes, moved to the
       instrument's own register and onto the notes of the chord, an eighth note each, over before the tune comes back and before the
       chord changes. Who answers is the mood's: a glockenspiel far above the tune, pizzicato, a horn, a cello under it, a flute.
       Earned with the first layer (a combo of 3), so it is also the band rewarding the player. */
    if (mood && mood.answer !== "none" && L1 && !finale && !brk && !hushNow && melList.length && on("r")) {
      /* (2026-12-12: a string answer rests until its set is in, and is still written: plan(); the spacing between answers counts it) */
      const quiet = (mood.answer === "cello" && !strCan()) || (mood.answer === "pizz" && !isIn(PIZZ[0]));
      /* (melBusy(beat) left melAt on the note that sounds now, or on the next one when the tune is resting) */
      const cur = melHere ? melList[melAt] : null, nxt = melHere ? melList[melAt + 1] : melList[melAt], pv = melAt > 0 ? melList[melAt - 1] : null;
      /* 2026-12-11 · the tune RESTS (a beat and a half or more, straight after a note), or it HOLDS: most phrases of the shipped songs end
         on a long note and not on a rest, so the answer used to be silent in more than half of the songs that have one. A held note is
         answered when it is an arrival (two beats or more, and at least twice the note before it), a beat into it, at most once in two
         bars (the band does not chatter under every half note), a little softer, and never on the held pitch or a semitone from it. */
      const rest = !melHere && !!pv && pv.beat + pv.dur > beat - 0.5 - 1e-6 && (nxt ? nxt.beat - beat : endBeat - beat) >= 1.5 - 1e-6 && beat - lastAns >= 2;
      const hold = !!cur && cur.dur >= 2 - 1e-6 && Math.abs(beat - cur.beat - 1) < 1e-6 && (!pv || cur.dur >= 2 * pv.dur - 1e-6) && beat - lastAns >= 2 * bpb;
      const space = Math.min(rest ? (nxt ? nxt.beat - beat : endBeat - beat) - 0.5 : hold ? cur.beat + cur.dur - beat : 0, c.at + c.len - beat);
      if ((rest || hold) && space >= 0.5) {
        const src = (hold ? melList.slice(Math.max(0, melAt - 2), melAt + 1) : melList.slice(Math.max(0, melAt - 3), melAt)).map((n) => n.midi);
        const n = Math.min(src.length, 3, Math.floor(space / 0.5 + 1e-6));
        const rg = mood.answer === "glock" ? [86, 100] : mood.answer === "pizz" ? [60, 76] : mood.answer === "horn" ? [48, HORN_TOP] : mood.answer === "cello" ? [43, 60] : [72, 88];
        const tones = []; for (let m = rg[0]; m <= rg[1]; m++) if (pcOf3(c).includes(m % 12) && !susOut(m) && !(hold && (m === cur.midi || [1, 11].includes((((m - cur.midi) % 12) + 12) % 12)))) tones.push(m);
        /* the first note is the player's, moved by octaves into the instrument's register and onto the nearest chord tone; each later one
           keeps the player's interval from it and its DIRECTION (up stays up, down stays down, a repeat stays a repeat) */
        const fig = [], s0 = src[src.length - n], mid = (rg[0] + rg[1]) / 2;
        let sh = 0; while (s0 + sh < mid - 6) sh += 12; while (s0 + sh > mid + 6) sh -= 12;
        for (let k = 0; k < n && tones.length; k++) {
          const sk = src[src.length - n + k], t = sk + sh, prevS = k ? src[src.length - n + k - 1] : sk, prevF = k ? fig[k - 1] : null;
          let pool = tones;
          if (k && sk > prevS) pool = tones.filter((m) => m > prevF); else if (k && sk < prevS) pool = tones.filter((m) => m < prevF); else if (k) pool = [prevF];
          if (!pool.length) pool = [prevF];
          let best = pool[0]; for (const m of pool) if (Math.abs(m - t) < Math.abs(best - t)) best = m;
          fig.push(best);
        }
        /* an answer is the band's own idea, so it never sounds WITH a note of the tune a semitone from it (a tolerance of 0): its notes
           are cut off where the tune comes back to such a note, and the figure stops at a note that has no room at all */
        const out = [];
        for (let k = 0; k < fig.length; k++) {
          const m = fig[k], lastN = k === fig.length - 1;
          const want = mood.answer === "glock" ? (sampleReady("glockenspiel") ? 1.4 : 0.9) : mood.answer === "pizz" ? 0.4 : mood.answer === "horn" ? (lastN ? 1.1 : 0.55) : mood.answer === "cello" ? (lastN ? 1.5 : 0.62) : (lastN ? 1.2 : 0.6);
          const lenB = Math.min(want, c.at + c.len - (at0 + k * 0.5));      // (2026-12-11 · an answer is over when the chord changes: its last note used to be held into the next harmony; a plucked note's own ring is left to die away)
          if (!(lenB >= 0.25)) break;
          const rb = mood.answer === "pizz" || (mood.answer === "glock" && sampleReady("glockenspiel")) ? RING / beatSec : 0;      // (a plucked or struck answer rings on)
          const r = room(m, at0 + k * 0.5, lenB + rb, 0, 0.25 + rb, true, "answer");
          if (!r || !lowFree(m, at0 + k * 0.5, r[1], 0.1 / beatSec)) break;
          const t = when + k * 0.5 * beatSec + hT(14 + k, 8), av = 0.03 * A * (0.85 + 0.15 * k) * (hold ? 0.8 : 1), d = beatSec * (r[1] - rb);
          if (quiet) { plan(entry, m, "answer", k * 0.5, r[1]); out.push(m); continue; }
          if (mood.answer === "glock") { if (sampleReady("glockenspiel")) pluck(t, m, d, av, "v", "glockenspiel"); else celesta(t, [m], d, av * 0.9); }
          else if (mood.answer === "pizz") pluck(t, m, d, av, "m", pizzTake(Math.round(beat * 2) + k), "pizz");
          else if (mood.answer === "horn") hornPad(t, [m], d, av);
          else if (mood.answer === "cello") section(t, [m], d, { ...SO("answer"), recK: 1.1, v: av, type: "sawtooth", attack: 0.07, release: 0.3, cutoff: 1900, q: 0.6, detune: 6, partials: 3, echo: 0.12, pan: "m" });
          else windLine(t, m, d, av * 0.85, "flute");
          note(entry, m, "answer", k * 0.5, r[1], "r"); out.push(m);
        }
        if (out.length) { lastAns = beat; if (!quiet) { entry.parts += "r"; entry.mood += "A"; (entry as any).ans = out; (entry as any).ansOn = hold ? "hold" : "rest"; } }
      }
    }
    // ── Fever: an arpeggio of the chord, plucked, up and down, on every half-beat
    if (fever && !finale && !brk && !(melHere && !onBeat) && on("a")) {
      const k = Math.round((beat - c.at) * 2), pat = [0, 1, 2, 3, 2, 1], idx = pat[((k % 6) + 6) % 6];
      const off = idx === 3 ? 12 : (c.pcs[idx] - c.root + 12) % 12;            // root, third, fifth, octave
      const base = 12 * (melHere ? 5 : 6) + c.root + (mega ? 12 : 0), span = 0.42 + RING / beatSec;
      const am = [off, ...[0, 1, 2].map((j) => (c.pcs[j] - c.root + 12) % 12)].map((x) => base + x).find((m) => clean(m, at0, span, TOL, "arp"));      // (the note of the pattern, else another note of the chord the tune leaves free, else a rest)
      if (am != null) { pluck(when, am, beatSec * 0.42, 0.06 * A, "a"); entry.parts += "a"; note(entry, am, "chord", 0, span, "a"); }   // C5 = 72
    }
  }
  return {
    pump,
    log,
    state,
    mood: M,                                // the mood profile the band is playing (null: none), for the tests
    phrase: PH,                             // the phrase length in bars (the build is its last bar)
    phraseOffset: PO,                       // the bars the phrase grid is moved by, so that it ends where the tune rests (0: counted from the first bar)
    ending: FIN,                            // the beat the ending is struck on (null: the first beat of the last chord)
    chordAt,
    setState(s) { const before=bandGain(); Object.assign(state, s); if (before!==bandGain()) rampBand(); },
    setLevel(l) { if (l!==level) { level = l; rampBand(); } },
    /* Stop what is booked (pause, a new pass, the end): the master fades and
       is dropped, so notes already booked go silent with it. */
    cut() {
      if (chain) {
        try { const { ac } = audioBus(); const m = chain.master; m.gain.cancelScheduledValues(ac.currentTime); m.gain.setTargetAtTime(0, ac.currentTime, 0.02); setTimeout(() => { try { m.disconnect(); } catch (e) {} }, 300); } catch (e) {}
      }
      chain = null; nextHalf = null; wasFever = false; resetArr(); grid = null; dipUntil = 0;
      for (const k of Object.keys(came)) delete came[k];      // (the band starts again after a pause or for a new pass: what is there by then plays from its first beat)
    },
    /* The song ended by itself: let the last chord ring out and fade over
       `secs` instead of cutting it. */
    ringOut(secs = 1.8) {
      if (chain) {
        try { const { ac } = audioBus(); const m = chain.master; const t = ac.currentTime; m.gain.cancelScheduledValues(t); m.gain.setValueAtTime(m.gain.value, t); m.gain.setTargetAtTime(m.gain.value * 0.05, t + secs * 0.2, secs * 0.2); m.gain.setValueAtTime(m.gain.value * 0.07, t + secs * 0.86); m.gain.linearRampToValueAtTime(0, t + secs); setTimeout(() => { try { m.disconnect(); } catch (e) {} }, secs * 1000 + 200); } catch (e) {}
      }
      chain = null; nextHalf = null; wasFever = false; resetArr();
    },
    /* 2026-12-10 · practice mode (the song stops and waits for the right key). A groove cannot be kept over a clock that stands
       still, and dead silence makes the wait feel like a fault. So the band HOLDS: one soft chord of the bar the player is in (the
       bed's own voice, at the bed's level) and, under a right-hand tune, a quiet bass root — struck on each bar line the song
       reaches and, while the song stands still, about once a bar. No drums, nothing in the tune's octave where the tune sounds
       (melDuring), every note through suppress(). Only for a player the band may play pitched notes for: a pianist on the
       microphone gets silence, exactly as before. Booked into the log as part "v". */
    vamp(beat, when, dur) {
      if (!level || _sfxMuted || !state.pitched || state.soft) return false;
      try {
        const c = chordAt(Math.max(0, beat));
        if (!c) return false;
        pro = false;
        const low = hand === "right";
        /* 2026-12-11 · the chord waits WITH the player, for as long as the player needs: so it leaves out a note that is a semitone (as a
           pitch class) from the note the song is waiting for, and the bass takes the chord's fifth when its root is such a note */
        let wait = null;
        if (TUNE) for (let i = tuneFrom(beat); i < melList.length; i++) if (melList[i].beat + melList[i].dur > beat + 1e-6) { wait = melList[i]; break; }
        const okv = (m) => !wait || ![1, 11].includes((((m - wait.midi) % 12) + 12) % 12);
        const bn = voice(c, "q", low ? 48 : 60, low ? 64 : 76, melDuring(c)).filter(okv);
        const ki = keysInstOf(kit);
        const entry = { beat, when, drum: "", pos: 0, parts: "v", extras: "", notes: [], lvl: -1, bar: Math.floor((beat - pickup) / bpb + 1e-6) };
        /* (2026-12-12: the hold is the style's electric piano when it has one loaded, else the string section; the plain band keeps its
           synthesised hold; a styled song whose strings are not there yet holds the bar with its bass alone) */
        const holdKeys = !!ki && sampleReady(ki), holdStr = !holdKeys && (!kit || STANDIN || sampleReady(STR));
        if (!bn.length) { /* nothing of the chord is free: the bass alone holds the bar */ }
        else if (holdKeys) keys(when, bn, dur * 0.95, 0.0095, ki, "c");
        else if (holdStr) section(when, bn, dur * 0.98, { ...SO("hold"), v: kit && kit.pad === "strings" ? 0.017 : 0.02, type: "triangle", attack: 0.3, release: 0.6, cutoff: 1700, q: 0.5, detune: 5, partials: 3, echo: 0.1, pan: "c" });
        if (holdKeys || holdStr) note(entry, bn, "chord", 0, (holdKeys ? dur * 0.95 + keysDo(ki, bn).ring : dur * 0.98) / spb, "v");      // (the span the voice really gets, as everywhere in the log)
        else plan(entry, bn, "chord", 0, dur * 0.98 / spb);      // (the string hold rests until its set is in, and is still written: plan())
        if (low) { const r0 = 12 * 3 + c.root, br = okv(r0) ? r0 : r0 + ((c.pcs[2] - c.root + 12) % 12); if (okv(br)) { bass(when, br, Math.min(dur, 1.8) * 0.9, 0.042, true); note(entry, br, "chord", 0, Math.min(dur, 1.8) * 0.9 / spb, "v"); } }
        log.push(entry);
        return true;
      } catch (e) { return false; }
    },
    /* The count-in and the drill's pass count-ins: drum sticks. */
    stick(when, accent, last = false) {
      if (!level || _sfxMuted) return false;
      pro = false;                       // the sticks are the old noise voice whatever the last beat was (play() sets `pro` again on the next beat)
      try {
      /* the LAST count-in beat is the "go": the same sticks, but a double-click (a quick flam just before the beat), louder, a
         higher click and a hat on top, so the downbeat of the song is announced instead of simply arriving. With a mic listening
         for a pianist the pitched click is left out and only the noise is played. */
      if (last) {
        noiseHit(Math.max(when - 0.045, audioBus().ac.currentTime), 0.2, "bandpass", 2400, 3, 0.04);
        hat(when, 0.9, false);
      }
      noiseHit(when, last ? 0.5 : accent ? 0.34 : 0.22, "bandpass", last ? 3000 : accent ? 2600 : 2200, 3, last ? 0.07 : 0.05);
      const f = last ? 2349 : accent ? 1760 : 1480;
      if (!(last && _micSafe)) {
        if (tag) tag("stick");
        const { ac } = audioBus(), o = ac.createOscillator(), g = ac.createGain();
        o.type = "sine"; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, when);
        g.gain.exponentialRampToValueAtTime(last ? 0.08 : accent ? 0.05 : 0.035, when + 0.002);
        g.gain.exponentialRampToValueAtTime(0.0001, last ? 0.05 + when : when + 0.03);
        o.connect(g); g.connect(node().mix); o.start(when); o.stop(when + 0.07);
        suppress(f, when, last ? 0.05 : 0.03);
      }
      return true;
      } catch (e) { return false; }   // a throw here must never reach the run: the caller then plays the plain click
    },
    /* P04 · a milestone sound in the song's key, booked on the next eighth of the band's own grid so it lands with the groove
       (never more than a third of a second late: past that it goes now). kind: fever · mega · mark · mark100 · ten · boss. The
       band's level does not matter — it is an effect, like the hit ding, and obeys only the mute. n: the combo, for "ten". */
    /* P05 · the game calls this on a Perfect (and stinger() calls it itself): the band steps back ~2 dB for ~110 ms. */
    duck(db = 2, ms = 110) { try { return hitDuck(db, ms); } catch (e) { return false; } },
    stinger(kind, n = 0) {
      try {
        if (_sfxMuted) return false;
        const { ac } = audioBus();
        let when = ac.currentTime + 0.02, beat = 0;
        if (grid && ac.currentTime - grid.at < 0.5) {
          const songNow = grid.song + (ac.currentTime - grid.at) * (grid.tempo || 1);
          const h = Math.ceil(((songNow - lead) / spb) * 2 - 1e-6), w = grid.toAudio(lead + (h / 2) * spb);
          beat = Math.max(0, h / 2);
          if (w >= ac.currentTime + 0.012 && w - ac.currentTime <= 0.34) when = w;
        }
        playStinger(kind, chordAt(beat), when, n);
        hitDuck(kind === "ten" ? 1.5 : 2.5, kind === "fever" || kind === "mega" || kind === "boss" ? 140 : 110, when);
        return true;
      } catch (e) { return false; }
    },
    /* P06 · the band notices a miss: the pitched voices close their low-pass to ~1.2 kHz over 80 ms and drop 4 dB, hold for a beat,
       then open again over 0.4 s. The drums are not on that bus, so the beat never goes. Gentle on purpose (no crowd, no boo). */
    miss() {
      try {
        if (!chain || !level || _sfxMuted) return false;
        const { ac } = audioBus(), t = ac.currentTime;
        const closed = t < dipUntil;                                  // a second miss while the first still holds: from where it is
        const beatSec = spb / ((grid && grid.tempo) || 1);
        const hold = t + 0.08 + beatSec;
        for (const b of chain.pits) {
          const f = b.pit.frequency, g = b.pitG.gain;
          f.cancelScheduledValues(t); g.cancelScheduledValues(t);
          f.setValueAtTime(closed ? 1200 : 20000, t); f.exponentialRampToValueAtTime(1200, t + 0.08);
          g.setValueAtTime(closed ? 0.63 : 1, t); g.linearRampToValueAtTime(0.63, t + 0.08);
          f.setValueAtTime(1200, hold); f.exponentialRampToValueAtTime(20000, hold + 0.4);
          g.setValueAtTime(0.63, hold); g.linearRampToValueAtTime(1, hold + 0.4);
        }
        dipUntil = hold + 0.4;
        return true;
      } catch (e) { return false; }
    },
  };
}

/* ── the game's own musical sounds: the hit ding, the milestone stingers, the result jingle ──
   They live here, beside the band, because they are built from the band's chord (chordAt) and use its voices' rules: every
   pitched note is blacklisted from the pitch detector (pitch and first overtone), and the voice for a pianist whose microphone is
   open is noise far above the piano (hfPing) — the detector low-passes at 2.6 kHz before it listens, so nothing up there is read
   as a note. They are effects, not band parts: they obey the mute and ignore the band's own level. */

/* one struck bell: a sine and its octave (the octave quieter and shorter), a fast attack, a decay. Its two pitches go on the
   detector's blacklist for as long as it rings. */
function bell(ac, bus, when, midi, dur, v, ring = 0.4) {
  const f = mtof(midi);
  if (!f || f > 4200) return;
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = "sine"; o.frequency.value = f;
  g.gain.setValueAtTime(0.0001, when);
  g.gain.exponentialRampToValueAtTime(v, when + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  o.connect(g); g.connect(bus); o.start(when); o.stop(when + dur + 0.03);
  if (ring > 0) {
    const o2 = ac.createOscillator(), g2 = ac.createGain();
    o2.type = "sine"; o2.frequency.value = f * 2;
    g2.gain.setValueAtTime(0.0001, when);
    g2.gain.exponentialRampToValueAtTime(v * ring, when + 0.003);
    g2.gain.exponentialRampToValueAtTime(0.0001, when + dur * 0.55);
    o2.connect(g2); g2.connect(bus); o2.start(when); o2.stop(when + dur * 0.55 + 0.03);
  }
  const until = Date.now() + Math.max(0, (when - ac.currentTime) * 1000) + dur * 1000 + 120;
  _accMarkSuppress(f, 50, until);
  if (ring > 0) _accMarkSuppress(f * 2, 50, until);
}
// a rising wash of noise that ends at `end` (the riser into a downbeat); `lo`/`hi` its band
function riser(ac, bus, end, len, v, lo, hi) {
  if (len < 0.05) return;
  const s = end - len;
  const src = ac.createBufferSource(); src.buffer = _accNoise(ac); src.loop = true;
  const bp = ac.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = 1.1;
  bp.frequency.setValueAtTime(lo, s); bp.frequency.exponentialRampToValueAtTime(hi, end);
  const g = ac.createGain(); g.gain.value = 0.0001;
  g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(v, end - 0.005); g.gain.exponentialRampToValueAtTime(0.0001, end + 0.04);
  src.connect(bp); bp.connect(g); g.connect(bus); src.start(s); src.stop(end + 0.06);
}
// a cymbal-ish crash: noise above `hp`, a long tail (unpitched)
function crashFx(ac, bus, when, v, hp, tail) {
  const src = ac.createBufferSource(); src.buffer = _accNoise(ac); src.loop = true;
  const f = ac.createBiquadFilter(); f.type = "highpass"; f.frequency.value = hp; f.Q.value = 0.6;
  const g = ac.createGain(); g.gain.value = 0.0001;
  g.gain.setValueAtTime(0.0001, when); g.gain.exponentialRampToValueAtTime(v, when + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, when + tail);
  src.connect(f); f.connect(g); g.connect(bus); src.start(when); src.stop(when + tail + 0.03);
}
// the notes of the chord playing now: root / third / fifth at an octave (C5 = 72)
function chordNotes(chord) {
  const pcs = chord && chord.pcs && chord.pcs.length >= 3 ? chord.pcs : [0, 4, 7];
  const root = chord && chord.root != null ? chord.root : pcs[0];
  const up = (pc) => ((pc - root) % 12 + 12) % 12;
  const R = (oct) => 12 * (oct + 1) + root;
  return { R, T: (oct) => R(oct) + up(pcs[1]), F: (oct) => R(oct) + up(pcs[2]), root };
}

/* The hit "ding": a short bell on a note of the chord playing right now, climbing through the chord's notes as the combo grows —
   in the song's key, unlike the C-major ladder it replaces. An effect, so it obeys the mute.
   P01 · graded: Perfect is the bell plus a sparkle an octave up and a tiny noise "tss"; Great is the bell; Good is softer, shorter,
   one partial. A pianist whose microphone is open gets the same three grades as noise far above the piano (a double ping at
   ~9 kHz, one at ~7 kHz, a single soft one at ~5.3 kHz) — before this a player on a real piano heard nothing for a hit at all. */
export function playChordDing(chord, combo, vol = 1, grade = "great") {
  try {
    if (_sfxMuted) return;
    const gr = grade === "perfect" ? 3 : grade === "good" ? 1 : 2;
    if (_micSafe) {
      const { ac, bus } = audioBus(), t0 = ac.currentTime;
      if (gr === 3) { hfPing(ac, bus, t0, 9000, 0.75 * vol, 0.045); hfPing(ac, bus, t0 + 0.06, 9800, 0.6 * vol, 0.05); }
      else if (gr === 2) hfPing(ac, bus, t0, 7000, 0.62 * vol, 0.045);
      else hfPing(ac, bus, t0, 5300, 0.36 * vol, 0.035);
      return;
    }
    const pcs = chord && chord.pcs && chord.pcs.length ? chord.pcs : [0, 4, 7];
    const i = Math.max(0, combo - 1) % (pcs.length * 2);
    const f = mtof(12 * (i < pcs.length ? 6 : 7) + (pcs[i % pcs.length] % 12));
    if (!f) return;
    const { ac, bus } = audioBus(), t0 = ac.currentTime;
    const until = Date.now() + 380;
    _accMarkSuppress(f, 50, until);
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = "sine"; o.frequency.value = f;
    const tail = gr === 1 ? 0.13 : 0.22;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime((gr === 1 ? 0.07 : 0.11) * vol, t0 + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + tail);
    o.connect(g); g.connect(bus); o.start(t0); o.stop(t0 + tail + 0.03);
    if (gr === 3 && f * 2 <= 8400) {                 // the sparkle: the octave above, brief, with a puff of noise on top
      _accMarkSuppress(f * 2, 50, until);
      const s = ac.createOscillator(), sg = ac.createGain();
      s.type = "sine"; s.frequency.value = f * 2;
      sg.gain.setValueAtTime(0.0001, t0 + 0.012);
      sg.gain.exponentialRampToValueAtTime(0.05 * vol, t0 + 0.017);
      sg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.16);
      s.connect(sg); sg.connect(bus); s.start(t0 + 0.012); s.stop(t0 + 0.19);
      const n = ac.createBufferSource(); n.buffer = _accNoise(ac); n.loop = true;
      const nf = ac.createBiquadFilter(); nf.type = "highpass"; nf.frequency.value = 7000; nf.Q.value = 0.7;
      const ng = ac.createGain(); ng.gain.value = 0.0001;
      ng.gain.setValueAtTime(0.0001, t0); ng.gain.exponentialRampToValueAtTime(0.03 * vol, t0 + 0.002); ng.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.04);
      n.connect(nf); nf.connect(ng); ng.connect(bus); n.start(t0); n.stop(t0 + 0.06);
    }
  } catch (e) {}
}

/* P04 · the milestone stingers. Each is built from the chord playing at that moment, so in D minor or F♯ major it is in D minor or
   F♯ major (the fixed C-E-G-C arpeggio it replaces clashed with the band in every key but C):
     fever    a rising chord-tone run into a riser that lands on the grid, then a long top note
     mega     the same run an octave up with a second voice a fifth above it, and a short sub boom
     mark     a two-note bell figure (fifth, then the octave of the root) — a combo mark at 25/50/75 % of the song
     mark100  the figure, a rising third note and a shimmering tail — the 100 % mark
     ten      a small two-note ping every ten notes in a row
     boss     a long run up two octaves of the chord, a held pair and a crash
   `when` is the audio time to land on (band.stinger() hands it the next eighth of the band's grid). A pianist's microphone gets
   noise instead: ping shimmers and an unpitched riser, nothing in the piano's range. Nothing lasts more than about 1.2 s. */
export function playStinger(kind, chord, when, n = 0) {
  try {
    if (_sfxMuted) return;
    const { ac, bus } = audioBus();
    const t0 = Math.max(ac.currentTime + 0.005, when), room = t0 - ac.currentTime;
    const { R, T, F } = chordNotes(chord);
    const tones = [R(5), T(5), F(5)].map((m) => m % 12);
    const nearestTone = (m) => { let best = m, d = 99; for (let x = m - 3; x <= m + 3; x++) if (tones.includes(((x % 12) + 12) % 12) && Math.abs(x - m) < d) { d = Math.abs(x - m); best = x; } return best; };
    const mic = _micSafe;
    const hf = (dt, f, v, tail) => hfPing(ac, bus, t0 + dt, f, v, tail);
    if (kind === "fever" || kind === "mega") {
      const mega = kind === "mega";
      riser(ac, bus, t0, Math.min(room, 0.32), mic ? 0.5 : 0.06, mic ? 5000 : 1500, mic ? 9500 : 6500);
      if (mic) {
        (mega ? [5300, 6300, 7600, 9000, 9800] : [4300, 5300, 6300, 8300]).forEach((f, i) => hf(i * 0.065, f, 0.9, 0.16));
        if (mega) crashFx(ac, bus, t0 + 0.1, 0.07, 6000, 0.5);
      } else {
        const o = mega ? 6 : 5, run = [R(o), T(o), F(o), R(o + 1)];
        run.forEach((m, i) => {
          bell(ac, bus, t0 + i * 0.07, m, 0.34, 0.085);
          if (mega) bell(ac, bus, t0 + i * 0.07 + 0.012, nearestTone(m + 7), 0.3, 0.05);       // the second voice, a fifth above (snapped to the chord: a bare +7 on the third or fifth is a 7th/9th)
        });
        bell(ac, bus, t0 + 0.28, F(o + 1), 0.6, 0.06);
        if (mega) {                                                                 // a short sub boom under the downbeat
          const b = ac.createOscillator(), bg = ac.createGain();
          b.type = "sine"; b.frequency.setValueAtTime(95, t0); b.frequency.exponentialRampToValueAtTime(42, t0 + 0.28);
          bg.gain.setValueAtTime(0.0001, t0); bg.gain.exponentialRampToValueAtTime(0.16, t0 + 0.006); bg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.32);
          b.connect(bg); bg.connect(bus); b.start(t0); b.stop(t0 + 0.35);
          _accMarkSuppress(65, 1100, Date.now() + Math.max(0, room * 1000) + 420);
        }
      }
    } else if (kind === "mark" || kind === "mark100") {
      const big = kind === "mark100";
      if (mic) {
        hf(0, 6300, 0.9, 0.16); hf(0.11, 9000, 0.9, 0.2);
        if (big) { hf(0.2, 7600, 0.8, 0.25); hf(0.3, 9600, 0.45, 0.6); }
      } else {
        bell(ac, bus, t0, F(5), 0.4, 0.09); bell(ac, bus, t0 + 0.11, R(6), 0.5, 0.09);
        if (big) {
          bell(ac, bus, t0 + 0.22, T(6), 0.5, 0.075);
          bell(ac, bus, t0 + 0.32, R(7), 0.85, 0.05, 0.5);                            // the shimmer tail
          bell(ac, bus, t0 + 0.4, F(6), 0.7, 0.035, 0.6);
        }
      }
    } else if (kind === "ten") {
      if (mic) { hf(0, 6800, 0.6, 0.1); hf(0.09, 8600, 0.55, 0.12); }
      else { bell(ac, bus, t0, R(6), 0.26, 0.06); bell(ac, bus, t0 + 0.09, F(6), 0.34, 0.06); }
      if (n >= 50 && n % 50 === 0) { if (mic) hf(0.18, 9600, 0.5, 0.2); else bell(ac, bus, t0 + 0.18, R(7), 0.5, 0.045); }
    } else if (kind === "boss") {
      riser(ac, bus, t0, Math.min(room, 0.3), mic ? 0.45 : 0.06, mic ? 5000 : 1500, mic ? 9500 : 6500);
      if (mic) {
        [4300, 5000, 5800, 6700, 7800, 9200].forEach((f, i) => hf(i * 0.06, f, 0.85, 0.14));
        crashFx(ac, bus, t0 + 0.38, 0.1, 6000, 0.9);
      } else {
        [R(5), T(5), F(5), R(6), T(6), F(6)].forEach((m, i) => bell(ac, bus, t0 + i * 0.06, m, 0.34, 0.08));
        bell(ac, bus, t0 + 0.36, R(6), 0.8, 0.07); bell(ac, bus, t0 + 0.36, F(6), 0.8, 0.055); bell(ac, bus, t0 + 0.36, R(7), 0.8, 0.04);
        crashFx(ac, bus, t0 + 0.36, 0.12, 4800, 0.9);
      }
    } else return;
  } catch (e) {}
}

/* P12 · the end of a run: a short sequence timed to the result card (its stars appear 0.15 s + 0.28 s each after it mounts, its medal
   slots 0.9 s + 0.35 s each, and its two numbers count up over 0.7-0.9 s — the delays are in SongPlayOverlay).
     a count-up tick under the numbers (noise, rising),
     one ping per star on the chord's root, fifth and octave,
     3 stars: a brass-like swell on the chord and the room clapping (P11, scaled by the stars),
     a bell for each new medal,
     0 stars: only a soft two-chord cadence (the chord a fifth above, then home) — nobody is scolded.
   The microphone is closed by then (finishSong); if one were still open the pitched notes become pings. `chord` is the song's
   last chord. */
export function playResultJingle(stars, chord, opts: any = {}) {
  try {
    if (_sfxMuted) return false;
    const { ac, bus } = audioBus();
    const t0 = ac.currentTime + 0.02 + Math.max(0, opts.delay || 0);
    const s = Math.max(0, Math.min(3, Math.floor(stars || 0)));
    const medals = Math.max(0, Math.min(4, Math.floor(opts.medals || 0)));
    const { R, T, F } = chordNotes(chord);
    const mic = _micSafe;
    // the count-up: twelve ticks along the ease-out the numbers follow, climbing in pitch (noise)
    for (let i = 0; i < 12; i++) hfPing(ac, bus, t0 + 0.9 * (1 - Math.pow(1 - (i + 1) / 12, 1 / 3)), 3200 + i * 260, 0.22, 0.02);
    if (s === 0) {
      if (!mic) {
        const dom = { root: (chordNotes(chord).root + 7) % 12, pcs: [7, 11, 2].map((x) => (x + chordNotes(chord).root) % 12) };
        const D = chordNotes(dom), C = chordNotes(chord);
        [D.R(5), D.T(5), D.F(5)].forEach((m, k) => bell(ac, bus, t0 + 0.2 + k * 0.05, m, 0.7, 0.045));
        [C.R(5), C.T(5), C.F(5), C.R(6)].forEach((m, k) => bell(ac, bus, t0 + 0.75 + k * 0.05, m, 1.0, 0.045));
      }
      return true;
    }
    for (let i = 0; i < s; i++) {
      const at = t0 + 0.15 + i * 0.28;
      if (mic) { hfPing(ac, bus, at, 6000 + i * 1400, 0.85, 0.2); continue; }
      bell(ac, bus, at, i === 0 ? R(6) : i === 1 ? F(6) : R(7), 0.55, 0.1, 0.5);
      hfPing(ac, bus, at, 7600 + i * 900, 0.5, 0.18);
    }
    const lastStar = t0 + 0.15 + (s - 1) * 0.28;
    if (s === 3 && !mic) {                                    // the brass-like swell: three saws on the chord, a filter that opens
      const sw = lastStar - ac.currentTime + 0.02, dur = 1.1;
      const lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.Q.value = 0.8;
      lp.frequency.setValueAtTime(700, lastStar); lp.frequency.exponentialRampToValueAtTime(3000, lastStar + 0.45);
      const g = ac.createGain();
      g.gain.setValueAtTime(0.0001, lastStar); g.gain.exponentialRampToValueAtTime(0.05, lastStar + 0.4); g.gain.exponentialRampToValueAtTime(0.0001, lastStar + dur);
      lp.connect(g); g.connect(bus);
      const until = Date.now() + Math.max(0, sw * 1000) + dur * 1000 + 150;
      for (const m of [R(4), F(4), R(5)]) {
        for (const d of [-7, 7]) {
          const o = ac.createOscillator(); o.type = "sawtooth"; o.frequency.value = mtof(m); o.detune.value = d;
          const og = ac.createGain(); og.gain.value = 0.5;
          o.connect(og); og.connect(lp); o.start(lastStar); o.stop(lastStar + dur + 0.03);
        }
        for (let k = 1; k <= 3; k++) _accMarkSuppress(mtof(m) * k, 45, until);
      }
    }
    playCrowd(s, undefined, lastStar - ac.currentTime + 0.1);
    for (let k = 0; k < medals; k++) {
      const at = t0 + 0.9 + k * 0.35;
      if (mic) hfPing(ac, bus, at, 8200, 0.7, 0.3); else bell(ac, bus, at, R(7), 0.7, 0.08, 0.5);
    }
    return true;
  } catch (e) { return false; }
}
