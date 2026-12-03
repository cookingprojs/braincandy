import { describe, expect, it } from "vitest";
import type { Block, Chapter } from "@/lib/content/types";
import { buildTrailer } from "./build";
import { pickTrailerLines } from "./lines";
import { trailerStyleFor } from "./style";

const paragraphs = (texts: string[]): Block[] => texts.map((text, index) => ({ index, kind: "paragraph", text }));

const opening = paragraphs([
  "It was a dreary night of November, and the rain pattered dismally against the panes of the old house.",
  "He said hello to the porter and went in.",
  "The moon rose over the churchyard, and a cold mist crept between the graves.",
  "Breakfast was served at eight.",
  "A cry of terror rang out in the darkness, and then the house was still.",
]);

describe("pickTrailerLines", () => {
  it("picks atmospheric lines from the opening, in reading order, quoted exactly", () => {
    const lines = pickTrailerLines(opening);
    expect(lines.map((l) => l.text)).toEqual([
      "It was a dreary night of November, and the rain pattered dismally against the panes of the old house.",
      "The moon rose over the churchyard, and a cold mist crept between the graves.",
      "A cry of terror rang out in the darkness, and then the house was still.",
    ]);
    for (const line of lines) expect(opening.some((b) => b.text.includes(line.text))).toBe(true);
  });

  it("returns nothing when the opening has no atmospheric sentences", () => {
    expect(
      pickTrailerLines(paragraphs(["Breakfast was served at eight o'clock in the small dining room upstairs."])),
    ).toEqual([]);
  });
});

describe("trailerStyleFor", () => {
  it.each([
    [["Horror tales"], "dread"],
    [["Detective and mystery stories"], "mystery"],
    [["Sea stories", "Adventure stories"], "adventure"],
    [["Love stories"], "romance"],
    [["Fairy tales"], "wonder"],
    [["Domestic fiction"], "classic"],
  ])("gives %j the %s style", (subjects, expected) => {
    expect(trailerStyleFor(subjects, "A Book").id).toBe(expected);
  });
});

describe("buildTrailer", () => {
  it("builds a trailer from the first story chapter, skipping a contents page", () => {
    const chapters: Chapter[] = [
      { index: 0, title: "Opening", blocks: paragraphs(["CONTENTS", "Chapter 1"]) },
      { index: 1, title: "Chapter 1", blocks: opening },
    ];
    const trailer = buildTrailer(
      { id: "b1", title: "The House", subjects: ["Ghost stories"], description: "" },
      chapters,
    );
    expect(trailer.style).toBe("dread");
    expect(trailer.hook.at(-1)).toMatch(/^A ghost story /);
    expect(trailer.lines).toHaveLength(3);
    expect(["rain", "night", "graveyard", "fog"]).toContain(trailer.atmosphere);
  });
});
