import { describe, expect, it } from "vitest";
import type { Block, Chapter } from "@/lib/content/types";
import { firstSentenceFrom, nextSentence, sentenceAt } from "./position";

function chapter(index: number, blocks: Array<[Block["kind"], string]>): Chapter {
  return {
    index,
    title: `Chapter ${index}`,
    blocks: blocks.map(([kind, text], i) => ({ index: i, kind, text })),
  };
}

const book = [
  chapter(1, [
    ["heading", "Chapter 1"],
    ["paragraph", "One. Two."],
    ["break", ""],
    ["paragraph", "Three."],
  ]),
  chapter(2, [["paragraph", "Four. Five."]]),
];

describe("reading position", () => {
  it("walks every sentence in order across blocks and chapters, skipping headings and breaks", () => {
    const seen: string[] = [];
    let at = firstSentenceFrom(book, { chapter: 1, block: 0 });
    while (at) {
      seen.push(sentenceAt(book, at).trim());
      at = nextSentence(book, at);
    }
    expect(seen).toEqual(["One.", "Two.", "Three.", "Four.", "Five."]);
  });

  it("continues at the first loaded chapter when the position's chapter is gone", () => {
    expect(nextSentence([book[1]!], { chapter: 1, block: 3, sentence: 0 })).toEqual({
      chapter: 2,
      block: 0,
      sentence: 0,
    });
  });
});
