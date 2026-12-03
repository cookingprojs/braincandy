import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { creditReading, EMPTY_TREATS, markFinished, milestoneProgress, treatsFor, WORDS_PER_TREAT } from "./treats";

const book = { id: "b", title: "T", author: "A" };
const perBlock = (from: { block: number }, to: { block: number }) => (to.block - from.block) * 100;

describe("Trick or Treat", () => {
  it("counts words read in order, from the place reading started", () => {
    let s = creditReading(EMPTY_TREATS, book, { chapter: 1, block: 0 }, perBlock);
    expect(s.words).toBe(0);
    s = creditReading(s, book, { chapter: 1, block: 3 }, perBlock);
    expect(s.words).toBe(300);
    // Going back and reading again never counts twice.
    s = creditReading(s, book, { chapter: 1, block: 1 }, perBlock);
    s = creditReading(s, book, { chapter: 1, block: 3 }, perBlock);
    expect(s.words).toBe(300);
  });

  it("does not count a big jump as reading, but reading resumes from there", () => {
    let s = creditReading(EMPTY_TREATS, book, { chapter: 1, block: 0 }, perBlock);
    s = creditReading(s, book, { chapter: 1, block: 100 }, perBlock);
    expect(s.words).toBe(0);
    s = creditReading(s, book, { chapter: 1, block: 102 }, perBlock);
    expect(s.words).toBe(200);
  });

  it("never takes treats away (property)", () => {
    fc.assert(
      fc.property(fc.array(fc.integer({ min: 0, max: 40 }), { maxLength: 30 }), (blocks) => {
        let s = creditReading(EMPTY_TREATS, book, { chapter: 1, block: 0 }, perBlock);
        let last = 0;
        for (const b of blocks) {
          s = creditReading(s, book, { chapter: 1, block: b }, perBlock);
          expect(s.words).toBeGreaterThanOrEqual(last);
          last = s.words;
        }
      }),
    );
  });

  it("gives a treat per 500 words and names the milestones", () => {
    expect(treatsFor(WORDS_PER_TREAT * 10 + 1)).toBe(10);
    expect(milestoneProgress(10).reached.map((m) => m.name)).toEqual(["First treat", "A pocketful"]);
    expect(milestoneProgress(10).next?.treats).toBe(25);
    const s = markFinished(creditReading(EMPTY_TREATS, book, { chapter: 0, block: 0 }, perBlock), "b");
    expect(s.books.b?.finished).toBe(true);
  });
});
