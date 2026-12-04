import { describe, expect, it } from "vitest";
import type { Block } from "@/lib/content/types";
import { buildTimeline } from "@/lib/scene/timeline";
import { scoreChapter, segmentAt } from "./score";

const para = (text: string): Block => ({ index: 0, kind: "paragraph", text });
const indexed = (blocks: Block[]) => blocks.map((b, index) => ({ ...b, index }));

const calm = "They sat quietly in the garden and talked of ordinary things while the afternoon passed.";
const dread = "A scream of terror rang out; dread and horror seized him as the ghastly thing crept nearer in the dark.";

describe("scoreChapter", () => {
  const blocks = indexed([
    { index: 0, kind: "heading", text: "Chapter I" },
    ...Array(14).fill(para(calm)),
    { index: 0, kind: "break", text: "" },
    ...Array(14).fill(para(dread)),
  ]);
  const segments = scoreChapter(buildTimeline(blocks), blocks);

  it("covers every block exactly once, in order", () => {
    expect(segments[0]!.from).toBe(0);
    expect(segments.at(-1)!.to).toBe(blocks.length - 1);
    for (let i = 1; i < segments.length; i++) expect(segments[i]!.from).toBe(segments[i - 1]!.to + 1);
  });

  it("is silent on the heading and at the scene break", () => {
    expect(segmentAt(segments, 0)?.mood).toBeNull();
    expect(segmentAt(segments, 15)?.mood).toBeNull();
    expect(segmentAt(segments, 16)?.mood).toBeNull();
  });

  it("changes the music with the passage's mood and marks the turn into dread with a tension cue", () => {
    const late = segmentAt(segments, blocks.length - 3)!;
    expect(late.mood).toBe("dread");
    const turn = segments.find((s) => s.mood === "dread");
    expect(turn?.cue).toBe("tension");
    expect(segmentAt(segments, 5)?.mood).not.toBe("dread");
  });

  it("never changes the music for a moment", () => {
    const flicker = indexed([...Array(12).fill(para(calm)), para(dread), ...Array(12).fill(para(calm))]);
    const moods = scoreChapter(buildTimeline(flicker), flicker).map((s) => s.mood);
    expect(new Set(moods).size).toBe(1);
  });

  it("gives an empty chapter no score", () => {
    expect(scoreChapter([], [])).toEqual([]);
  });

  it("fits the music to the book: no dark score for a book that talks to the reader", () => {
    const dreadBlocks = indexed(Array(14).fill(para(dread)));
    const frames = buildTimeline(dreadBlocks);
    const story = scoreChapter(frames, dreadBlocks).map((s) => s.mood);
    const guide = scoreChapter(frames, dreadBlocks, { expository: true, dark: false, kind: "selfhelp" }).map(
      (s) => s.mood,
    );
    expect(story).toContain("dread");
    expect(guide).not.toContain("dread");
    expect(guide.filter(Boolean).every((m) => m === "calm")).toBe(true);
  });
});
