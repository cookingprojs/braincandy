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

export function coverStyle(bookId: string, theme: "standard" | "kiroween" | "kids"): CoverStyle {
  const set = theme === "kids" ? KIDS : theme === "kiroween" ? KIROWEEN : STANDARD;
  return set[hash(bookId) % set.length]!;
}
