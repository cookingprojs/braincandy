"use client";

import { useState } from "react";
import styles from "./BookCover.module.css";

/**
 * The AI painting for a cover, when one exists (see /api/books/[id]/cover). It shows only
 * once it has loaded; a book without one keeps its designed cover, with nothing broken.
 */
export function CoverArt({ bookId }: { bookId: string }) {
  const [state, setState] = useState<"loading" | "ready" | "none">("loading");
  if (state === "none") return null;
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element -- a small, already-sized JPEG. */}
      <img
        className={styles.art}
        data-ready={state === "ready" || undefined}
        src={`/api/books/${encodeURIComponent(bookId)}/cover`}
        alt=""
        loading="lazy"
        decoding="async"
        onLoad={() => setState("ready")}
        onError={() => setState("none")}
      />
      {state === "ready" ? <span className={styles.shade} aria-hidden="true" /> : null}
    </>
  );
}
