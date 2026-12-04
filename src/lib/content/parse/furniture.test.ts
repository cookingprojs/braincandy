import { describe, expect, it } from "vitest";
import { encodingErrorsPerThousand, isPageFurniture, speakable } from "./furniture";

describe("isPageFurniture", () => {
  it("drops scan headers, signature marks, page numbers, and specks", () => {
    for (const t of [
      "2 THE TWELVE DANCING PBINCESSES",
      "THE RED FAIRY BOOK 17",
      "R. B",
      "B 2",
      "••' ,",
      "v •. •",
      "124",
    ])
      expect(isPageFurniture(t), t).toBe(true);
  });
  it("keeps the book's own words", () => {
    for (const t of [
      "THE END",
      "CONTENTS",
      "CHAPTER IV.",
      "IV",
      "“No!” said I.",
      "Letter 1",
      "I.",
      "So it was.",
      "1897.",
    ])
      expect(isPageFurniture(t), t).toBe(false);
  });
});

describe("speakable", () => {
  it("skips symbols and broken characters, reads words", () => {
    expect(speakable("/&@/ %$#")).toBe(false);
    expect(speakable("Ã©tait lÃ ")).toBe(false);
    expect(speakable("It was a dark night.")).toBe(true);
    expect(speakable("C'était la nuit.")).toBe(true);
  });
  it("counts broken encoding", () => {
    expect(encodingErrorsPerThousand(["fine", "wordsâ€™", "here", "Ã©tait"])).toBe(500);
    expect(encodingErrorsPerThousand(["été", "naïve"])).toBe(0);
  });
});
