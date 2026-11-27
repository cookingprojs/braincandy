import { describe, expect, it } from "vitest";
import { cleanScannedText } from "./clean";
import { latestPublicDomainYear } from "./rights";

describe("latestPublicDomainYear", () => {
  it("uses the 96-year US rule", () => {
    expect(latestPublicDomainYear(new Date("2026-11-27T00:00:00Z"))).toBe(1930);
    expect(latestPublicDomainYear(new Date("2027-01-01T00:00:00Z"))).toBe(1931);
  });
});

describe("cleanScannedText", () => {
  it("removes page numbers and running headers and joins hyphenated words", () => {
    const page = (n: number) =>
      `A BOOK OF GHOSTS\n\nPage ${n} began. The night was cold and the wind moaned in the chim-\nney as she sat alone.\n\n${n}\n`;
    const raw = Array.from({ length: 10 }, (_, i) => page(i + 1)).join("\f");
    const cleaned = cleanScannedText(raw);
    expect(cleaned).not.toContain("A BOOK OF GHOSTS");
    expect(cleaned).not.toMatch(/^\s*\d+\s*$/m);
    expect(cleaned).toContain("in the chimney as she sat alone.");
  });

  it("keeps ordinary repeated lines that belong to the story", () => {
    const raw = Array.from({ length: 12 }, (_, i) => `He asked again, question ${i}.\n"No."`).join("\n\n");
    expect(cleanScannedText(raw).match(/"No\."/g)).toHaveLength(12);
  });
});
