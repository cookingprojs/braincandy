import type { Chapter } from "@/lib/content/types";
import { firstStoryChapter } from "@/lib/content/front-matter";
import type { AtmosphereId, PerformanceSpec } from "@/lib/scene/mapping";
import { buildTimeline } from "@/lib/scene/timeline";
import { trailerHook } from "./hook";
import { pickTrailerLines, type TrailerLine } from "./lines";
import { trailerStyleFor, type TrailerStyleId } from "./style";

/**
 * Everything a trailer needs, built once per book from the book itself: the most atmospheric
 * opening lines, the scene the opening sets (place, weather, action), and a style for the
 * genre. The player turns this into a 15 to 20 second animated trailer.
 */
/** Bumped whenever the trailer format changes; stored and cached trailers are then rebuilt. */
export const TRAILER_VERSION = 2;

export interface TrailerData {
  version: typeof TRAILER_VERSION;
  bookId: string;
  style: TrailerStyleId;
  atmosphere: AtmosphereId;
  performance: PerformanceSpec | null;
  /** What the book is about, without spoilers: shown before the title and author. */
  hook: string[];
  /** The opening's most atmospheric sentences, kept for screen readers and later formats. */
  lines: TrailerLine[];
  /** Scene pictures (AI artwork), added later within the daily image budget. */
  pictures: string[];
}

/** The scene used for the trailer: the most common atmosphere in the opening, and its strongest moment. */
/** Signals of one kind across the opening, most frequent first. */
function ranked(values: Array<string | null>): string[] {
  const counts = new Map<string, number>();
  for (const v of values) if (v) counts.set(v, (counts.get(v) ?? 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([v]) => v);
}

function openingScene(chapter: Chapter): {
  atmosphere: AtmosphereId;
  performance: PerformanceSpec | null;
  moods: string[];
  actions: string[];
} {
  const frames = buildTimeline(chapter.blocks.slice(0, 80));
  const counts = new Map<AtmosphereId, number>();
  for (const frame of frames) counts.set(frame.outputs.atmosphere, (counts.get(frame.outputs.atmosphere) ?? 0) + 1);
  counts.delete("none");
  const atmosphere = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "night";
  const performance =
    frames.find((f) => f.outputs.atmosphere === atmosphere && f.outputs.performance)?.outputs.performance ?? null;
  return {
    atmosphere,
    performance,
    moods: ranked(frames.map((f) => f.state.mood)),
    actions: ranked(frames.map((f) => f.state.action)),
  };
}

export function buildTrailer(
  book: { id: string; title: string; subjects: string[]; description: string },
  chapters: Chapter[],
): TrailerData {
  const start = chapters[firstStoryChapter(chapters)] ?? chapters[0];
  const opening = start
    ? { blocks: chapters.slice(chapters.indexOf(start), chapters.indexOf(start) + 2).flatMap((c) => c.blocks) }
    : null;
  const scene = start
    ? openingScene(start)
    : { atmosphere: "night" as AtmosphereId, performance: null, moods: [], actions: [] };
  return {
    version: TRAILER_VERSION,
    bookId: book.id,
    style: trailerStyleFor(book.subjects, book.title).id,
    atmosphere: scene.atmosphere,
    performance: scene.performance,
    hook: trailerHook(book, scene),
    lines: opening ? pickTrailerLines(opening.blocks) : [],
    pictures: [],
  };
}
