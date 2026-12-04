/**
 * Designed fallback cover styles. A book always gets the same style, chosen from its id,
 * so a cover never changes between visits. Standard and Kiroween sets follow the cover
 * style guide: deep backgrounds, one warm accent, light type.
 */
export interface CoverStyle {
  background: string;
  ink: string;
  accent: string;
  motif: "moon" | "candle" | "raven" | "door" | "leaf" | "star" | "balloon" | "kite" | "sun";
}

const STANDARD: CoverStyle[] = [
  { background: "#1f2a3a", ink: "#f2ead8", accent: "#e8b04a", motif: "moon" },
  { background: "#3a2420", ink: "#f6e8d6", accent: "#e07a4f", motif: "candle" },
  { background: "#23332c", ink: "#eef0e2", accent: "#c9d46a", motif: "leaf" },
  { background: "#2e2540", ink: "#efe6f6", accent: "#d79be6", motif: "star" },
  { background: "#352b1f", ink: "#f4ead2", accent: "#d6a84f", motif: "door" },
  { background: "#1c2b33", ink: "#e6f0f2", accent: "#7fc4c9", motif: "raven" },
];

const KIROWEEN: CoverStyle[] = [
  { background: "#140f1f", ink: "#f3e9ff", accent: "#ff8a3d", motif: "moon" },
  { background: "#1a1022", ink: "#f6ecff", accent: "#9b6bff", motif: "raven" },
  { background: "#0f1a17", ink: "#e9fff4", accent: "#7dffb0", motif: "candle" },
  { background: "#1f0f12", ink: "#ffeef0", accent: "#ff5d6c", motif: "door" },
  { background: "#16131f", ink: "#f2eefc", accent: "#ffcc4d", motif: "star" },
];

/**
 * Kids' covers: bright, friendly colours and playful motifs (a balloon, a kite, a smiling
 * sun), with rounded type, so the kids' shelves look like picture books.
 */
const KIDS: CoverStyle[] = [
  { background: "#ffd23f", ink: "#3a1f00", accent: "#ff5d8f", motif: "balloon" },
  { background: "#5ec8f2", ink: "#0d2a45", accent: "#ffe066", motif: "kite" },
  { background: "#8fe388", ink: "#173d12", accent: "#ff8c42", motif: "sun" },
  { background: "#ff9f6b", ink: "#3b1405", accent: "#7b5cff", motif: "star" },
  { background: "#c9a7ff", ink: "#2a1150", accent: "#ffd23f", motif: "moon" },
];

function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Holiday cover sets: each holiday's colours, with the shared motifs. */
const HOLIDAYS: Record<string, CoverStyle[]> = {
  christmas: [
    { background: "#0f2a1c", ink: "#f4f1e8", accent: "#e8433a", motif: "star" },
    { background: "#2a0f12", ink: "#fff3ea", accent: "#ffd36b", motif: "candle" },
    { background: "#12202e", ink: "#eef4fb", accent: "#f4f1e8", motif: "moon" },
  ],
  hanukkah: [
    { background: "#0f1c3a", ink: "#f1f4fb", accent: "#ffd36b", motif: "candle" },
    { background: "#162a52", ink: "#eef3ff", accent: "#c9d4ea", motif: "star" },
    { background: "#0b1226", ink: "#f1f4fb", accent: "#7fb2ff", motif: "moon" },
  ],
  genna: [
    { background: "#1d2a14", ink: "#f8f1e2", accent: "#f2c230", motif: "candle" },
    { background: "#2a1a0c", ink: "#f8f1e2", accent: "#d8322a", motif: "star" },
    { background: "#15110a", ink: "#f8f1e2", accent: "#5fbf6f", motif: "leaf" },
  ],
  lunar: [
    { background: "#3a0c0c", ink: "#fff1e4", accent: "#ffcc4d", motif: "moon" },
    { background: "#1f0a0a", ink: "#fdf0e6", accent: "#ff4d3d", motif: "star" },
    { background: "#2a1508", ink: "#fff1e4", accent: "#ffb3c4", motif: "leaf" },
  ],
  diwali: [
    { background: "#24123a", ink: "#fbf1ff", accent: "#ffa41b", motif: "candle" },
    { background: "#3a0f2a", ink: "#fff0f8", accent: "#ffc94d", motif: "star" },
    { background: "#130a1d", ink: "#fbf1ff", accent: "#ff6fa8", motif: "moon" },
  ],
  ramadan: [
    { background: "#0b2a30", ink: "#eef7f3", accent: "#e9b949", motif: "moon" },
    { background: "#132036", ink: "#f2f0ff", accent: "#e9b949", motif: "star" },
    { background: "#2a1830", ink: "#fbeefa", accent: "#6fd3c0", motif: "candle" },
  ],
  nowruz: [
    { background: "#16301c", ink: "#f3fbef", accent: "#ff8fb8", motif: "leaf" },
    { background: "#2c1a26", ink: "#fff0f6", accent: "#9be37a", motif: "sun" },
    { background: "#10263a", ink: "#eef6ff", accent: "#f2c230", motif: "kite" },
  ],
  enkutatash: [
    { background: "#2b2410", ink: "#fbf6e6", accent: "#ffd02e", motif: "sun" },
    { background: "#1d2a14", ink: "#f4fbe6", accent: "#ffd02e", motif: "leaf" },
    { background: "#331a0c", ink: "#fff1e4", accent: "#ff8a3d", motif: "candle" },
  ],
};

/** The cover set for a page's look. */
export type CoverTheme = "standard" | "kiroween" | "kids" | keyof typeof HOLIDAYS;
export function coverThemeFor(look: string): CoverTheme {
  return look === "kiroween" ? "kiroween" : look in HOLIDAYS ? (look as CoverTheme) : "standard";
}

export function coverStyle(bookId: string, theme: CoverTheme): CoverStyle {
  const set = theme === "kids" ? KIDS : theme === "kiroween" ? KIROWEEN : (HOLIDAYS[theme] ?? STANDARD);
  return set[hash(bookId) % set.length]!;
}
