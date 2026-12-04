"use client";

import { useEffect, useRef, useState } from "react";
import { GhostMascot, type GhostGesture } from "@/components/brand/GhostMascot";
import styles from "./CandyTutorial.module.css";

/**
 * Each step: where on the stage the ghost goes, what it does there, and the caption. The
 * ghost flies between places, so the reader sees where each gesture belongs on the screen.
 */
interface Step {
  id: "tap" | "swipe" | "left" | "right" | "doubletap";
  gesture: GhostGesture;
  text: string;
}

const STEPS: Step[] = [
  { id: "tap", gesture: "tap", text: "Tap anywhere to pause, and tap again to play." },
  { id: "swipe", gesture: "swipe", text: "Swipe sideways for the next or the previous passage." },
  {
    id: "left",
    gesture: "drag",
    text: "Slide up or down on the left for brightness or speed, or pause and use the slider there.",
  },
  {
    id: "right",
    gesture: "drag",
    text: "Slide up or down on the right for music, sounds, or narration, or pause and use its slider.",
  },
  { id: "doubletap", gesture: "doubletap", text: "Double tap for full screen." },
];

/** Each step plays this long before the ghost moves on by itself. */
const STEP_MS = 4200;
const KEY = "braincandy:candy-tutorial";

/** Whether the reader has seen the Candy tutorial. */
export function tutorialSeen(): boolean {
  try {
    return window.localStorage.getItem(KEY) === "seen";
  } catch {
    return true;
  }
}

/**
 * First-time guide for Candy, performed on the stage itself: the ghost mascot flies to each
 * place and acts out the gesture there. It taps in the middle, sweeps sideways, glides up and
 * down the left edge and then the right edge, pointing at them, and jumps for the double tap.
 * A tap moves on to the next step; it also moves on by itself. Skip ends it at any time.
 */
function markSeen() {
  try {
    window.localStorage.setItem(KEY, "seen");
  } catch {
    // Shown again next time if it cannot be remembered.
  }
}

export function CandyTutorial({ onDone }: { onDone: () => void }) {
  const [step, setStep] = useState(0);
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  }, [onDone]);
  const finish = () => {
    markSeen();
    onDone();
  };
  const last = step === STEPS.length - 1;
  const current = STEPS[step]!;
  const next = () => (last ? finish() : setStep(step + 1));

  // Moves on by itself, and ends after the last step has played twice as long.
  useEffect(() => {
    const final = step === STEPS.length - 1;
    const timer = setTimeout(
      () => {
        if (!final) return setStep(step + 1);
        markSeen();
        done.current();
      },
      final ? STEP_MS * 2 : STEP_MS,
    );
    return () => clearTimeout(timer);
  }, [step]);

  return (
    <div
      className={`${styles.stage} ${styles[current.id]}`}
      role="dialog"
      aria-modal="true"
      aria-label="How to use Candy"
      onPointerDown={(e) => e.stopPropagation()}
      onPointerUp={(e) => e.stopPropagation()}
      onClick={(e) => {
        e.stopPropagation();
        next();
      }}
    >
      {/* Where the gesture belongs: a glowing edge for the slides, arrows for the swipe. */}
      <span className={`${styles.track} ${styles.trackLeft}`} aria-hidden="true" />
      <span className={`${styles.track} ${styles.trackRight}`} aria-hidden="true" />
      <span className={styles.arrows} aria-hidden="true">
        ‹ ›
      </span>

      <div className={styles.flyer} aria-hidden="true">
        <div className={styles.moves}>
          <div className={styles.facing}>
            <GhostMascot key={current.id} gesture={current.gesture} size={120} />
          </div>
        </div>
      </div>

      <p className={styles.caption} aria-live="polite">
        {current.text}
        <span className={styles.hint}>
          {step + 1} of {STEPS.length} · {last ? "Tap to start" : "Tap for the next"}
        </span>
      </p>

      <button
        type="button"
        className={styles.skip}
        onClick={(e) => {
          e.stopPropagation();
          finish();
        }}
      >
        Skip
      </button>
    </div>
  );
}
