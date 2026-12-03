"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** Distance scrolled down before the toolbar hides, so small movements do not flicker it. */
const HIDE_AFTER_PX = 24;
const TOP_ZONE_PX = 80;

/**
 * Hides the reading toolbar while the reader scrolls down into the text and brings it back
 * when they scroll up, reach the top, or tap the page.
 */
export function useAutoHide() {
  const [hidden, setHidden] = useState(false);
  const lastY = useRef(0);
  const travelled = useRef(0);

  useEffect(() => {
    lastY.current = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const delta = y - lastY.current;
      lastY.current = y;
      if (y < TOP_ZONE_PX || delta < -4) {
        travelled.current = 0;
        setHidden(false);
        return;
      }
      travelled.current += Math.max(0, delta);
      if (travelled.current > HIDE_AFTER_PX) setHidden(true);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /** Tapping the page toggles the toolbar, unless the tap was on a link or control. */
  const onPageTap = useCallback((event: React.MouseEvent) => {
    if ((event.target as HTMLElement).closest("a, button, select, input")) return;
    if (window.getSelection()?.toString()) return;
    travelled.current = 0;
    setHidden((h) => !h);
  }, []);

  /** Shows or hides the toolbar directly, for views that decide it themselves (Candy). */
  const setVisible = useCallback((visible: boolean) => setHidden(!visible), []);

  return { hidden, onPageTap, show: () => setHidden(false), setVisible };
}
