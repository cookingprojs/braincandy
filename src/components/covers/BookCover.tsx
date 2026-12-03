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
  /** A bright picture-book cover, for the kids' shelves. */
  kids?: boolean;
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
    case "balloon":
      return (
        <>
          <ellipse cx="50" cy="38" rx="17" ry="21" />
          <path d="M47 59h6l-3 4zM50 63q-6 9 2 17" className={styles.string} />
          <ellipse cx="44" cy="30" rx="4" ry="6" className={styles.shine} />
        </>
      );
    case "kite":
      return (
        <>
          <path d="M50 14l18 24-18 26-18-26z" />
          <path d="M50 64q-8 6 0 12t0 12" className={styles.string} />
          <path d="M32 38h36M50 14v50" className={styles.string} />
        </>
      );
    case "sun":
      return (
        <>
          <circle cx="50" cy="44" r="16" />
          <path
            d="M50 16v8M50 64v8M22 44h8M70 44h8M30 24l6 6M64 58l6 6M70 24l-6 6M36 58l-6 6"
            className={styles.rays}
          />
          <path d="M43 48q7 6 14 0" className={styles.smile} />
          <circle cx="44" cy="40" r="1.8" className={styles.eye} />
          <circle cx="56" cy="40" r="1.8" className={styles.eye} />
        </>
      );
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
  kids = false,
}: BookCoverProps) {
  const style = coverStyle(bookId, kids ? "kids" : theme);
  const shortTitle = coverTitle(title);
  return (
    <div
      className={`${styles.cover} ${styles[size]} ${kids ? styles.kids : ""}`}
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
