"use client";

import { useEffect, useMemo, useRef, type MouseEvent, type PointerEvent } from "react";
import { createLongPress } from "./long-press";

// Props to spread on the element that should react to a long press (touch hold,
// mouse hold or right click). The element's own onClick keeps working for a
// normal tap; the click that ends a long press is swallowed.
export function useLongPress(onLongPress: () => void) {
  const latest = useRef(onLongPress);
  useEffect(() => {
    latest.current = onLongPress;
  });

  const press = useMemo(
    () =>
      createLongPress(() => ({
        onLongPress: () => {
          // A short buzz tells the finger the press registered (Android; ignored elsewhere).
          try {
            navigator.vibrate?.(12);
          } catch {
            // not allowed / not supported
          }
          latest.current();
        },
      })),
    []
  );
  useEffect(() => () => press.cancel(), [press]);

  return {
    onPointerDown: (e: PointerEvent) => press.down(e),
    onPointerMove: (e: PointerEvent) => press.move(e),
    onPointerUp: () => press.up(),
    onPointerCancel: () => press.cancel(),
    onPointerLeave: () => press.cancel(),
    onContextMenu: (e: MouseEvent) => {
      e.preventDefault();
      press.contextMenu();
    },
    onClickCapture: (e: MouseEvent) => {
      if (press.consumeClick()) {
        e.preventDefault();
        e.stopPropagation();
      }
    },
  };
}
