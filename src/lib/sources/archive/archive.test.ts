import { describe, expect, it } from "vitest";
import { splitBlocks } from "@/lib/content/parse/blocks";
import { cleanScannedText } from "./clean";
import { latestPublicDomainYear } from "./rights";

describe("latestPublicDomainYear", () => {
  it("uses the 96-year US rule", () => {
    expect(latestPublicDomainYear(new Date("2026-11-27T00:00:00Z"))).toBe(1930);
    expect(latestPublicDomainYear(new Date("2027-01-01T00:00:00Z"))).toBe(1931);
  });
});

describe("cleanScannedText", () => {
  const page = (n: number, body: string) => `A BOOK OF GHOSTS\n\n${body}\n\n${n}`;

  it("removes page numbers and repeated page headers at page edges", () => {
    const raw = Array.from({ length: 8 }, (_, i) => page(i + 1, `Page ${i} began and the night was cold.`)).join("\f");
    const cleaned = cleanScannedText(raw);
    expect(cleaned).not.toContain("A BOOK OF GHOSTS");
    expect(cleaned).not.toMatch(/^\s*\d+\s*$/m);
    expect(cleaned.match(/the night was cold/g)).toHaveLength(8);
  });

  it("keeps short lines inside a page, including words that look like numerals", () => {
    const body = "He turned to her.\nI\nsaid nothing. The mix\nof voices grew.\nNo.\nXII";
    const raw = Array.from({ length: 6 }, (_, i) => page(i + 1, body)).join("\f");
    const words = cleanScannedText(raw).split(/\s+/);
    expect(words.filter((w) => w === "I")).toHaveLength(6);
    expect(words.filter((w) => w === "mix")).toHaveLength(6);
    expect(words.filter((w) => w === "No.")).toHaveLength(6);
    expect(words.filter((w) => w === "XII")).toHaveLength(6);
  });

  it("keeps the hyphen of a word wrapped across lines, as printed", () => {
    const text = splitBlocks(cleanScannedText("the wind moaned in the chim-\nney and a well-\nknown voice"))[0]?.text;
    expect(text).toBe("the wind moaned in the chim-ney and a well-known voice");
  });

  it("never merges two paragraphs across a blank line", () => {
    expect(splitBlocks(cleanScannedText("It ended with a dash-\n\nnext paragraph"))).toHaveLength(2);
  });
});
