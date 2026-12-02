// Long-press ("กดค้าง") detection as a small state machine with no DOM or React
// in it, so it can be unit-tested with fake timers. The row component wires its
// pointer events to it (see use-long-press.ts).
//
// Why a timer and not only `contextmenu`: Android Chrome raises `contextmenu`
// for a long press, but only after its own ~500 ms and only on some elements,
// iOS Safari never does for a button, and a finger that slides away has to
// cancel the press. Both paths are handled and deduplicated here: whichever
// fires first calls onLongPress once, and the click that follows the finger
// lifting is swallowed (consumeClick) so the row does not ALSO open its chat.

export interface PointerPoint {
  clientX: number;
  clientY: number;
  button?: number;
}

export interface LongPressOptions {
  onLongPress: () => void;
  delayMs?: number;
  // A finger that moves further than this is scrolling, not pressing.
  tolerancePx?: number;
}

export const LONG_PRESS_MS = 450;
export const LONG_PRESS_TOLERANCE_PX = 10;

export function createLongPress(getOptions: () => LongPressOptions) {
  let timer: ReturnType<typeof setTimeout> | null = null;
  let origin: { x: number; y: number } | null = null;
  let fired = false;
  // A pointer is down (touch or left button). A right click never sets this.
  let pressing = false;

  function cancel() {
    if (timer !== null) clearTimeout(timer);
    timer = null;
    origin = null;
  }

  return {
    down(e: PointerPoint) {
      // Only the primary button / a touch; a right click goes through contextMenu().
      if (e.button !== undefined && e.button > 0) return;
      cancel();
      fired = false;
      pressing = true;
      origin = { x: e.clientX, y: e.clientY };
      const { delayMs = LONG_PRESS_MS } = getOptions();
      timer = setTimeout(() => {
        timer = null;
        origin = null;
        fired = true;
        getOptions().onLongPress();
      }, delayMs);
    },
    move(e: PointerPoint) {
      if (!origin) return;
      const { tolerancePx = LONG_PRESS_TOLERANCE_PX } = getOptions();
      if (Math.hypot(e.clientX - origin.x, e.clientY - origin.y) > tolerancePx) cancel();
    },
    up() {
      pressing = false;
      cancel();
    },
    cancel() {
      pressing = false;
      cancel();
    },
    // Browser context menu (right click, or the long-press menu on Android).
    // Always returns true: the caller prevents the default menu.
    contextMenu(): boolean {
      if (!fired) {
        cancel();
        // Only a press that is still going on is followed by a click to swallow;
        // a mouse right click is not.
        fired = pressing;
        getOptions().onLongPress();
      }
      return true;
    },
    // True once after a long press that already ran: the click that ends the
    // press must not be treated as a tap.
    consumeClick(): boolean {
      if (!fired) return false;
      fired = false;
      return true;
    },
    // For tests and for unmounting.
    get pending(): boolean {
      return timer !== null;
    },
  };
}

export type LongPress = ReturnType<typeof createLongPress>;
