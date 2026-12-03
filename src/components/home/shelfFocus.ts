"use client";

import { useSyncExternalStore } from "react";

/**
 * Which shelf book is playing its trailer, if any. Only one at a time on the whole page, so
 * the home is never a wall of moving pictures. A key is "<shelf index>:<book id>".
 */
let focused: string | null = null;
const listeners = new Set<() => void>();

export function setShelfFocus(key: string | null): void {
  if (focused === key) return;
  focused = key;
  listeners.forEach((n) => n());
}

/** Clears the focus only if it is still the given key (a row leaving the screen, say). */
export function clearShelfFocus(prefix: string): void {
  if (focused?.startsWith(prefix)) setShelfFocus(null);
}

export function useShelfFocus(): string | null {
  return useSyncExternalStore(
    (notify) => {
      listeners.add(notify);
      return () => listeners.delete(notify);
    },
    () => focused,
    () => null,
  );
}
