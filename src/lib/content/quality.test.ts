import { describe, expect, it } from "vitest";
import { checkQuality } from "./quality";
import { spoilerSafeDescription } from "./description";
import type { Chapter } from "./types";

const prose =
  "It was a dark and stormy night, and the wind was howling in the trees as she walked to the old house that stood on the hill.";
const chapter = (text: string, repeats: number): Chapter[] => [
  {
    index: 0,
    title: "Opening",
    blocks: Array.from({ length: repeats }, (_, i) => ({ index: i, kind: "paragraph" as const, text })),
  },
];

describe("checkQuality", () => {
  it("accepts long, clean English prose", () => {
    expect(checkQuality(chapter(prose, 100), "The Old House", { requireTitleMatch: true }).ok).toBe(true);
  });

  it("rejects short text", () => {
    const report = checkQuality(chapter(prose, 5), "The Old House", { requireTitleMatch: false });
    expect(report.reasons[0]).toMatch(/too short/);
  });

  it("rejects garbled scans", () => {
    const garbled = "Th3 n1ght w@s d#rk ;;; 1l1l ~~ ^^ %% t}e w|nd 7he h0use @@ #3 $% &* (( )) !! 99x";
    expect(checkQuality(chapter(garbled, 200), "Ghosts", { requireTitleMatch: false }).reasons.join()).toMatch(
      /garbled/,
    );
  });

  it("rejects text that never mentions the title when a match is required", () => {
    expect(checkQuality(chapter(prose, 100), "Moby Dick", { requireTitleMatch: true }).reasons.join()).toMatch(/title/);
  });
});

describe("spoilerSafeDescription", () => {
  it("keeps the premise and stops before sentences about the ending", () => {
    const summary =
      "A scientist builds a creature from dead tissue. He flees in horror. In the end the creature dies on the ice.";
    expect(spoilerSafeDescription(summary)).toBe("A scientist builds a creature from dead tissue. He flees in horror.");
  });
});

describe("title matching", () => {
  it("matches whole words only", () => {
    const text = "The season was early and the annoyed sailor went home along the quiet lane by the old house.";
    expect(checkQuality(chapter(text, 100), "The Sea", { requireTitleMatch: true }).reasons.join()).toMatch(/title/);
  });

  it("falls back to the author's surname when the title has no distinctive words", () => {
    const text = `${prose} A story by Stevenson.`;
    expect(
      checkQuality(chapter(text, 100), "It", { requireTitleMatch: true, author: "Robert Louis Stevenson" }).ok,
    ).toBe(true);
  });
});

describe("spoilerSafeDescription limits", () => {
  it("stops at sentences about death or betrayal and caps the length", () => {
    expect(spoilerSafeDescription("A girl moves to a lonely house. Her uncle died years ago.")).toBe(
      "A girl moves to a lonely house.",
    );
    expect(spoilerSafeDescription(`${"word ".repeat(80)}end.`).length).toBeLessThanOrEqual(221);
  });
});

describe("catalog notes", () => {
  it.each([
    "307 pages, 16 unnumbered leaves of plates : 20 cm Illustrated",
    "Vol. 1.",
    "Digitized by Google from the library of the University.",
  ])("drops %j", (note) => {
    expect(spoilerSafeDescription(note)).toBe("");
  });
});

describe("description sentences", () => {
  it("does not break after initials or common abbreviations", () => {
    expect(
      spoilerSafeDescription(
        '"Ghost Stories of an Antiquary" by M. R. James is a collection of ghost stories. More text here.',
      ),
    ).toBe('"Ghost Stories of an Antiquary" by M. R. James is a collection of ghost stories. More text here.');
    expect(spoilerSafeDescription("The Strange Case of Dr. Jekyll and Mr. Hyde is a novella set in London.")).toBe(
      "The Strange Case of Dr. Jekyll and Mr. Hyde is a novella set in London.",
    );
  });
});
