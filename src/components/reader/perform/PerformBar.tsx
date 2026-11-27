"use client";

import { Minus, Pause, Play, Plus, SkipBack, SkipForward } from "lucide-react";
import { PACE } from "@/lib/reading/pace";
import styles from "./PerformView.module.css";

interface PerformBarProps {
  hidden: boolean;
  playing: boolean;
  pace: number;
  canGoBack: boolean;
  canGoForward: boolean;
  onPlay: () => void;
  onPause: () => void;
  onBack: () => void;
  onForward: () => void;
  onPace: (wpm: number) => void;
}

/** Perform controls: previous and next passage, play or pause, and reading speed. */
export function PerformBar(props: PerformBarProps) {
  const { hidden, playing, pace } = props;
  return (
    <div
      className={`${styles.bar} ${hidden ? styles.barHidden : ""}`}
      role="toolbar"
      aria-label="Performance"
      onClick={(e) => e.stopPropagation()}
    >
      <button type="button" onClick={props.onBack} disabled={!props.canGoBack} aria-label="Previous passage">
        <SkipBack aria-hidden="true" size={20} />
      </button>
      <button
        type="button"
        className={styles.main}
        onClick={playing ? props.onPause : props.onPlay}
        aria-label={playing ? "Pause" : "Play"}
      >
        {playing ? <Pause aria-hidden="true" size={22} /> : <Play aria-hidden="true" size={22} />}
      </button>
      <button type="button" onClick={props.onForward} disabled={!props.canGoForward} aria-label="Next passage">
        <SkipForward aria-hidden="true" size={20} />
      </button>
      <span className={styles.divider} aria-hidden="true" />
      <button
        type="button"
        onClick={() => props.onPace(pace - PACE.step)}
        disabled={pace <= PACE.min}
        aria-label="Slower"
      >
        <Minus aria-hidden="true" size={18} />
      </button>
      <output className={styles.pace} aria-live="polite">
        {pace} <span>words/min</span>
      </output>
      <button
        type="button"
        onClick={() => props.onPace(pace + PACE.step)}
        disabled={pace >= PACE.max}
        aria-label="Faster"
      >
        <Plus aria-hidden="true" size={18} />
      </button>
    </div>
  );
}
