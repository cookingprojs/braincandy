/**
 * Trailer styles by genre. A style sets the pace, the text animation, and the colours, so a
 * ghost story feels slow and uneasy while an adventure moves quickly.
 */
export type TrailerStyleId = "dread" | "adventure" | "romance" | "wonder" | "mystery" | "classic";

export interface TrailerStyle {
  id: TrailerStyleId;
  /** Seconds each line stays on screen. */
  lineSeconds: number;
  /** How lines arrive: fade in slowly, slide in, or appear letter by letter. */
  textMotion: "fade" | "slide" | "type";
  /** How the scene moves: slow push in, sideways pan, or gentle drift. */
  cameraMotion: "push" | "pan" | "drift";
  accent: string;
  glow: string;
}

export const TRAILER_STYLES: Record<TrailerStyleId, TrailerStyle> = {
  dread: {
    id: "dread",
    lineSeconds: 3.4,
    textMotion: "fade",
    cameraMotion: "push",
    accent: "#ff6b4a",
    glow: "rgba(155, 107, 255, 0.35)",
  },
  adventure: {
    id: "adventure",
    lineSeconds: 2.6,
    textMotion: "slide",
    cameraMotion: "pan",
    accent: "#ffb347",
    glow: "rgba(255, 179, 71, 0.3)",
  },
  romance: {
    id: "romance",
    lineSeconds: 3.2,
    textMotion: "fade",
    cameraMotion: "drift",
    accent: "#ff8fab",
    glow: "rgba(255, 143, 171, 0.3)",
  },
  wonder: {
    id: "wonder",
    lineSeconds: 3,
    textMotion: "fade",
    cameraMotion: "drift",
    accent: "#c9a7ff",
    glow: "rgba(201, 167, 255, 0.35)",
  },
  mystery: {
    id: "mystery",
    lineSeconds: 3,
    textMotion: "type",
    cameraMotion: "push",
    accent: "#7fc4c9",
    glow: "rgba(127, 196, 201, 0.3)",
  },
  classic: {
    id: "classic",
    lineSeconds: 3,
    textMotion: "fade",
    cameraMotion: "drift",
    accent: "#e8a54b",
    glow: "rgba(232, 165, 75, 0.3)",
  },
};

const RULES: Array<[TrailerStyleId, RegExp]> = [
  ["dread", /horror|ghost|gothic|vampire|supernatural|terror|occult|monster|haunt/i],
  ["mystery", /detective|mystery|crime|murder/i],
  ["adventure", /adventure|sea stories|voyages|war|western|pirates|science fiction/i],
  ["romance", /love stories|romance|courtship/i],
  ["wonder", /fairy|fantasy|folklore|legends|juvenile|children/i],
];

export function trailerStyleFor(subjects: string[], title: string): TrailerStyle {
  const text = [...subjects, title].join(" ; ");
  const match = RULES.find(([, pattern]) => pattern.test(text));
  return TRAILER_STYLES[match?.[0] ?? "classic"];
}
