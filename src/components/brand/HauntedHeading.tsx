import styles from "./HauntedHeading.module.css";

/**
 * A heading that a Halloween creature has moved into, in the Kiroween look: a spider lets
 * itself down on a thread from the heading's end, a bat hangs from a twig under it, a cat
 * peeks over the letters, a ghost peeks out from behind it, a cobweb hangs from its corner,
 * or a pumpkin sits on it. The creature belongs to the heading instead of standing next to
 * it. Decoration only: hidden from screen readers, shown only in the Kiroween look
 * (`.bc-holiday`), still with reduced motion, and never on a book's own headings.
 */
export type Haunt = "spider" | "bat" | "cat" | "ghost" | "web" | "pumpkin";

export function HauntedHeading({ text, haunt }: { text: string; haunt: Haunt }) {
  return (
    <span className={styles.host}>
      {text}
      <svg
        className={`bc-holiday ${styles.haunt} ${styles[haunt]}`}
        viewBox={VIEWBOX[haunt]}
        aria-hidden="true"
        focusable="false"
      >
        <Creature haunt={haunt} />
      </svg>
    </span>
  );
}

const VIEWBOX: Record<Haunt, string> = {
  spider: "0 0 20 60",
  bat: "0 0 40 30",
  cat: "0 0 30 20",
  ghost: "0 0 24 30",
  web: "0 0 30 30",
  pumpkin: "0 0 24 22",
};

function Creature({ haunt }: { haunt: Haunt }) {
  switch (haunt) {
    case "spider":
      // The thread runs from above the heading; the spider climbs up and lets itself down.
      return (
        <g className={styles.swing}>
          <g className={styles.drop}>
            <path d="M10 -22V40" stroke="currentColor" strokeWidth="0.6" opacity="0.55" />
            <g transform="translate(10 44)">
              <path
                d="M-3-1l-4-3-2 1M-3 1l-5 0-2 2M-3 2l-4 3-1 3M3-1l4-3 2 1M3 1l5 0 2 2M3 2l4 3 1 3"
                stroke="#8a6cc8"
                strokeWidth="1"
                fill="none"
                strokeLinecap="round"
              />
              <ellipse cx="0" cy="1" rx="3.4" ry="4" fill="#1a1024" className={styles.body} />
              <circle cx="0" cy="-3.4" r="2.4" fill="#1a1024" className={styles.body} />
              <circle cx="-0.9" cy="-3.6" r="0.6" fill="#ff9a3d" />
              <circle cx="0.9" cy="-3.6" r="0.6" fill="#ff9a3d" />
            </g>
          </g>
        </g>
      );
    case "bat":
      // A bat hanging upside down from a twig under the heading, folded, now and then stretching.
      return (
        <>
          <path d="M2 3q12 -2 36 1" stroke="#9a6a3a" strokeWidth="1.6" fill="none" strokeLinecap="round" />
          <g className={styles.sway}>
            <path d="M18 4v3M22 4v3" stroke="#8a6cc8" strokeWidth="1" />
            <g className={styles.flap}>
              <path
                d="M20 8q-9 1-12 9q4-2 6 1q2-3 6-2z M20 8q9 1 12 9q-4-2-6 1q-2-3-6-2z"
                fill="#2b1650"
                className={styles.body}
              />
            </g>
            <ellipse cx="20" cy="13" rx="3.2" ry="5" fill="#1a1024" className={styles.body} />
            <path d="M17.6 18.5l-1 3 2.2-1.6zM22.4 18.5l1 3-2.2-1.6z" fill="#1a1024" className={styles.body} />
            <circle cx="18.8" cy="16.4" r="0.7" fill="#8bff6b" />
            <circle cx="21.2" cy="16.4" r="0.7" fill="#8bff6b" />
          </g>
        </>
      );
    case "cat":
      // A black cat peeking over the top of the heading: ears, eyes that blink, a paw on the letters.
      return (
        <>
          <path d="M4 20q0-10 9-11l2-6 3 5h2l3-5 1 7q4 3 4 10z" fill="#1a1024" className={styles.body} />
          <g className={styles.blink}>
            <ellipse cx="15.5" cy="14" rx="1.3" ry="1.6" fill="#ffd36b" />
            <ellipse cx="21.5" cy="14" rx="1.3" ry="1.6" fill="#ffd36b" />
            <path d="M15.5 13v2M21.5 13v2" stroke="#1a1024" strokeWidth="0.6" />
          </g>
          <path d="M1 20q2-4 6-3" stroke="#1a1024" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        </>
      );
    case "ghost":
      // A ghost peeking out from behind the start of the heading.
      return (
        <g className={styles.peek}>
          <path
            d="M3 30V12a9 9 0 0118 0v18l-3-3-3 3-3-3-3 3-3-3z"
            fill="#f3ecfb"
            opacity="0.95"
            stroke="#7a5cb8"
            strokeWidth="1"
          />
          <ellipse cx="9" cy="12" rx="1.4" ry="2" fill="#2b1650" />
          <ellipse cx="15" cy="12" rx="1.4" ry="2" fill="#2b1650" />
          <ellipse cx="12" cy="18" rx="1.6" ry="1.2" fill="#2b1650" />
        </g>
      );
    case "web":
      // A cobweb strung in the heading's top corner, with its spider resting in it.
      return (
        <>
          <g stroke="currentColor" strokeWidth="0.6" fill="none" opacity="0.6">
            <path d="M0 0L30 30M0 0L30 10M0 0L10 30M0 0L22 22" />
            <path d="M8 3q0 5-5 5M16 5q-1 10-11 11M24 8q-2 14-16 16M29 14q-6 13-15 15" />
          </g>
          <g className={styles.crawl}>
            <circle cx="15" cy="15" r="1.8" fill="#1a1024" className={styles.body} />
            <path d="M13 14l-2-1M13 16l-2 1M17 14l2-1M17 16l2 1" stroke="#8a6cc8" strokeWidth="0.7" />
          </g>
        </>
      );
    case "pumpkin":
      // A jack-o'-lantern sitting on the heading, glowing from inside.
      return (
        <>
          <ellipse cx="12" cy="14" rx="10" ry="7.5" fill="#e86f12" />
          <path d="M8 8q4-2 8 0" stroke="#b24f08" strokeWidth="0.8" fill="none" />
          <path d="M12 7V2.5" stroke="#4a7a2a" strokeWidth="2" strokeLinecap="round" />
          <path
            className={styles.glow}
            d="M6.5 12.5l2-2.2 2 2.2zM13.5 12.5l2-2.2 2 2.2zM7 16q5 3 10 0l-1.4 1.4-1.6-.7-2 1-2-1-1.6.7z"
            fill="#ffd36b"
          />
        </>
      );
  }
}
