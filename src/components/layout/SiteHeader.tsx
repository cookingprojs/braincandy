import Link from "next/link";
import styles from "./SiteHeader.module.css";

/** Floating wordmark over the discovery feed. Reading screens use their own toolbar. */
export function SiteHeader() {
  return (
    <header className={styles.header}>
      <Link href="/" className={styles.wordmark} aria-label="BrainCandy, discover">
        Brain<span>Candy</span>
      </Link>
    </header>
  );
}
