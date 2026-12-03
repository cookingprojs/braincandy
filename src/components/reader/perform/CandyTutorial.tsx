"use client";

import { useState } from "react";
import { GhostMascot, type GhostGesture } from "@/components/brand/GhostMascot";
import styles from "./CandyTutorial.module.css";

const STEPS: Array<{ gesture: GhostGesture; text: string }> = [
  { gesture: "tap", text: "Tap anywhere to pause, and tap again to play." },
  { gesture: "swipe", text: "Swipe sideways for the next or previous passage." },
  { gesture: "drag", text: "Drag up or down on the left for brightness or speed, on the right for volume." },
  { gesture: "doubletap", text: "Double tap for full screen." },
];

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
 * First-time guide for Candy: the ghost mascot shows each gesture once. It appears only on a
 * reader's first visit to Candy and can be skipped at any time.
 */
export function CandyTutorial({ onDone }: { onDone: () => void }) {
  const [step, setStep] = useState(0);
  const finish = () => {
    try {
      window.localStorage.setItem(KEY, "seen");
    } catch {
      // Shown again next time if it cannot be remembered.
    }
    onDone();
  };
  const current = STEPS[step]!;
  const last = step === STEPS.length - 1;

  return (
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-labelledby="candy-tutorial-text"
      onPointerDown={(e) => e.stopPropagation()}
      onPointerUp={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
    >
      <div className={styles.card}>
        <GhostMascot key={current.gesture} gesture={current.gesture} size={150} />
        <p id="candy-tutorial-text" className={styles.text} aria-live="polite">
          {current.text}
        </p>
        <div className={styles.dots} aria-hidden="true">
          {STEPS.map((s, i) => (
            <span key={s.gesture} className={i === step ? styles.on : undefined} />
          ))}
        </div>
        <div className={styles.actions}>
          <button type="button" className={styles.skip} onClick={finish}>
            Skip
          </button>
          <button type="button" className={styles.next} onClick={last ? finish : () => setStep(step + 1)} autoFocus>
            {last ? "Start reading" : "Next"}
          </button>
        </div>
      </div>
    </div>
  );
}
