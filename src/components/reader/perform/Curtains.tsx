import styles from "./Curtains.module.css";

/** Folds per curtain. More folds read as heavier velvet; they bunch together as it opens. */
const FOLDS = 10;
/** Swags along the top valance. */
const SWAGS = 7;

/**
 * The theatre masks, comedy and tragedy, fixed where the curtains meet: comedy on the left
 * curtain, tragedy on the right, overlapping like the classic emblem. As the curtains part,
 * each mask goes with its curtain and tips away. Gold, drawn in code.
 */
function Mask({ kind }: { kind: "comedy" | "tragedy" }) {
  const smile = kind === "comedy";
  return (
    <svg className={`${styles.mask} ${styles[kind]}`} viewBox="0 0 100 120">
      <defs>
        <linearGradient id={`mask-gold-${kind}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffe7a3" />
          <stop offset="0.5" stopColor="#d9a441" />
          <stop offset="1" stopColor="#8a5a1c" />
        </linearGradient>
      </defs>
      <path
        d="M50 4C24 4 8 14 8 40c0 34 18 70 42 76 24-6 42-42 42-76C92 14 76 4 50 4z"
        fill={`url(#mask-gold-${kind})`}
        stroke="#6b4318"
        strokeWidth="2.5"
      />
      {smile ? (
        <>
          <path d="M22 44q10-12 22 0q-11 6-22 0z" fill="#2a120a" />
          <path d="M56 44q12-12 22 0q-11 6-22 0z" fill="#2a120a" />
          <path d="M26 74q24 26 48 0q-24 10-48 0z" fill="#2a120a" />
          <path
            d="M18 34q10-8 20-2M62 32q10-6 20 2"
            stroke="#6b4318"
            strokeWidth="2.5"
            fill="none"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <path d="M22 48q10 10 22 0q-11-8-22 0z" fill="#2a120a" />
          <path d="M56 48q12 10 22 0q-11-8-22 0z" fill="#2a120a" />
          <path d="M28 92q22-24 44 0q-22-8-44 0z" fill="#2a120a" />
          <path
            d="M18 40q10-10 22-4M60 36q12-6 22 4"
            stroke="#6b4318"
            strokeWidth="2.5"
            fill="none"
            strokeLinecap="round"
          />
        </>
      )}
      <path d="M8 40q-6 10 2 22M92 40q6 10-2 22" stroke="#b8322c" strokeWidth="4" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function Panel({ side }: { side: "left" | "right" }) {
  return (
    <div className={`${styles.panel} ${styles[side]}`}>
      <div className={styles.fabric}>
        {Array.from({ length: FOLDS }, (_, i) => (
          // Folds differ a little in width, so the fabric does not look printed.
          <span key={i} className={styles.fold} style={{ flexGrow: 1 + ((i * 7) % 5) * 0.12 }} />
        ))}
      </div>
      <span className={styles.tieback} />
      <Mask kind={side === "left" ? "comedy" : "tragedy"} />
    </div>
  );
}

/**
 * Red theatre curtains that open the performance, with the comedy and tragedy masks where
 * they meet, splitting apart as they open. Each curtain is a row of velvet folds:
 * as it draws back the folds bunch together, the hem lifts toward a gold tie-back, and the
 * fabric settles with a slight sway. A tap opens them at once. Soon after, they draw fully
 * away and the valance rises, leaving the whole screen to the stage. With reduced motion they
 * fade instead of moving.
 */
export function Curtains({ open, away, onSkip }: { open: boolean; away: boolean; onSkip: () => void }) {
  return (
    <div
      className={`${styles.curtains} ${open ? styles.open : ""} ${away ? styles.away : ""}`}
      onClick={onSkip}
      aria-hidden="true"
    >
      <div className={styles.spotlight} />
      <Panel side="left" />
      <Panel side="right" />
      <div className={styles.valance}>
        {Array.from({ length: SWAGS }, (_, i) => (
          <span key={i} className={styles.swag} />
        ))}
      </div>
    </div>
  );
}
