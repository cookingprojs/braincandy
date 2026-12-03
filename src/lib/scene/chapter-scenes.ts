import { NEUTRAL_CHARACTER, type BookCharacter } from "./character";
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
/**
 * A book that talks to the reader (self-help, essays) keeps a calm scene: a quiet room, no
 * weather or dark places, and no dread, whatever single words its pages use.
 */
function calm(frame: SceneFrame): SceneFrame {
  const mood = frame.state.mood === "dread" || frame.state.mood === "anger" ? "calm" : frame.state.mood;
  return {
    ...frame,
    state: { ...frame.state, mood, weather: null, environment: "indoors" },
    outputs: { atmosphere: "none", texture: "room", performance: frame.outputs.performance },
  };
}

export function chapterScenes(chapters: Chapter[], character: BookCharacter = NEUTRAL_CHARACTER): ChapterScenes {
  const byIndex = new Map(chapters.map((c) => [c.index, c]));
  const scenes: ChapterScenes = new Map();
  for (const chapter of chapters) {
    const lead = byIndex.get(chapter.index - 1)?.blocks ?? [];
    const frames = buildTimeline(chapter.blocks, lead);
    scenes.set(chapter.index, character.expository ? frames.map(calm) : frames);
  }
  return scenes;
}

/** The scene at a place in the book, or null when its chapter is not loaded. */
export function sceneAt(scenes: ChapterScenes, place: BlockPosition): SceneFrame | null {
  const frames = scenes.get(place.chapter);
  if (!frames || frames.length === 0) return null;
  return frames.find((f) => f.blockIndex === place.block) ?? frames[Math.min(place.block, frames.length - 1)] ?? null;
}
