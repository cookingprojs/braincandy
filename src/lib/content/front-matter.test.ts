import { describe, expect, it } from "vitest";
import { firstStoryChapter } from "./front-matter";

const chapter = (title: string, texts: string[]) => ({
  title,
  blocks: texts.map((text, index) => ({ index, kind: "paragraph" as const, text })),
});

describe("firstStoryChapter", () => {
  it("skips a title page and contents list", () => {
    const opening = chapter("Opening", ["Frankenstein;", "by Mary Shelley", "CONTENTS", "Letter 1 Letter 2"]);
    expect(firstStoryChapter([opening, chapter("Letter 1", ["Story text."])])).toBe(1);
  });

  it("keeps a long opening that is a real prologue", () => {
    const prologue = chapter("Opening", ["word ".repeat(600)]);
    expect(firstStoryChapter([prologue, chapter("Chapter 1", ["Text."])])).toBe(0);
  });

  it("starts at the first chapter when it is already a story chapter", () => {
    expect(firstStoryChapter([chapter("Chapter I", ["Text."]), chapter("Chapter II", ["Text."])])).toBe(0);
  });
});
