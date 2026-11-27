import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { splitBlocks } from "./blocks";
import { parseChapters } from "./chapters";
import { splitSentences } from "./sentences";

const words = (s: string) => s.split(/\s+/).filter(Boolean);

describe("splitBlocks", () => {
  it("joins hard-wrapped lines into one paragraph", () => {
    const blocks = splitBlocks("It was a dreary\nnight of November.\n\nNext paragraph.");
    expect(blocks.map((b) => b.text)).toEqual(["It was a dreary night of November.", "Next paragraph."]);
  });

  it("detects headings and scene breaks", () => {
    const blocks = splitBlocks("CHAPTER I.\n\nText here.\n\n* * *\n\nMore.");
    expect(blocks.map((b) => b.kind)).toEqual(["heading", "paragraph", "break", "paragraph"]);
  });

  it("never changes, drops, or reorders words (property)", () => {
    const word = fc.stringMatching(/^[A-Za-z',;:.!?-]{1,10}$/);
    const paragraph = fc
      .array(
        fc.array(word, { minLength: 1, maxLength: 12 }).map((w) => w.join(" ")),
        { minLength: 1, maxLength: 4 },
      )
      .map((lines) => lines.join("\n"));
    fc.assert(
      fc.property(fc.array(paragraph, { minLength: 1, maxLength: 8 }), (paragraphs) => {
        const raw = paragraphs.join("\n\n");
        const out = splitBlocks(raw).flatMap((b) => words(b.text));
        expect(out).toEqual(words(raw));
      }),
    );
  });
});

describe("parseChapters", () => {
  it("starts chapters at headings and folds tiny contents entries into the next chapter", () => {
    const body = (n: number) =>
      Array.from({ length: n }, (_, i) => `Sentence number ${i} of the story goes on.`).join(" ");
    const raw = ["CONTENTS", "Chapter 1", "Chapter 2", "Chapter 1", body(20), "Chapter 2", body(20)].join("\n\n");
    const chapters = parseChapters(raw);
    expect(chapters).toHaveLength(2);
    expect(chapters[1]?.title).toBe("Chapter 2");
    const all = chapters.flatMap((c) => c.blocks.flatMap((b) => words(b.text)));
    expect(all).toEqual(words(raw));
  });

  it("splits text with no headings into parts", () => {
    const raw = Array.from({ length: 100 }, (_, i) => `Paragraph ${i} has a few words in it.`).join("\n\n");
    const chapters = parseChapters(raw);
    expect(chapters.length).toBeGreaterThan(1);
    expect(chapters[0]?.title).toBe("Part 1");
  });
});

describe("splitSentences", () => {
  it("returns sentences that join back to the original (property)", () => {
    fc.assert(
      fc.property(fc.string({ maxLength: 200 }), (text) => {
        expect(splitSentences(text).join("")).toBe(text);
      }),
    );
  });

  it("splits on sentence punctuation and keeps closing quotes", () => {
    expect(splitSentences('He spoke. "Run!" she cried. Then silence')).toEqual([
      "He spoke. ",
      '"Run!" ',
      "she cried. ",
      "Then silence",
    ]);
  });
});
