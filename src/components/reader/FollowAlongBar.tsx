"use client";

import { Minus, Pause, Play, Plus, X } from "lucide-react";
import { PACE } from "@/lib/reading/pace";
import styles from "./FollowAlongBar.module.css";

interface FollowAlongBarProps {
  playing: boolean;
  pace: number;
  onPlay: () => void;
  onPause: () => void;
  onPace: (wpm: number) => void;
  onStop: () => void;
}

/** Controls for follow-along reading: play or pause, reading speed, and stop. */
export function FollowAlongBar({ playing, pace, onPlay, onPause, onPace, onStop }: FollowAlongBarProps) {
  return (
    <div
      className={styles.bar}
      role="toolbar"
      aria-label="Follow along"
      // Taps on the controls should not toggle the reader's toolbar.
      onClick={(e) => e.stopPropagation()}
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
        <button type="button" onClick={() => onPace(pace - PACE.step)} disabled={pace <= PACE.min} aria-label="Slower">
          <Minus aria-hidden="true" size={18} />
        </button>
        <output aria-live="polite" className={styles.value}>
          {pace} <span>words/min</span>
        </output>
        <button type="button" onClick={() => onPace(pace + PACE.step)} disabled={pace >= PACE.max} aria-label="Faster">
          <Plus aria-hidden="true" size={18} />
        </button>
      </div>
      <button type="button" className={styles.stop} onClick={onStop} aria-label="Stop following along">
        <X aria-hidden="true" size={20} />
      </button>
    </div>
  );
}
