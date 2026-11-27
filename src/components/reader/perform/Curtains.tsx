import styles from "./Curtains.module.css";

/**
 * Red stage curtains that part to open the performance. They slide apart (or fade, with
 * reduced motion, through CSS) and a tap opens them at once.
 */
export function Curtains({ open, onSkip }: { open: boolean; onSkip: () => void }) {
  return (
    <div className={`${styles.curtains} ${open ? styles.open : ""}`} onClick={onSkip} aria-hidden="true">
      <div className={styles.valance} />
      <div className={`${styles.panel} ${styles.left}`} />
      <div className={`${styles.panel} ${styles.right}`} />
    </div>
  );
}
