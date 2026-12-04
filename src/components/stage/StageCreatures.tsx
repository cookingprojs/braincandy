import type { StageCreature } from "@/lib/stage/creatures";
import styles from "./StageCreatures.module.css";

/**
 * The stage's creatures (see `lib/stage/creatures.ts` for who appears and why), drawn small
 * at the edges of the frame, behind the words and never over them: bats cross the top of the
 * sky, ghosts rise and sink in the lower corners, a spider dangles from a top corner, an owl,
 * a crow, a cat or a wolf sits on the ground at the side, and eyes blink in the dark. They
 * move only while the show plays. Original drawings.
 */
export function StageCreatures({ cast, playing }: { cast: StageCreature[]; playing: boolean }) {
  // Where each creature of a kind goes: the first on the left, the next on the right.
  const seen = new Map<StageCreature, number>();
  return (
    <div className={`${styles.layer} ${playing ? styles.playing : ""}`} aria-hidden="true">
      {cast.map((kind, i) => {
        const n = seen.get(kind) ?? 0;
        seen.set(kind, n + 1);
        const side = (n + i) % 2 === 0 ? styles.left : styles.right;
        return (
          <span
            key={`${kind}-${i}`}
            className={`${styles.creature} ${styles[kind]} ${side}`}
            style={{ "--n": n } as React.CSSProperties}
          >
            <Drawing kind={kind} />
          </span>
        );
      })}
    </div>
  );
}

function Drawing({ kind }: { kind: StageCreature }) {
  switch (kind) {
    case "ghost":
      return (
        <svg viewBox="0 0 48 60">
          <path d="M24 4C13 4 7 13 7 24v30l6-5 5 5 6-5 6 5 5-5 6 5V24C41 13 35 4 24 4z" fill="#f4f0ff" opacity="0.82" />
          <ellipse cx="18" cy="24" rx="3" ry="4" fill="#2b1650" />
          <ellipse cx="30" cy="24" rx="3" ry="4" fill="#2b1650" />
          <ellipse cx="24" cy="35" rx="3.5" ry="4.5" fill="#2b1650" />
        </svg>
      );
    case "bat":
      return (
        <svg viewBox="0 0 60 30">
          <path
            className={styles.wings}
            d="M30 12c-4-6-12-8-22-4 6 2 8 6 6 10 4-3 8-3 10 0 2-3 4-5 6-6 2 1 4 3 6 6 2-3 6-3 10 0-2-4 0-8 6-10-10-4-18-2-22 4z"
            fill="#1a1024"
          />
          <circle cx="27" cy="13" r="1.4" fill="#ffd27a" />
          <circle cx="33" cy="13" r="1.4" fill="#ffd27a" />
        </svg>
      );
    case "spider":
      return (
        <svg viewBox="0 0 40 120">
          <path d="M20 0v84" stroke="#d8d0f0" strokeOpacity="0.6" strokeWidth="0.8" />
          <g transform="translate(0 80)">
            <path
              d="M14 18 4 10M14 21 2 21M14 24 4 32M26 18l10-8M26 21h12M26 24l10 8"
              stroke="#140c1c"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <ellipse cx="20" cy="21" rx="8" ry="9" fill="#140c1c" />
            <circle cx="17" cy="19" r="1.8" fill="#ff5a3a" />
            <circle cx="23" cy="19" r="1.8" fill="#ff5a3a" />
          </g>
        </svg>
      );
    case "owl":
      return (
        <svg viewBox="0 0 60 64">
          <path d="M4 60h52" stroke="#3a2618" strokeWidth="5" strokeLinecap="round" />
          <path d="M16 56c-4-18 2-38 14-38s18 20 14 38z" fill="#3b2a20" />
          <path d="M18 20l2-10 6 8M42 20l-2-10-6 8" fill="#3b2a20" />
          <circle className={styles.blink} cx="24" cy="30" r="6" fill="#ffd27a" />
          <circle className={styles.blink} cx="36" cy="30" r="6" fill="#ffd27a" />
          <circle cx="24" cy="30" r="2.4" fill="#140c1c" />
          <circle cx="36" cy="30" r="2.4" fill="#140c1c" />
          <path d="M28 36l2 4 2-4z" fill="#e8a54b" />
        </svg>
      );
    case "crow":
      return (
        <svg viewBox="0 0 60 50">
          <path d="M2 46h56" stroke="#3a2618" strokeWidth="4" strokeLinecap="round" />
          <path d="M14 42c0-12 8-20 18-20l8-8 6 4-6 6c6 4 8 10 6 18z" fill="#120a18" />
          <path d="M44 14l10 2-8 3z" fill="#e8a54b" />
          <circle cx="42" cy="16" r="1.4" fill="#ffd27a" />
          <path d="M12 40l-10 4 12 0z" fill="#120a18" />
        </svg>
      );
    case "wolf":
      return (
        <svg viewBox="0 0 70 60">
          <path d="M0 58h70" stroke="#1c1426" strokeWidth="4" />
          <path
            d="M14 58l4-18c-4-6-2-12 4-16l6-14 3 10 5-6 1 10c6 2 8 8 6 12l10 10 2 12h-6l-2-8-8 2-2 6h-6l2-8-10-2-3 10z"
            fill="#160e20"
          />
        </svg>
      );
    case "eyes":
      return (
        <svg viewBox="0 0 40 16">
          <ellipse className={styles.blink} cx="10" cy="8" rx="5" ry="3.4" fill="#ffe14d" />
          <ellipse className={styles.blink} cx="30" cy="8" rx="5" ry="3.4" fill="#ffe14d" />
          <ellipse cx="10" cy="8" rx="1.2" ry="3" fill="#140c1c" />
          <ellipse cx="30" cy="8" rx="1.2" ry="3" fill="#140c1c" />
        </svg>
      );
    case "cat":
      return (
        <svg viewBox="0 0 56 48">
          <path
            className={styles.tail}
            d="M44 40c8-2 10-10 6-18"
            stroke="#120a18"
            strokeWidth="4"
            fill="none"
            strokeLinecap="round"
          />
          <path d="M10 44c0-12 6-20 16-20s16 8 16 20z" fill="#120a18" />
          <path d="M14 26l-2-12 8 6h12l8-6-2 12c0 6-6 10-12 10s-12-4-12-10z" fill="#120a18" />
          <ellipse cx="21" cy="25" rx="2" ry="3" fill="#9be37a" />
          <ellipse cx="31" cy="25" rx="2" ry="3" fill="#9be37a" />
        </svg>
      );
  }
}
