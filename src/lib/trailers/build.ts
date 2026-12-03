import type { Chapter } from "@/lib/content/types";
import { firstStoryChapter } from "@/lib/content/front-matter";
import type { AtmosphereId, PerformanceSpec } from "@/lib/scene/mapping";
import { buildTimeline } from "@/lib/scene/timeline";
import { stagePassage } from "@/lib/perform/staging";
import { pickTrailerBeats, type TrailerBeat } from "./beats";
import { trailerStyleFor, type TrailerStyleId } from "./style";

/**
 * Everything a trailer needs, built once per book from the book itself: lines from the
 * opening chosen for each beat of the trailer guide (see beats.ts), the scene the opening
 * sets (place, weather, action), and a style for the genre. The player turns this into a
 * 25 to 35 second animated trailer.
 */
/** Bumped whenever the trailer format changes; stored and cached trailers are then rebuilt. */
export const TRAILER_VERSION = 6;

export interface TrailerData {
  version: typeof TRAILER_VERSION;
  bookId: string;
  style: TrailerStyleId;
  atmosphere: AtmosphereId;
  performance: PerformanceSpec | null;
  /** The book's own sentences from its opening, in the order of the trailer guide. */
  beats: TrailerBeat[];
  /**
   * The scene for each beat (same order): where that sentence is set and what the figures do
   * there, so the trailer cuts between places and actions as it goes.
   */
  scenes: Array<{ atmosphere: AtmosphereId; performance: PerformanceSpec | null }>;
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
    ? { blocks: chapters.slice(chapters.indexOf(start), chapters.indexOf(start) + 4).flatMap((c) => c.blocks) }
    : null;
  const scene = start ? openingScene(start) : { atmosphere: "night" as AtmosphereId, performance: null };
  const beats = opening ? pickTrailerBeats(opening.blocks) : [];
  const frames = opening ? buildTimeline(opening.blocks) : [];
  const scenes = beats.map((beat, i) => {
    const frame = beat.block !== undefined ? (frames[beat.block] ?? null) : null;
    const staged = stagePassage(beat.text, frame, i);
    return {
      atmosphere: staged.atmosphere === "none" ? scene.atmosphere : staged.atmosphere,
      performance: staged.performance,
    };
  });
  return {
    version: TRAILER_VERSION,
    bookId: book.id,
    style: trailerStyleFor(book.subjects, book.title).id,
    atmosphere: scene.atmosphere,
    performance: scene.performance,
    beats,
    scenes,
    pictures: [],
  };
}
