import { describe, expect, it } from "vitest";
import fc from "fast-check";
import type { Block, Chapter } from "@/lib/content/types";
import { sentencesOf } from "@/lib/content/parse/sentences";
import { bookPassages, chapterPassages, MAX_PASSAGE_WORDS, passageIndexAt, passageStart } from "./passages";

const chapter = (index: number, blocks: Array<[Block["kind"], string]>): Chapter => ({
  index,
  title: `Chapter ${index}`,
  blocks: blocks.map(([kind, text], i) => ({ index: i, kind, text })),
});

/** Every sentence the passages show, in order, as "block:sentence". */
const shown = (ch: Chapter) =>
  chapterPassages(ch).flatMap((p) =>
    p.parts.flatMap((part) =>
      Array.from({ length: part.last - part.first + 1 }, (_, i) => `${part.block}:${part.first + i}`),
    ),
  );

/** Every sentence of the chapter's paragraphs and headings, in order. */
const all = (ch: Chapter) =>
  ch.blocks.filter((b) => b.kind !== "break").flatMap((b) => sentencesOf(b.text).map((_, i) => `${b.index}:${i}`));

describe("passages", () => {
  it("shows every sentence exactly once, in reading order (property)", () => {
    const sentence = fc
      .array(fc.constantFrom("dark", "night", "she", "ran", "the", "old", "house", "wind"), {
        minLength: 1,
        maxLength: 30,
      })
      .map((w) => `${w.join(" ")}.`);
    const block = fc.oneof(
      fc
        .array(sentence, { minLength: 1, maxLength: 12 })
        .map((s) => ["paragraph", s.join(" ")] as [Block["kind"], string]),
      fc.constant(["heading", "Chapter One"] as [Block["kind"], string]),
      fc.constant(["break", ""] as [Block["kind"], string]),
    );
    fc.assert(
      fc.property(fc.array(block, { minLength: 1, maxLength: 20 }), (blocks) => {
        const ch = chapter(1, blocks);
        expect(shown(ch)).toEqual(all(ch));
      }),
    );
  });

  it("splits long paragraphs at sentence ends and groups short ones", () => {
    const long = Array.from(
      { length: 8 },
      () => "One two three four five six seven eight nine ten twelve twelve.",
    ).join(" ");
    const ch = chapter(1, [
      ["heading", "Letter 1"],
      ["paragraph", "To Mrs. Saville, England."],
      ["paragraph", "St. Petersburgh, Dec. 11th."],
      ["paragraph", long],
    ]);
    const passages = chapterPassages(ch);
    expect(passages.map((p) => p.kind)).toEqual(["heading", "text", "text", "text"]);
    expect(passages[1]!.parts.map((p) => p.block)).toEqual([1, 2]);
    for (const p of passages.slice(2)) expect(p.words).toBeLessThanOrEqual(MAX_PASSAGE_WORDS);
  });

  it("keeps passages within a smaller limit when the screen holds fewer words", () => {
    const long = Array.from({ length: 10 }, () => "One two three four five six seven eight nine ten.").join(" ");
    const passages = chapterPassages(chapter(1, [["paragraph", long]]), 20);
    expect(passages.length).toBeGreaterThan(4);
    for (const p of passages) expect(p.words).toBeLessThanOrEqual(20);
  });

  it("finds the passage for a place, across chapters", () => {
    const passages = bookPassages([
      chapter(2, [["paragraph", "Later words here that are long enough to stand alone as a whole paragraph of text."]]),
      chapter(1, [["heading", "One"]]),
    ]);
    expect(passages[0]!.chapter).toBe(1);
    expect(passageIndexAt(passages, { chapter: 2, block: 0 })).toBe(1);
    expect(passageIndexAt(passages, { chapter: 9, block: 0 })).toBe(-1);
    expect(passageStart(passages[1]!)).toEqual({ chapter: 2, block: 0, sentence: 0 });
  });
});
