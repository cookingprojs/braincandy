"use client";

import { useSyncExternalStore } from "react";

/**
 * The reader's autoplay choice for trailers. On by default, as the product spec asks; the
 * reader can turn it off from any trailer and the choice is remembered in the browser.
 */
const KEY = "braincandy:autoplay";
const listeners = new Set<() => void>();

function read(): boolean {
  try {
    return window.localStorage.getItem(KEY) !== "off";
  } catch {
    return true;
  }
}

export function setAutoplay(on: boolean): void {
  try {
    window.localStorage.setItem(KEY, on ? "on" : "off");
  } catch {
    // Storage can be unavailable; the choice then lasts for this visit only.
  }
  listeners.forEach((notify) => notify());
}

function subscribe(notify: () => void): () => void {
  listeners.add(notify);
  return () => listeners.delete(notify);
}

export function useAutoplay(): boolean {
  return useSyncExternalStore(subscribe, read, () => true);
}
