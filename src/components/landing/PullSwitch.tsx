"use client";

import { useRef, useState } from "react";
import styles from "./Landing.module.css";

const PULL_MAX = 64;
const PULL_TO_SWITCH = 22;

/**
 * An old brass pull-chain light switch. Pull the knob down and let go: the chain springs
 * back and the light turns on or off. A tap or the keyboard works too.
 */
export function PullSwitch({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  const [pull, setPull] = useState(0);
  const [springing, setSpringing] = useState(0);
  const start = useRef<{ y: number; moved: boolean } | null>(null);

  const release = () => {
    const pulled = pull;
    start.current = null;
    setPull(0);
    setSpringing((n) => n + 1);
    if (pulled >= PULL_TO_SWITCH || pulled === 0) onToggle();
  };

  return (
    <div className={styles.switch}>
      <span className={styles.rose} aria-hidden="true" />
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label="Lights"
        className={styles.chain}
        style={{ "--pull": `${pull}px` } as React.CSSProperties}
        data-spring={springing % 2 === 0 ? "a" : "b"}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          start.current = { y: e.clientY, moved: false };
        }}
        onPointerMove={(e) => {
          if (!start.current) return;
          const d = Math.max(0, Math.min(PULL_MAX, e.clientY - start.current.y));
          if (d > 2) start.current.moved = true;
          setPull(d);
        }}
        onPointerUp={release}
        onPointerCancel={() => {
          start.current = null;
          setPull(0);
        }}
        onKeyDown={(e) => {
          if (e.key !== "Enter" && e.key !== " ") return;
          e.preventDefault();
          setSpringing((n) => n + 1);
          onToggle();
        }}
      >
        <span className={styles.links} aria-hidden="true" />
        <span className={styles.knob} aria-hidden="true" />
      </button>
    </div>
  );
}
