import { hashString } from "@/lib/scene/seed";
import styles from "./HeadingDecor.module.css";

/**
 * A small Halloween flourish after a heading in the Kiroween look: a witch hat, candy corn, a
 * potion, a cauldron, and more, each heading always getting the same one (chosen from its
 * text), so headings differ from each other. Decoration only: hidden from screen readers,
 * shown only in the Kiroween look (`.bc-holiday`), and never on a book's own headings.
 */
const DESIGNS = [
  "hat",
  "candycorn",
  "potion",
  "cauldron",
  "moon",
  "skull",
  "tombstone",
  "broom",
  "eyeball",
  "lollipop",
  "bones",
  "catface",
  "spiderweb",
  "pumpkin",
] as const;
type Design = (typeof DESIGNS)[number];

function Drawing({ design }: { design: Design }) {
  switch (design) {
    case "hat":
      return (
        <>
          <path d="M3 18h18" stroke="#2b1650" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M7 17l4-13 2 3 2-1-1 11z" fill="#3d2470" />
          <path d="M8.2 14.6h6.6" stroke="#ff9a3d" strokeWidth="1.6" />
        </>
      );
    case "candycorn":
      return (
        <>
          <path d="M12 3l6 16H6z" fill="#fff4dc" />
          <path d="M8.1 13.4h7.8L18 19H6z" fill="#ff9a3d" />
          <path d="M6 19h12l-.7-1.9H6.7z" fill="#ffd36b" />
        </>
      );
    case "potion":
      return (
        <>
          <path d="M10 3h4v4l4 5a5 5 0 0 1-4 8h-4a5 5 0 0 1-4-8l4-5z" fill="#2c1d48" stroke="#b892ff" strokeWidth="1" />
          <path d="M7 14h10a4 4 0 0 1-3 5h-4a4 4 0 0 1-3-5z" fill="#8dff6a" />
          <circle className={styles.bubble} cx="12" cy="11" r="0.9" fill="#8dff6a" />
        </>
      );
    case "cauldron":
      return (
        <>
          <path d="M4 10h16l-1 6a6 6 0 0 1-6 4h-2a6 6 0 0 1-6-4z" fill="#1e1a2e" stroke="#4a4466" strokeWidth="1" />
          <ellipse cx="12" cy="10" rx="8" ry="1.8" fill="#8dff6a" />
          <circle className={styles.bubble} cx="10" cy="7" r="1" fill="#8dff6a" />
        </>
      );
    case "moon":
      return (
        <>
          <path d="M15 4a8 8 0 1 0 5 13A7 7 0 0 1 15 4z" fill="#ffd36b" />
          <path className={styles.twinkle} d="M6 5l.6 1.4L8 7l-1.4.6L6 9l-.6-1.4L4 7l1.4-.6z" fill="#f7f3ff" />
        </>
      );
    case "skull":
      return (
        <>
          <path
            d="M5 11a7 7 0 0 1 14 0c0 3-1 4-2 5v3H7v-3c-1-1-2-2-2-5z"
            fill="#ece6d6"
            stroke="#8a7f6a"
            strokeWidth="0.6"
          />
          <circle cx="9" cy="11.5" r="1.8" fill="#2b1650" />
          <circle cx="15" cy="11.5" r="1.8" fill="#2b1650" />
          <path d="M10 19v-2M12 19v-2M14 19v-2" stroke="#2b1650" strokeWidth="0.8" />
        </>
      );
    case "tombstone":
      return (
        <>
          <path d="M6 20V9a6 6 0 0 1 12 0v11z" fill="#5c5a72" />
          <path d="M9.5 10h5M12 8v6" stroke="#2b2840" strokeWidth="1.2" />
          <path d="M3 20h18" stroke="#3a6b2a" strokeWidth="1.6" strokeLinecap="round" />
        </>
      );
    case "broom":
      return (
        <>
          <path d="M18 3L9 14" stroke="#8a5a2b" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M9 13l-5 6 3 1 2-2-1 3 3-1 1-3 1 2 1-3z" fill="#d9a441" />
        </>
      );
    case "eyeball":
      return (
        <>
          <circle cx="12" cy="12" r="7" fill="#f7f3ff" />
          <path d="M5.5 9l3 1M18 15l-3-1M7 16l2-2" stroke="#ff5a6b" strokeWidth="0.6" />
          <circle className={styles.look} cx="12" cy="12" r="3" fill="#8dff6a" />
          <circle className={styles.look} cx="12" cy="12" r="1.4" fill="#120a1e" />
        </>
      );
    case "lollipop":
      return (
        <>
          <path d="M12 13v8" stroke="#f7f3ff" strokeWidth="1.4" strokeLinecap="round" />
          <circle cx="12" cy="8" r="5.5" fill="#ff7fa8" />
          <path d="M12 8a2 2 0 1 1 2 2 4 4 0 1 1-4-4" fill="none" stroke="#fff4dc" strokeWidth="1.2" />
        </>
      );
    case "bones":
      return (
        <g fill="#ece6d6" stroke="#8a7f6a" strokeWidth="0.6">
          {[45, -45].map((angle) => (
            <g key={angle} transform={`rotate(${angle} 12 12)`}>
              <rect x="5" y="10.8" width="14" height="2.4" rx="1" />
              <circle cx="4.6" cy="10.6" r="1.7" />
              <circle cx="4.6" cy="13.4" r="1.7" />
              <circle cx="19.4" cy="10.6" r="1.7" />
              <circle cx="19.4" cy="13.4" r="1.7" />
            </g>
          ))}
        </g>
      );
    case "catface":
      return (
        <>
          <path d="M5 8l1-5 4 3h4l4-3 1 5c1 2 1 4 0 6-1 4-4 6-7 6s-6-2-7-6c-1-2-1-4 0-6z" fill="#17121f" />
          <ellipse cx="9.3" cy="12" rx="1.3" ry="2" fill="#ffd36b" />
          <ellipse cx="14.7" cy="12" rx="1.3" ry="2" fill="#ffd36b" />
          <path d="M11.3 15.5h1.4l-.7.8z" fill="#ff7fa8" />
        </>
      );
    case "spiderweb":
      return (
        <g stroke="currentColor" strokeWidth="0.8" fill="none" opacity="0.7">
          <path d="M3 3l18 18M12 3v18M3 12h18M3 21L21 3" />
          <path d="M12 7l3.5 1.5L17 12l-1.5 3.5L12 17l-3.5-1.5L7 12l1.5-3.5z" />
          <path d="M12 4l6 2 2 6-2 6-6 2-6-2-2-6 2-6z" opacity="0.6" />
        </g>
      );
    case "pumpkin":
      return (
        <>
          <ellipse cx="12" cy="14" rx="8" ry="6.5" fill="#e86f12" />
          <path d="M12 7.5V4" stroke="#4a7a2a" strokeWidth="1.6" strokeLinecap="round" />
          <path
            d="M8 12l1.6-1.6L11 12zM13 12l1.4-1.6L16 12zM8.5 16q3.5 2 7 0l-1 1-1.2-.5-1.3.7-1.3-.7-1.2.5z"
            fill="#ffd36b"
          />
        </>
      );
  }
}

/** The app's own headings each get their own design, so no two on a page match. */
const CHOSEN: Record<string, Design> = {
  Library: "eyeball",
  "Continue reading": "broom",
  Saved: "candycorn",
  Completed: "hat",
  Downloaded: "spiderweb",
  "Your own books": "potion",
  "More to discover": "moon",
  Milestones: "hat",
  "Your books": "lollipop",
  Menu: "pumpkin",
  "Search in book": "eyeball",
  "Your audio": "cauldron",
  Offline: "tombstone",
  Bookmarks: "bones",
  Chapters: "catface",
  "Reading settings": "skull",
  Comments: "hat",
  Page: "moon",
  Candy: "candycorn",
  Voice: "catface",
  Translation: "potion",
  Sound: "broom",
};

export function HeadingDecor({ text }: { text: string }) {
  const design = CHOSEN[text] ?? DESIGNS[hashString(text) % DESIGNS.length]!;
  return (
    <svg className={`bc-holiday ${styles.decor}`} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <Drawing design={design} />
    </svg>
  );
}
