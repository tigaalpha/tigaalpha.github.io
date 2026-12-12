# Band samples

## Soundfont instruments (acoustic_bass, electric_bass_finger, electric_piano_1, acoustic_guitar_nylon)

The basses, the electric piano and the nylon guitar of the Play Along backing band come from the **FluidR3_GM** General MIDI
soundfont, as pre-rendered by [gleitz/midi-js-soundfonts](https://github.com/gleitz/midi-js-soundfonts) (generated from FluidR3_GM.sf2).
That repository states: "Released under Creative Commons Attribution 3.0 license" (https://creativecommons.org/licenses/by/3.0/us/).

Only every 3rd note of each instrument is kept (see manifest.json); the files are the files as published.
Attribution: FluidR3_GM soundfont, via gleitz/midi-js-soundfonts, CC BY 3.0.
(Until 2026-12-12 the band's strings, pizzicato, brass, harp and flute were patches of this soundfont as well. They are retired:
recordings of players, below, take their place.)

## The player's piano (acoustic_grand_piano)

The same soundfont, the same repository and the same licence as above (every 3rd note from C2 to C8).

## Drum kit (drum_kit)

One-shots of the standard drum kit of the same **FluidR3_GM** soundfont (kick, side stick, snare, clap, three toms, closed and open
hi-hat, crash, ride, tambourine; the file name is the General MIDI drum key). The repository above does not render the percussion
bank, so these files come from [surikov/webaudiofontdata](https://github.com/surikov/webaudiofontdata)
(`sound/128<key>_0_FluidR3_GM_sf2_file.js`, MP3 data taken out unchanged), which names the FluidR3 licence as its source.
FluidR3 is by Frank Wen (copyright 2000-2002, 2008) and was released under the MIT licence; it is credited here under the same
attribution as the instruments above.
Attribution: FluidR3_GM soundfont by Frank Wen, via surikov/webaudiofontdata.

## Recorded orchestra (strings_ens, strings_reg, strings_trem, strings_pizz, strings_pizz_rr, horn_sus, oboe_vib, brass_stab, harp_real, flute_vib, glockenspiel, timpani, timpani_rr)

Recordings of real players from **VSCO-2 Community Edition** (Versilian Studios Chamber Orchestra 2: Community Edition), recorded by
Sam Gossner and Simon Dalzell, sample cutting by Elan Hickler / Soundemote: https://github.com/sgossner/VSCO-2-CE (branch SFZ).
Licence: **CC0 1.0 Universal** (the LICENSE file of that repository): no attribution is required; it is given here all the same.
The files were processed (scripts/build-band-samples.mjs) and encoded as mono MP3.

The strings (strings_ens, strings_reg, strings_trem, strings_pizz, strings_pizz_rr), the horn, the oboe, the harp and the brass
(horn_sus, oboe_vib, harp_real, brass_stab), 2026-12-12: the loud dynamic layer of the violin, viola and cello sections (sustained
with vibrato, tremolo, pizzicato in two round-robin takes), of the French horn, the oboe, the harp, and of trumpet, horn and tenor
trombone playing staccato. Each recording is cut where it speaks, a sustained one has its level held even over the length of the
note, and it is retuned by the cents it measured off its nominal pitch. The string sets and the brass are LAYERED: a note is several
sections playing the same pitch, crossed over by register (strings_reg: one section per note); a section that was not recorded at a
pitch is resampled from its nearest recording, by 2 semitones at most (3 in a few notes of the tremolo and the brass). Every note
of a set is set to the same level and shortened with a fade. Which recording plays which note, at which ratio and weight, is
scripts/band-sample-cuts.json.

The flute: cut where the recording speaks (the slow start of the breath is left out), the level held even over the length of the
note, every note set to the same level, shortened with a fade. The glockenspiel and the timpani (its loud layer, two round-robin
takes): cut at their onset, levelled, shortened with a fade; the glockenspiel is filed an octave above the key it is mapped to
(where it sounds) and the timpani retuned by 50 cents.
