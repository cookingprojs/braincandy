import { describe, expect, it } from "vitest";
import { pickItems } from "./items";

describe("pickItems", () => {
  it("finds the things a passage names, most mentioned first", () => {
    expect(pickItems("She cut the bread, poured the tea, and cut more bread.").map((h) => h.item)).toEqual([
      "bread",
      "cup",
    ]);
  });

  it("keeps the words that chose each thing, and shows at most two", () => {
    const hits = pickItems("An apple, a key, a candle, and a sword lay on the table.");
    expect(hits).toHaveLength(2);
    expect(hits[0]).toEqual({ item: "apple", terms: ["apple"] });
  });

  it("does not read a sweet smile as candy", () => {
    expect(pickItems("She gave him a sweet smile.")).toEqual([]);
  });
});
