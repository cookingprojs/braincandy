"use client";

import { Pause, Play } from "lucide-react";
import type { CandyLeftControl, CandyRightControl } from "@/lib/reading/settings";
import { pagesFor, treatsFor, useTreats } from "@/lib/reading/treats";
import { CandyIcon } from "@/components/brand/CandyIcon";
import styles from "./StageControls.module.css";

/** What a vertical drag on each side of the stage can adjust, with reader-facing names. */
export const LEFT_LABELS: Record<CandyLeftControl, string> = { brightness: "Brightness", speed: "Speed" };
export const RIGHT_LABELS: Record<CandyRightControl, string> = {
  music: "Music",
  sounds: "Sounds",
  narration: "Narration",
};

export interface Adjusting {
  label: string;
  /** 0 to 1, for the level bar. */
  level: number;
  /** The value as the reader reads it, for example "80%" or "260 words/min". */
  display: string;
}

interface StageControlsProps {
  /** Shown while paused: which setting each side adjusts. */
  showChoices: boolean;
  left: CandyLeftControl;
  right: CandyRightControl;
  /** Only the sound channels that exist are offered. */
  rightOptions: CandyRightControl[];
  onLeft(choice: CandyLeftControl): void;
  onRight(choice: CandyRightControl): void;
  adjusting: Adjusting | null;
  /** Briefly shows a pause or play mark after a tap; a new id shows it again. */
  flash: { kind: "pause" | "play"; id: number } | null;
}

/** While paused, how much the reader has read: treats and pages, since Candy shows no page numbers. */
function TreatCount() {
  const { words } = useTreats();
  return (
    <p className={styles.treats}>
      <CandyIcon size={22} />
      <span>
        {treatsFor(words)} treats · {pagesFor(words)} pages read
      </span>
    </p>
  );
}

/**
 * The Candy stage's light touch interface: no playback buttons, only feedback. A mark shows
 * after a tap, a level shows while a side is being dragged, and while paused each side shows
 * which setting its drag adjusts, with the other options to choose from.
 */
export function StageControls({
  showChoices,
  left,
  right,
  rightOptions,
  onLeft,
  onRight,
  adjusting,
  flash,
}: StageControlsProps) {
  return (
    <>
      {flash ? (
        <div key={flash.id} className={styles.flash} aria-hidden="true">
          {flash.kind === "pause" ? <Pause size={40} /> : <Play size={40} />}
        </div>
      ) : null}
      <p className="visually-hidden" aria-live="polite">
        {flash?.kind === "pause" ? "Paused" : flash?.kind === "play" ? "Playing" : ""}
      </p>

      {adjusting ? (
        <div className={styles.level} role="status">
          <span>{adjusting.label}</span>
          <span className={styles.bar}>
            <span style={{ width: `${Math.round(adjusting.level * 100)}%` }} />
          </span>
          <span className={styles.value}>{adjusting.display}</span>
        </div>
      ) : null}

      {showChoices ? (
        <>
          <div
            className={`${styles.choices} ${styles.leftSide}`}
            role="radiogroup"
            aria-label="Left side swipe adjusts"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
          >
            {(Object.keys(LEFT_LABELS) as CandyLeftControl[]).map((id) => (
              <button key={id} type="button" role="radio" aria-checked={left === id} onClick={() => onLeft(id)}>
                {LEFT_LABELS[id]}
              </button>
            ))}
          </div>
          <div
            className={`${styles.choices} ${styles.rightSide}`}
            role="radiogroup"
            aria-label="Right side swipe adjusts"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
          >
            {rightOptions.map((id) => (
              <button key={id} type="button" role="radio" aria-checked={right === id} onClick={() => onRight(id)}>
                {RIGHT_LABELS[id]}
              </button>
            ))}
          </div>
          <TreatCount />
          <p className={styles.hint}>Swipe sideways for the next passage. Drag up or down on either side to adjust.</p>
        </>
      ) : null}
    </>
  );
}
