"use client";

import { useRef, useState } from "react";
import { BookOpen, GalleryVertical } from "@/components/brand/icons";
import { CandyIcon } from "@/components/brand/CandyIcon";
import type { ReaderLayout } from "@/lib/reading/settings";
import styles from "./ModeWheel.module.css";

const MODES: Array<{ id: ReaderLayout; label: string; icon: React.ReactNode }> = [
  { id: "scroll", label: "Scroll", icon: <GalleryVertical aria-hidden="true" size={14} /> },
  { id: "page", label: "Pages", icon: <BookOpen aria-hidden="true" size={14} /> },
  { id: "perform", label: "Candy", icon: <CandyIcon size={15} /> },
];

/**
 * The reading-mode wheel, like a revolver's cylinder or an old bingo drum: the three modes
 * sit in its chambers and the one at the top is the mode you are in. Tap it, or pull it
 * down, to turn it to the next mode; push it up to go back. It turns a third of a circle
 * each time, so its angle only ever grows and it keeps spinning the same way.
 */
export function ModeWheel({ layout, onChange }: { layout: ReaderLayout; onChange: (layout: ReaderLayout) => void }) {
  const index = Math.max(
    0,
    MODES.findIndex((m) => m.id === layout),
  );
  // The total turn so far, so the wheel spins on instead of winding back.
  const [turns, setTurns] = useState(index);
  const shown = ((turns % 3) + 3) % 3;
  if (shown !== index) {
    const forward = (index - shown + 3) % 3;
    setTurns(turns + (forward === 2 ? -1 : forward));
  }
  const start = useRef<number | null>(null);
  const turn = (by: 1 | -1) => onChange(MODES[(index + by + 3) % 3]!.id);
  const next = MODES[(index + 1) % 3]!;

  return (
    <button
      type="button"
      className={styles.wheel}
      onPointerDown={(e) => (start.current = e.clientY)}
      onPointerUp={(e) => {
        const from = start.current;
        start.current = null;
        if (from === null) return;
        const dy = e.clientY - from;
        // A pull down (or a tap) turns to the next mode, a push up to the one before.
        if (dy < -16) turn(-1);
        else turn(1);
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          turn(1);
        }
      }}
      aria-label={`Reading mode: ${MODES[index]!.label}. Change to ${next.label}`}
      title={`Reading mode: ${MODES[index]!.label}. Tap or pull down for ${next.label}`}
    >
      <span className={styles.hammer} aria-hidden="true" />
      <span className={styles.drum} style={{ transform: `rotate(${-turns * 120}deg)` }} aria-hidden="true">
        {MODES.map((m, i) => (
          <span
            key={m.id}
            className={`${styles.chamber} ${i === index ? styles.current : ""}`}
            style={{ "--at": `${i * 120}deg` } as React.CSSProperties}
          >
            <span style={{ transform: `rotate(${turns * 120 - i * 120}deg)` }} className={styles.upright}>
              {m.icon}
            </span>
          </span>
        ))}
      </span>
    </button>
  );
}
