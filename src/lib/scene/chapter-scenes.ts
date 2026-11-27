import type { Chapter } from "@/lib/content/types";
import type { BlockPosition } from "@/lib/reading/position";
import { buildTimeline } from "./timeline";
import type { SceneFrame } from "./types";

/** Scene frames for each loaded chapter, keyed by chapter index. */
export type ChapterScenes = Map<number, SceneFrame[]>;

/**
 * Builds the scene timeline of every loaded chapter. When the previous chapter is loaded
 * too, its last blocks are the lead, so a scene that continues across a chapter break stays.
 * Pure: the same chapters always give the same scenes.
 */
export function chapterScenes(chapters: Chapter[]): ChapterScenes {
  const byIndex = new Map(chapters.map((c) => [c.index, c]));
  const scenes: ChapterScenes = new Map();
  for (const chapter of chapters) {
    const lead = byIndex.get(chapter.index - 1)?.blocks ?? [];
    scenes.set(chapter.index, buildTimeline(chapter.blocks, lead));
  }
  return scenes;
}

/** The scene at a place in the book, or null when its chapter is not loaded. */
export function sceneAt(scenes: ChapterScenes, place: BlockPosition): SceneFrame | null {
  const frames = scenes.get(place.chapter);
  if (!frames || frames.length === 0) return null;
  return frames.find((f) => f.blockIndex === place.block) ?? frames[Math.min(place.block, frames.length - 1)] ?? null;
}
