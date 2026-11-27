import { describe, expect, it } from "vitest";
import type { Block, Chapter } from "@/lib/content/types";
import { chapterScenes, sceneAt } from "./chapter-scenes";

const chapter = (index: number, texts: string[]): Chapter => ({
  index,
  title: `Chapter ${index}`,
  blocks: texts.map((text, i): Block => ({ index: i, kind: "paragraph", text })),
});

const stormy = chapter(1, ["The storm raged; thunder rolled and lightning split the sky over the moor."]);
const calm = chapter(2, ["She waited by the door."]);

describe("chapter scenes", () => {
  it("carries a scene across a chapter break when the previous chapter is loaded", () => {
    expect(sceneAt(chapterScenes([stormy, calm]), { chapter: 2, block: 0 })?.state.weather).toBe("storm");
  });

  it("starts fresh when the previous chapter is not loaded", () => {
    expect(sceneAt(chapterScenes([calm]), { chapter: 2, block: 0 })?.state.weather).toBeNull();
  });

  it("returns null for a chapter that is not loaded", () => {
    expect(sceneAt(chapterScenes([calm]), { chapter: 7, block: 0 })).toBeNull();
  });
});
