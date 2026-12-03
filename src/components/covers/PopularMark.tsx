import styles from "./PopularMark.module.css";

/** A small "Popular" mark for books many people read. Text, not only colour, says what it means. */
export function PopularMark({ size = "small" }: { size?: "small" | "large" }) {
  return (
    <span className={`${styles.mark} ${styles[size]}`}>
      <svg viewBox="0 0 12 12" aria-hidden="true">
        <path d="M6 .8 7.5 4.1l3.6.4-2.7 2.4.8 3.5L6 8.6 2.8 10.4l.8-3.5L.9 4.5l3.6-.4Z" />
      </svg>
      Popular
    </span>
  );
}
