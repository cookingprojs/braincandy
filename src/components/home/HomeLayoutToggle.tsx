"use client";

import { GalleryVertical, LayoutGrid } from "@/components/brand/icons";
import { useSyncExternalStore } from "react";
import styles from "./HomeLayoutToggle.module.css";

/**
 * Phones can choose how to discover: the swipe feed (one trailer per screen) or the home
 * with a big trailer and sideways shelves, as on wide screens. The choice is remembered and
 * applied by a data attribute on the page, so the server renders both and nothing reloads.
 */
type Layout = "feed" | "shelves";
const KEY = "braincandy:home-layout";
const listeners = new Set<() => void>();

function read(): Layout {
  try {
    return window.localStorage.getItem(KEY) === "shelves" ? "shelves" : "feed";
  } catch {
    return "feed";
  }
}

function set(layout: Layout) {
  try {
    window.localStorage.setItem(KEY, layout);
  } catch {
    // Lasts for this visit only.
  }
  document.documentElement.dataset.homeLayout = layout;
  listeners.forEach((n) => n());
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => listeners.delete(notify);
}

/** Runs before the page paints, so the chosen layout shows without a flash. */
export const HOME_LAYOUT_SCRIPT = `try{if(localStorage.getItem("${KEY}")==="shelves")document.documentElement.dataset.homeLayout="shelves"}catch(e){}`;

export function HomeLayoutToggle({ className = "" }: { className?: string }) {
  const layout = useSyncExternalStore(subscribe, read, () => "feed" as Layout);
  const next: Layout = layout === "feed" ? "shelves" : "feed";
  return (
    <button
      type="button"
      className={`${className} ${styles.phoneOnly}`}
      onClick={() => set(next)}
      aria-label={layout === "feed" ? "Show shelves" : "Show the swipe feed"}
      title={layout === "feed" ? "Show shelves" : "Show the swipe feed"}
    >
      {layout === "feed" ? (
        <LayoutGrid aria-hidden="true" size={20} strokeWidth={1.8} />
      ) : (
        <GalleryVertical aria-hidden="true" size={20} strokeWidth={1.8} />
      )}
    </button>
  );
}
