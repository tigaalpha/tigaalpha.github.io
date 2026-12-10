# Band samples

Instrument samples for the Play Along backing band come from the **FluidR3_GM** General MIDI soundfont, as pre-rendered by
[gleitz/midi-js-soundfonts](https://github.com/gleitz/midi-js-soundfonts) (generated from FluidR3_GM.sf2).
That repository states: "Released under Creative Commons Attribution 3.0 license" (https://creativecommons.org/licenses/by/3.0/us/).

Only every 3rd note of a few instruments is kept (see manifest.json); the files were not otherwise processed.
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
The files were cut at their onset, levelled, shortened with a fade and encoded as mono MP3 (scripts/build-band-samples.mjs):
the soft dynamic layer of the sustained strings and the flute, the loud layer and two round-robin takes of the timpani.
