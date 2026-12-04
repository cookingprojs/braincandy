"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, Headphones, Minus, Pause, Play, Plus, X } from "@/components/brand/icons";
import { PACE, stepPace } from "@/lib/reading/pace";
import { unlockSpeech } from "@/lib/audio/speech";
import styles from "./FollowAlongBar.module.css";

interface FollowAlongBarProps {
  playing: boolean;
  pace: number;
  onPlay: () => void;
  onPause: () => void;
  onPace: (wpm: number) => void;
  onStop: () => void;
  narrating: boolean;
  /** Turns reading aloud on or off; absent where the browser cannot speak. */
  onNarrate?: (on: boolean) => void;
  /** A short message, for example when the voice needs a tap to start. */
  notice?: string | null;
}

/** Seconds without a touch before the bar folds into a small pill. */
const FOLD_AFTER_MS = 4000;

/**
 * Controls for follow-along reading: play or pause, reading speed, read aloud, and stop. Left
 * alone for a few seconds it folds into a small pill (play or pause, and a way back to the
 * full bar), so it covers less of the page; any touch on it opens it again.
 */
export function FollowAlongBar({
  playing,
  pace,
  onPlay,
  onPause,
  onPace,
  onStop,
  narrating,
  onNarrate,
  notice,
}: FollowAlongBarProps) {
  const [folded, setFolded] = useState(false);
  const [touched, setTouched] = useState(0);
  // A notice (the voice needs a tap) keeps the bar open.
  useEffect(() => {
    if (notice) return;
    const timer = setTimeout(() => setFolded(true), FOLD_AFTER_MS);
    return () => clearTimeout(timer);
  }, [touched, notice]);
  const wake = () => {
    setFolded(false);
    setTouched((n) => n + 1);
  };
  if (folded && !notice)
    return (
      <div
        className={`${styles.bar} ${styles.folded}`}
        role="toolbar"
        aria-label="Follow along"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className={styles.main}
          onClick={playing ? onPause : onPlay}
          aria-label={playing ? "Pause" : "Play"}
        >
          {playing ? <Pause aria-hidden="true" size={20} /> : <Play aria-hidden="true" size={20} />}
        </button>
        {narrating ? <Headphones className={styles.mark} aria-label="Reading aloud" size={16} /> : null}
        <button type="button" onClick={wake} aria-label="Show reading controls" title="Show reading controls">
          <ChevronLeft aria-hidden="true" size={18} />
        </button>
      </div>
    );
  return (
    <div
      className={styles.bar}
      role="toolbar"
      aria-label="Follow along"
      // Taps on the controls should not toggle the reader's toolbar; any touch keeps it open.
      onClick={(e) => {
        e.stopPropagation();
        wake();
      }}
      onPointerMove={(e) => e.pointerType === "mouse" && setTouched((n) => n + 1)}
    >
      <button
        type="button"
        className={styles.main}
        onClick={playing ? onPause : onPlay}
        aria-label={playing ? "Pause" : "Play"}
      >
        {playing ? <Pause aria-hidden="true" size={22} /> : <Play aria-hidden="true" size={22} />}
      </button>
      <div className={styles.pace}>
        <button
          type="button"
          onClick={() => onPace(stepPace(pace, -1))}
          disabled={pace <= PACE.min}
          aria-label="Slower"
        >
          <Minus aria-hidden="true" size={18} />
        </button>
        <output aria-live="polite" className={styles.value}>
          {pace} <span>words/min</span>
        </output>
        <button type="button" onClick={() => onPace(stepPace(pace, 1))} disabled={pace >= PACE.max} aria-label="Faster">
          <Plus aria-hidden="true" size={18} />
        </button>
      </div>
      {onNarrate ? (
        <button
          type="button"
          className={narrating ? styles.on : undefined}
          onClick={() => {
            // The tap is when phones allow the voice to start.
            if (!narrating) unlockSpeech();
            onNarrate(!narrating);
          }}
          aria-pressed={narrating}
          aria-label="Read aloud"
          title={narrating ? "Stop reading aloud" : "Read aloud"}
        >
          <Headphones aria-hidden="true" size={18} />
        </button>
      ) : null}
      {notice ? (
        <p className={styles.notice} role="status">
          {notice}
        </p>
      ) : null}
      <button type="button" className={styles.stop} onClick={onStop} aria-label="Stop following along">
        <X aria-hidden="true" size={20} />
      </button>
    </div>
  );
}
