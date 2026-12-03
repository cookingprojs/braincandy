import styles from "./Curtains.module.css";

/** Folds per curtain. More folds read as heavier velvet; they bunch together as it opens. */
const FOLDS = 10;
/** Swags along the top valance. */
const SWAGS = 7;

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
    </div>
  );
}

/**
 * Red theatre curtains that open the performance. Each curtain is a row of velvet folds:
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
