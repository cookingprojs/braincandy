import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { excerptOf, MAX_BOOKMARKS, sanitizeBookmarks } from "./bookmarks";

describe("sanitizeBookmarks", () => {
  it("keeps valid bookmarks in reading order, one per place", () => {
    const saved = [
      { chapter: 3, block: 2, excerpt: "Later", createdAt: 2 },
      { chapter: 1, block: 9, excerpt: "Earlier", createdAt: 1 },
      { chapter: 3, block: 2, excerpt: "Later again", createdAt: 3 },
      { chapter: -1, block: 0, excerpt: "Bad", createdAt: 1 },
      { chapter: 1, block: 1 },
      "junk",
    ];
    expect(sanitizeBookmarks(saved).map((b) => `${b.chapter}:${b.block} ${b.excerpt}`)).toEqual([
      "1:9 Earlier",
      "3:2 Later again",
    ]);
  });

  it("always returns a valid, bounded list, whatever was saved (property)", () => {
    fc.assert(
      fc.property(fc.anything(), (saved) => {
        const list = sanitizeBookmarks(saved);
        expect(list.length).toBeLessThanOrEqual(MAX_BOOKMARKS);
        for (const b of list) expect(Number.isInteger(b.chapter) && b.chapter >= 0).toBe(true);
      }),
    );
  });
});

describe("excerptOf", () => {
  it("drops emphasis marks and cuts long text at a word", () => {
    expect(excerptOf("It was a _dark_ and stormy night.")).toBe("It was a dark and stormy night.");
    const long = excerptOf("word ".repeat(40));
    expect(long.endsWith("word…")).toBe(true);
    expect(long.length).toBeLessThanOrEqual(91);
  });
});
