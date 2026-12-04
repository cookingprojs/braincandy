"use client";

import { useState, useSyncExternalStore } from "react";
import { hasPainting, paintingUrl } from "./media-store";
import styles from "./BookCover.module.css";

const noSubscribe = () => () => {};

/**
 * The AI painting for a cover, for books that have one (the page knows which before it
 * renders), so the painting starts loading with the page and books without one never ask.
 * It fades in once loaded over the designed cover, which stays as the fallback.
 */
export function CoverArt({ bookId }: { bookId: string }) {
  const [state, setState] = useState<"loading" | "ready" | "none">("loading");
  // Known on the device only (the server renders the designed cover), so hydration matches.
  const painted = useSyncExternalStore(
    noSubscribe,
    () => hasPainting(bookId),
    () => false,
  );
  if (state === "none" || !painted) return null;
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element -- a small, already-sized JPEG. */}
      <img
        className={styles.art}
        data-ready={state === "ready" || undefined}
        src={paintingUrl(bookId)}
        alt=""
        decoding="async"
        onLoad={() => setState("ready")}
        onError={() => setState("none")}
      />
      {state === "ready" ? <span className={styles.shade} aria-hidden="true" /> : null}
    </>
  );
}
