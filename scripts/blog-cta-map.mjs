/* blog-cta-map.mjs — where the "Try this lesson now, no sign-up" block of a blog article points (D3, owner 2026-11-30).
   Order of preference, first match wins:
     1. a lesson: a starter song that matches the article's topic, opened in the app with /?song=<id> (a guest may play it, no account; App.tsx handles ?song=);
     2. the static song page /songs/<lang>/<slug>.html (th / en / zh only: the other languages use the English page) when the article slug names a song that has one;
     3. the app itself, /?utm... (no song).
   Every link carries utm_source=blog&utm_medium=seo&utm_campaign=<slug>&lg=<lang>&aid=<article id>. `aid` is "<lang>.<slug>": stable, readable, the same for a page rendered from the
   database and one patched in place. Pure functions, no I/O except the optional song-page lookup passed in by the caller. */
const SITE = "https://www.tigaalpha.com";
// Dec 31 Thai conversion audit: exact approved topics with no matching direct lesson.
// An explicit Learning Path is more honest than opening an unrelated starter song.
export const TH_PRACTICE_CTA = Object.freeze([
  "practice-15-minutes-5-methods",
  "tiga-alpha-controlling-pianissimo-touch",
  "tiga-alpha-five-finger-position-c-g",
  "tiga-alpha-five-minute-warm-up-routine",
  "tiga-alpha-left-hand-leaps-piano",
  "tiga-alpha-left-hand-melody-practice",
  "tiga-alpha-slow-practice-with-purpose",
  "piano-trills-even-technique",
  "alberti-bass-even-accompaniment",
  "sequence-melody-repeated-at-new-pitch",
  "wired-usb-and-wireless-midi-connection",
  "dynamics-markings-pp-to-ff-reading",
  "primary-chords-one-four-five",
  "beginner-black-keys-groups-of-two-and-three",
  "microphone-vs-midi-how-an-app-hears-piano",
  "beam-grouping-eighth-notes",
]);

// [pattern on the article slug, SONGS id in songs-data.ts] — checked in order; a song named in the slug beats a general topic
export const LESSON_RULES = [
  [/twinkle/, "twinkle"], [/ode-to-joy|ode_to_joy/, "ode"], [/fur-elise|für-elise|elise/, "furelise"], [/happy-birthday|birthday/, "birthday"], [/jingle/, "jingle"],
  [/mary-had|mary-s-lamb/, "mary"], [/canon/, "canon_d"], [/hot-cross/, "hot_cross_buns"], [/row-row|row-your/, "row"], [/london-bridge/, "london"], [/when-the-saints|saints/, "saints"],
  [/scale|major-minor|key-signature|arpeggio/, "scale"],
  [/beginner|first-lesson|first-song|learn-piano|start|kids|child|parent|adult|self-taught|easy|simple|finger|hand|posture|note-reading|read-music|sight/, "twinkle"],
];
export function lessonFor(slug) {
  const s = String(slug || "").toLowerCase();
  for (const [re, id] of LESSON_RULES) if (re.test(s)) return id;
  return null;
}
export const articleId = (lang, slug) => `${lang}.${slug}`;
/* `songPage(lang, slug)` (optional) says whether /songs/<lang>/<slug>.html exists; without it step 2 is skipped. */
export const ES_INTENT_CTA = Object.freeze({"arpeggio-practice-thumb-passing-broken-chord-piano-es":"pathway","practicing-scales-with-a-relaxed-thumb-es":"scale","scale-degrees-tonic-and-dominant-es":"scale","shifting-accents-for-even-scales-piano-es":"scale","block-chords-before-broken-chords-practice-es":"pathway","chord-inversions-first-and-second-es":"pathway","dominant-seventh-chord-tension-and-rest-es":"pathway","ai-generated-sight-reading-exercises-es":"pathway","eighth-note-beams-grouping-to-read-rhythm-es":"pathway","calando-quieter-and-slower-piano-es":"pathway"});
export const FR_PATHWAY_CTA = Object.freeze(["repeated-notes-changing-fingers-fr"]);
export function ctaHref(lang, slug, songPage) {
  const utm = `utm_source=blog&utm_medium=seo&utm_campaign=${encodeURIComponent(slug)}&lg=${lang}&aid=${encodeURIComponent(articleId(lang, slug))}`;
  if (lang === "th" && TH_PRACTICE_CTA.includes(slug)) return `${SITE}/?${utm}#pathway`;
  if (lang === "es" && Object.hasOwn(ES_INTENT_CTA, slug)) return ES_INTENT_CTA[slug] === "scale" ? `${SITE}/?song=scale&${utm}` : `${SITE}/?${utm}#pathway`;
  if (lang === "fr" && FR_PATHWAY_CTA.includes(slug)) return `${SITE}/?${utm}#pathway`;
  const id = lessonFor(slug);
  if (id) return `${SITE}/?song=${encodeURIComponent(id)}&${utm}`;
  if (songPage) {
    const l = ["th", "en", "zh"].includes(lang) ? lang : "en";
    const parts = String(slug).toLowerCase().split("-").filter((w) => w.length > 3);
    for (const w of parts) if (songPage(l, w)) return `${SITE}/songs/${l}/${w}.html?${utm}`;
  }
  return `${SITE}/?${utm}`;
}
