import { describe, expect, it } from "vitest";
import { stripGutenbergBoilerplate } from "./clean";

describe("stripGutenbergBoilerplate", () => {
  it("keeps only the text between the start and end markers", () => {
    const raw =
      "Header\n*** START OF THE PROJECT GUTENBERG EBOOK X ***\nStory text.\n*** END OF THE PROJECT GUTENBERG EBOOK X ***\nLicense";
    expect(stripGutenbergBoilerplate(raw)).toBe("Story text.");
  });
});
