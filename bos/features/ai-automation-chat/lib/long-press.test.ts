import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LONG_PRESS_MS, createLongPress } from "./long-press";

describe("long press", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  function make() {
    const onLongPress = vi.fn();
    const lp = createLongPress(() => ({ onLongPress }));
    return { lp, onLongPress };
  }
  const at = (x: number, y: number, button = 0) => ({ clientX: x, clientY: y, button });

  it("fires once after the delay while the finger stays put", () => {
    const { lp, onLongPress } = make();
    lp.down(at(10, 10));
    vi.advanceTimersByTime(LONG_PRESS_MS - 1);
    expect(onLongPress).not.toHaveBeenCalled();
    vi.advanceTimersByTime(2);
    expect(onLongPress).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(5000);
    expect(onLongPress).toHaveBeenCalledTimes(1);
  });

  it("a tap (released early) never fires and its click is NOT swallowed", () => {
    const { lp, onLongPress } = make();
    lp.down(at(10, 10));
    vi.advanceTimersByTime(120);
    lp.up();
    vi.advanceTimersByTime(2000);
    expect(onLongPress).not.toHaveBeenCalled();
    expect(lp.consumeClick()).toBe(false);
  });

  it("a finger that slides (scrolling) cancels the press, small jitter does not", () => {
    const { lp, onLongPress } = make();
    lp.down(at(10, 10));
    lp.move(at(13, 12));
    vi.advanceTimersByTime(LONG_PRESS_MS + 10);
    expect(onLongPress).toHaveBeenCalledTimes(1);

    const second = make();
    second.lp.down(at(10, 10));
    second.lp.move(at(10, 40));
    vi.advanceTimersByTime(LONG_PRESS_MS + 10);
    expect(second.onLongPress).not.toHaveBeenCalled();
  });

  it("swallows exactly the click that ends a long press, then taps work again", () => {
    const { lp } = make();
    lp.down(at(5, 5));
    vi.advanceTimersByTime(LONG_PRESS_MS + 1);
    lp.up();
    expect(lp.consumeClick()).toBe(true);
    expect(lp.consumeClick()).toBe(false);
    lp.down(at(5, 5));
    lp.up();
    expect(lp.consumeClick()).toBe(false);
  });

  it("a stale long press is cleared by the next pointer down", () => {
    const { lp } = make();
    lp.down(at(5, 5));
    vi.advanceTimersByTime(LONG_PRESS_MS + 1);
    lp.up(); // the sheet opened, so no click ever arrived
    lp.down(at(5, 5));
    lp.up();
    expect(lp.consumeClick()).toBe(false);
  });

  it("the browser's long-press menu and the timer do not both fire", () => {
    const early = make();
    early.lp.down(at(1, 1));
    vi.advanceTimersByTime(200);
    expect(early.lp.contextMenu()).toBe(true); // menu first
    vi.advanceTimersByTime(LONG_PRESS_MS);
    expect(early.onLongPress).toHaveBeenCalledTimes(1);
    expect(early.lp.consumeClick()).toBe(true);

    const late = make();
    late.lp.down(at(1, 1));
    vi.advanceTimersByTime(LONG_PRESS_MS + 1); // timer first
    late.lp.contextMenu();
    expect(late.onLongPress).toHaveBeenCalledTimes(1);
  });

  it("a mouse right click opens it too, without swallowing the next click", () => {
    const { lp, onLongPress } = make();
    lp.down(at(1, 1, 2)); // right button: ignored by the timer
    vi.advanceTimersByTime(LONG_PRESS_MS * 2);
    expect(onLongPress).not.toHaveBeenCalled();
    lp.contextMenu();
    expect(onLongPress).toHaveBeenCalledTimes(1);
    expect(lp.consumeClick()).toBe(false);
  });

  it("cancel() stops a pending press (pointercancel / unmount)", () => {
    const { lp, onLongPress } = make();
    lp.down(at(1, 1));
    expect(lp.pending).toBe(true);
    lp.cancel();
    expect(lp.pending).toBe(false);
    vi.advanceTimersByTime(LONG_PRESS_MS * 3);
    expect(onLongPress).not.toHaveBeenCalled();
  });
});
