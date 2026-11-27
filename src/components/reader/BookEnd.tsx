import Link from "next/link";
import styles from "./BookEnd.module.css";

/** Shown after the last chapter. */
export function BookEnd({ title, author }: { title: string; author: string }) {
  return (
    <footer className={styles.end}>
      <p>The end of {title}</p>
      <p className={styles.byline}>{author}</p>
      <Link href="/" className={styles.next}>
        Find your next book
      </Link>
    </footer>
  );
}
