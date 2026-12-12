/* ── rest-point.ts — "is anything open over the page right now?" (owner, 2026-12-12) ──
   The Auto Teaching card and the large level-up / badge card may only come up at a rest point (learner-signal.ts
   isRestPoint: a page from a short list, nothing open over it, no key played for a few seconds). The first two parts are a
   pure rule; this file is the eyes for the middle one.

   It does not keep a list of overlays. PianoApp has more than forty of them (a song, a practice round, sight-reading, the
   camera, the voice tutor, a quiz, the shop, a result screen, a dialog ...) and the next one will not be on anybody's
   list, which is exactly how the card came to land on top of activities. It LOOKS instead: at a few points down the
   middle of the screen it asks the browser which element is in front, and climbs from it to the app's root. A page's own
   content is ordinary flow; anything laid over the page is position:fixed (or lives outside the root). So a new overlay
   is "open" from the day it is written.

   Honest limits: a thing that covers only a corner or an edge of the screen is not seen (the tab bar, a toast, the
   header: on purpose), and a page whose own body is position:fixed reads as "open" for ever, which errs on the quiet
   side. Anything that throws also answers "open". */

/* `ignore`: a selector of things that are not part of the question (the celebration asking whether it may be a card must
   not count itself). */
export function overlayOpenNow(ignore?: string): boolean {
  try {
    if (typeof document === "undefined" || typeof window === "undefined") return true;
    const root = document.querySelector(".tg");
    if (!root) return true;
    const W = window.innerWidth, H = window.innerHeight;
    if (!(W > 0 && H > 0)) return true;
    for (const fy of [0.3, 0.5, 0.7]) {
      const stack = document.elementsFromPoint(W / 2, H * fy) || [];
      const el = stack.find(e => !(ignore && (e as Element).closest && (e as Element).closest(ignore)));
      if (!el || el === document.documentElement || el === document.body) continue;
      if (!root.contains(el)) return true;                       // drawn outside the app's root: laid over it
      for (let n: Element | null = el; n && n !== root; n = n.parentElement) {
        if (getComputedStyle(n).position === "fixed") return true;
      }
    }
    return false;
  } catch (e) { return true; }
}

/* For the Auto Teaching card: a celebration or an EXP toast on screen means something has just happened; it is not a
   rest point until they are gone (the toast rule is plan 28 · A2, kept). The song and practice layers are named only as
   a short cut: a tip can wait through a whole song, and one class lookup is cheaper than looking at the screen three
   times a second. Leaving them out would change nothing (the look finds them). */
export function restBlockedByOverlay(): boolean {
  try { if (document.querySelector(".lvup, .lvmini, .exptoast, .songov, .practiceov")) return true; } catch (e) { return true; }
  return overlayOpenNow();
}
