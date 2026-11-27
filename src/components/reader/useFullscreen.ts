"use client";

import { useCallback, useSyncExternalStore } from "react";

function subscribe(notify: () => void): () => void {
  document.addEventListener("fullscreenchange", notify);
  return () => document.removeEventListener("fullscreenchange", notify);
}

const never = () => () => {};

/**
 * Full-screen reading through the browser's Fullscreen API. `supported` is false where the
 * browser does not allow it (for example iPhone Safari), so the control can be left out.
 */
export function useFullscreen() {
  const supported = useSyncExternalStore(
    never,
    () => document.fullscreenEnabled === true,
    () => false,
  );
  const active = useSyncExternalStore(
    subscribe,
    () => document.fullscreenElement !== null,
    () => false,
  );

  const toggle = useCallback(() => {
    const request = document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen();
    // The browser can refuse (for example without a user gesture); reading simply continues.
    request.catch(() => undefined);
  }, []);

  return { supported, active, toggle };
}
