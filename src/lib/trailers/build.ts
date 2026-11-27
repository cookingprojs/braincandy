import type { Chapter } from "@/lib/content/types";
import { firstStoryChapter } from "@/lib/content/front-matter";
import type { AtmosphereId, PerformanceSpec } from "@/lib/scene/mapping";
import { buildTimeline } from "@/lib/scene/timeline";
import { pickTrailerLines, type TrailerLine } from "./lines";
import { trailerStyleFor, type TrailerStyleId } from "./style";

/**
 * Everything a trailer needs, built once per book from the book itself: the most atmospheric
 * opening lines, the scene the opening sets (place, weather, action), and a style for the
 * genre. The player turns this into a 15 to 20 second animated trailer.
 */
export interface TrailerData {
  version: 1;
  bookId: string;
  style: TrailerStyleId;
  atmosphere: AtmosphereId;
  performance: PerformanceSpec | null;
  lines: TrailerLine[];
  /** Scene pictures (AI artwork), added later within the daily image budget. */
  pictures: string[];
}

/** The scene used for the trailer: the most common atmosphere in the opening, and its strongest moment. */
function openingScene(chapter: Chapter): { atmosphere: AtmosphereId; performance: PerformanceSpec | null } {
  const frames = buildTimeline(chapter.blocks.slice(0, 80));
  const counts = new Map<AtmosphereId, number>();
  for (const frame of frames) counts.set(frame.outputs.atmosphere, (counts.get(frame.outputs.atmosphere) ?? 0) + 1);
  counts.delete("none");
  const atmosphere = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "night";
  const performance =
    frames.find((f) => f.outputs.atmosphere === atmosphere && f.outputs.performance)?.outputs.performance ?? null;
  return { atmosphere, performance };
}

export function buildTrailer(
  book: { id: string; title: string; subjects: string[] },
  chapters: Chapter[],
): TrailerData {
  const start = chapters[firstStoryChapter(chapters)] ?? chapters[0];
  const opening = start
    ? { blocks: chapters.slice(chapters.indexOf(start), chapters.indexOf(start) + 2).flatMap((c) => c.blocks) }
    : null;
  const scene = start ? openingScene(start) : { atmosphere: "night" as AtmosphereId, performance: null };
  return {
    version: 1,
    bookId: book.id,
    style: trailerStyleFor(book.subjects, book.title).id,
    atmosphere: scene.atmosphere,
    performance: scene.performance,
    lines: opening ? pickTrailerLines(opening.blocks) : [],
    pictures: [],
  };
}
