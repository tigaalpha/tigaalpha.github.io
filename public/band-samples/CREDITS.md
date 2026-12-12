# Band samples

Instrument samples for the Play Along backing band come from the **FluidR3_GM** General MIDI soundfont, as pre-rendered by
[gleitz/midi-js-soundfonts](https://github.com/gleitz/midi-js-soundfonts) (generated from FluidR3_GM.sf2).
That repository states: "Released under Creative Commons Attribution 3.0 license" (https://creativecommons.org/licenses/by/3.0/us/).

Only every 3rd note of a few instruments is kept (see manifest.json). Two of them were processed (scripts/build-band-samples.mjs),
which the licence allows: the string ensemble and the flute are cut where the note speaks, their level is held even over the length
of the note, every note is set to the same level, and the files are encoded again as mono MP3. The others are the files as published.
Attribution: FluidR3_GM soundfont, via gleitz/midi-js-soundfonts, CC BY 3.0.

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

## Recorded orchestra (cello_section, violin_section, flute_vib, glockenspiel, timpani, timpani_rr)

Recordings of real players from **VSCO-2 Community Edition** (Versilian Studios Chamber Orchestra 2: Community Edition), recorded by
Sam Gossner and Simon Dalzell, sample cutting by Elan Hickler / Soundemote: https://github.com/sgossner/VSCO-2-CE (branch SFZ).
Licence: **CC0 1.0 Universal** (the LICENSE file of that repository): no attribution is required; it is given here all the same.
The files were processed (scripts/build-band-samples.mjs) and encoded as mono MP3. The sustained cello and violin sections (their
loud dynamic layer) and the flute: cut where the recording speaks (the slow start of the bow or the breath is left out), the level
held even over the length of the note, every note set to the same level, shortened with a fade. The glockenspiel and the timpani
(its loud layer, two round-robin takes): cut at their onset, levelled, shortened with a fade; the glockenspiel is filed an octave
above the key it is mapped to (where it sounds) and the timpani retuned by 50 cents.
