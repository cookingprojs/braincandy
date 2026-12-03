import { describe, expect, it } from "vitest";
import fc from "fast-check";
import {
  creditReading,
  crowned,
  CROWN,
  EMPTY_TREATS,
  markFinished,
  milestoneProgress,
  treatsFor,
  wordsForTreats,
} from "./treats";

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

  it("starts easy and asks a little more for each treat", () => {
    expect(treatsFor(29)).toBe(0);
    expect(treatsFor(30)).toBe(1);
    expect(wordsForTreats(2) - wordsForTreats(1)).toBeGreaterThan(wordsForTreats(1));
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 2_000_000 }), (w) => {
        const n = treatsFor(w);
        expect(wordsForTreats(n)).toBeLessThanOrEqual(w);
        expect(wordsForTreats(n + 1)).toBeGreaterThan(w);
      }),
    );
  });

  it("names the levels and crowns the top one, which takes several novels", () => {
    expect(milestoneProgress(5).reached.map((m) => m.name)).toEqual(["First treat", "Sweet tooth"]);
    expect(crowned(CROWN.treats - 1)).toBe(false);
    expect(crowned(CROWN.treats)).toBe(true);
    expect(wordsForTreats(CROWN.treats)).toBeGreaterThan(500_000);
    const s = markFinished(creditReading(EMPTY_TREATS, book, { chapter: 0, block: 0 }, perBlock), "b");
    expect(s.books.b?.finished).toBe(true);
  });
});
