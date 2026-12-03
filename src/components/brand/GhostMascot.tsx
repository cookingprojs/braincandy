import { useId } from "react";
import styles from "./GhostMascot.module.css";

export type GhostGesture = "tap" | "swipe" | "drag" | "doubletap" | "wave";

/**
 * The BrainCandy ghost: the friendly mascot, see-through like a real ghost, with a soft glow
 * and a hand that can show a gesture (tap, swipe, drag, double tap). Original artwork drawn
 * in code. Under reduced motion it holds still and the caption carries the meaning.
 */
export function GhostMascot({ gesture = "wave", size = 160 }: { gesture?: GhostGesture; size?: number }) {
  // Each ghost needs its own gradient and glow ids, since several can be on one page.
  const id = useId().replace(/:/g, "");
  return (
    <svg
      className={`${styles.ghost} ${styles[gesture]}`}
      width={size}
      height={size}
      viewBox="0 0 160 160"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`ghost-body-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.92" />
          <stop offset="0.7" stopColor="#ece6ff" stopOpacity="0.7" />
          <stop offset="1" stopColor="#d9ccff" stopOpacity="0.15" />
        </linearGradient>
        <filter id={`ghost-glow-${id}`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <g className={styles.float} filter={`url(#ghost-glow-${id})`}>
        {/* Body: a round head flowing into a wavy hem that fades out. */}
        <path
          d="M40 70a40 40 0 0 1 80 0v52c-7 6-13-6-20 0s-13 6-20 0-13-6-20 0-13 6-20 0z"
          fill={`url(#ghost-body-${id})`}
          stroke="#cdbdff"
          strokeOpacity="0.6"
          strokeWidth="1.5"
        />
        <ellipse cx="66" cy="68" rx="6" ry="8" fill="#2b1650" />
        <ellipse cx="94" cy="68" rx="6" ry="8" fill="#2b1650" />
        <circle cx="68" cy="65" r="2" fill="#fff" />
        <circle cx="96" cy="65" r="2" fill="#fff" />
        <ellipse cx="58" cy="82" rx="5" ry="3" fill="#ff8fb1" opacity="0.5" />
        <ellipse cx="102" cy="82" rx="5" ry="3" fill="#ff8fb1" opacity="0.5" />
        <path d="M73 84q7 6 14 0" fill="none" stroke="#2b1650" strokeWidth="2.5" strokeLinecap="round" />
        {/* The pointing hand, which performs the gesture. */}
        <g className={styles.hand}>
          <path
            d="M118 88q16 4 22 16"
            fill="none"
            stroke="#ece6ff"
            strokeOpacity="0.85"
            strokeWidth="9"
            strokeLinecap="round"
          />
          <circle cx="141" cy="106" r="6.5" fill="#ffffff" fillOpacity="0.9" />
          <circle className={styles.ripple} cx="141" cy="112" r="6" fill="none" stroke="#ff8a4c" strokeWidth="2" />
        </g>
      </g>
    </svg>
  );
}
