import { coverStyle, type CoverStyle } from "@/lib/covers/palette";
import { PopularMark } from "./PopularMark";
import styles from "./BookCover.module.css";

interface BookCoverProps {
  bookId: string;
  title: string;
  author: string;
  theme?: "standard" | "kiroween";
  size?: "small" | "large";
  /** Shows the Popular mark. */
  popular?: boolean;
}

const MAX_COVER_TITLE = 60;

/**
 * The title as printed on a cover: the main title only, without subtitles such as
 * "; or, …", ": Being an account of …", or ", and other stories".
 */
export function coverTitle(title: string): string {
  const main = title
    .split(/[;:]|,?\s+(?:being|or|and other)\s/i)[0]!
    .replace(/[,.\s]+$/, "")
    .trim();
  if (main.length <= MAX_COVER_TITLE) return main;
  const cut = main.lastIndexOf(" ", MAX_COVER_TITLE);
  return `${main.slice(0, cut > 0 ? cut : MAX_COVER_TITLE)}…`;
}

/** Small hand-drawn style motif in the cover's accent colour (the signature accent). */
function Motif({ motif }: { motif: CoverStyle["motif"] }) {
  switch (motif) {
    case "moon":
      return <path d="M60 18a26 26 0 1 0 22 40A22 22 0 0 1 60 18z" />;
    case "candle":
      return (
        <>
          <rect x="44" y="40" width="12" height="34" rx="2" />
          <path d="M50 22c6 7 6 12 0 16-6-4-6-9 0-16z" />
        </>
      );
    case "raven":
      return <path d="M20 56c14-14 30-18 44-12l16-8-6 12c4 8 0 18-10 22L52 70l-8 8 2-12c-10-2-18-6-26-10z" />;
    case "door":
      return (
        <>
          <path d="M32 80V40a18 18 0 0 1 36 0v40z" />
          <circle cx="60" cy="62" r="2.5" className={styles.hole} />
        </>
      );
    case "leaf":
      return <path d="M24 74C24 44 46 24 78 22c0 32-20 52-50 52zM28 70l40-40" />;
    case "star":
      return <path d="M50 18l8 22 22 2-17 14 6 22-19-12-19 12 6-22-17-14 22-2z" />;
  }
}

/**
 * The designed cover shown until artwork exists. Title and author are set in the app's own
 * typography, so the same component frames generated artwork later.
 */
export function BookCover({
  bookId,
  title,
  author,
  theme = "standard",
  size = "large",
  popular = false,
}: BookCoverProps) {
  const style = coverStyle(bookId, theme);
  const shortTitle = coverTitle(title);
  return (
    <div
      className={`${styles.cover} ${styles[size]}`}
      style={
        {
          "--cover-bg": style.background,
          "--cover-ink": style.ink,
          "--cover-accent": style.accent,
        } as React.CSSProperties
      }
      role="img"
      aria-label={`Cover of ${shortTitle} by ${author}`}
    >
      {popular ? <PopularMark size={size} /> : null}
      <svg className={styles.motif} viewBox="0 0 100 100" aria-hidden="true">
        <Motif motif={style.motif} />
      </svg>
      <div className={styles.text} aria-hidden="true">
        <span className={styles.title}>{shortTitle}</span>
        <span className={styles.author}>{author}</span>
      </div>
    </div>
  );
}
