import type { AccentId, PerformanceAction } from "@/lib/scene/mapping";
import styles from "./theatre.module.css";

/**
 * Set pieces and the signature accent. Props give an action its place (a bench to sit on,
 * a desk to write at, a boat to sail in); the accent is the one small coloured detail of
 * each performance. Coordinates are stage units: the floor is at y = 40.
 */

/** The piece of set an action needs, placed under or beside the cast. */
export function SetPiece({ action, start, end }: { action: PerformanceAction; start: number; end: number }) {
  switch (action) {
    case "read":
      return (
        <g>
          <path className={styles.set} d={`M${start - 5} 35h${end - start + 10}M${start - 3} 35v5M${end + 3} 35v5`} />
          <path className={`${styles.accent}`} d={`M${start + 4.6} 26.8l2.2 0.9l2.2 -0.9v2.6l-2.2 0.9l-2.2 -0.9z`} />
        </g>
      );
    case "sit":
    case "warm":
      return (
        <path className={styles.set} d={`M${start - 5} 35h${end - start + 10}M${start - 3} 35v5M${end + 3} 35v5`} />
      );
    case "write":
      return (
        <g>
          <path className={styles.set} d={`M${start - 4} 35h7M${start - 3} 35v5`} />
          <path className={styles.set} d={`M${start + 4} 30.5h11M${start + 6} 30.5v9.5M${start + 13} 30.5v9.5`} />
          <path className={styles.paper} d={`M${start + 7} 30.3l5 -0.6`} />
          <path className={`${styles.ink} ${styles.writing}`} d={`M${start + 7.4} 29.6q1 -0.6 2 0t2 -0.2`} />
        </g>
      );
    case "sleep":
      return (
        <g>
          <path className={styles.set} d={`M${start - 3} 40.5h30`} />
          <path className={styles.set} d={`M${start + 20} 40.2q3.5 -3 7 0z`} />
          <text className={styles.zzz} x={start + 24} y="31">
            z
          </text>
          <text className={`${styles.zzz} ${styles.zzzLate}`} x={start + 26} y="28">
            z
          </text>
        </g>
      );
    case "sail":
      return (
        <g className={styles.waves}>
          <path className={styles.set} d={`M${start - 10} 40q3 -2 6 0t6 0t6 0t6 0t6 0t6 0t6 0t6 0`} />
        </g>
      );
    case "climb":
      return <path className={styles.set} d={`M${start - 14} 40L${end + 22} 22`} />;
    case "kneel":
    case "mourn":
      return <path className={styles.set} d={`M${start - 6} 40h${end - start + 12}`} />;
    // Quiet scenes get a little place to happen in, beside the cast, never in front of it.
    case "stand":
    case "wait": {
      const x = Math.min(96, end + 9);
      return (
        <g>
          <path className={styles.set} d={`M${x} 40V20M${x - 2.5} 20h5`} />
          <circle className={`${styles.accent} ${styles.glow}`} cx={x} cy="21.6" r="1.3" />
        </g>
      );
    }
    case "gaze":
    case "stargaze": {
      const x = Math.max(4, start - 10);
      return <path className={styles.set} d={`M${x} 40V26m0 5l-4-4m4 1l4-5m-4 11l-3-2M${x - 6} 40h12`} />;
    }
    case "talk":
    case "gather":
      return (
        <path
          className={styles.set}
          d={`M${start - 8} 33h${end - start + 16}M${start - 8} 36.5h${end - start + 16}${Array.from(
            { length: Math.max(2, Math.round((end - start + 16) / 6)) + 1 },
            (_, i) => `M${start - 8 + i * 6} 31v9`,
          ).join("")}`}
        />
      );
    case "umbrella":
      return <path className={styles.set} d={`M${start - 6} 40.5h5M${end + 2} 40.8h7`} opacity="0.6" />;
    default:
      return null;
  }
}

/** The boat sways with its crew, so it is drawn inside the group that rocks. */
export function Boat({ start, end }: { start: number; end: number }) {
  return <path className={styles.set} d={`M${start - 7} 35h${end - start + 14}l-3 4h${-(end - start + 8)}z`} />;
}

/** A small fire in front of seated figures, for warming hands. */
export function Fire({ x }: { x: number }) {
  return (
    <g>
      <path className={styles.set} d={`M${x - 3} 40l6 -1.5M${x - 3} 38.5l6 1.5`} />
      <path className={`${styles.accent} ${styles.flicker}`} d={`M${x} 31c2 3 3 5 0 7.5c-3 -2.5 -2 -4.5 0 -7.5z`} />
    </g>
  );
}

export function Accent({ accent, x, action }: { accent: AccentId; x: number; action: PerformanceAction }) {
  switch (accent) {
    case "heart":
      return (
        <path
          className={`${styles.accent} ${styles.heart}`}
          d={`M${x} 12c-2 -3 -6 -1 -4 2l4 4 4 -4c2 -3 -2 -5 -4 -2z`}
        />
      );
    case "umbrella":
      // Held above the first figure's raised hand.
      return action === "umbrella" ? (
        <g className={styles.accent}>
          <path d={`M${x - 6} 10.5a7 5 0 0 1 14 0z`} />
          <path className={styles.handle} d={`M${x + 1} 10.5v6`} />
        </g>
      ) : null;
    case "lantern":
    case "candle":
      return (
        <g className={`${styles.accent} ${styles.glow} ${styles.flicker}`}>
          <circle cx={x + 10} cy="27" r="1.4" />
          <circle cx={x + 10} cy="27" r="4" opacity="0.2" />
        </g>
      );
    case "flame":
      return null; // The fire set piece carries the flame.
    case "bird":
      return <path className={`${styles.accentLine} ${styles.bird}`} d={`M${x + 14} 6q3 -3 6 0q3 -3 6 0`} />;
    case "leaf":
      return (
        <path className={`${styles.accent} ${styles.leafFall}`} d={`M${x + 12} 4c4 0 6 3 6 6c-4 0 -6 -3 -6 -6z`} />
      );
    case "moon":
      return <circle className={`${styles.accent} ${styles.glow}`} cx={x + 18} cy="6" r="2.6" />;
  }
}
