import { describe, expect, it } from "vitest";
import type { Block, Chapter } from "@/lib/content/types";
import { beatSeconds, mainCharacter, pickTrailerBeats, type BeatRole } from "./beats";
import { buildTrailer } from "./build";
import { popularLabel } from "./buzz";
import { trailerStyleFor } from "./style";

const paragraphs = (texts: string[]): Block[] => texts.map((text, index) => ({ index, kind: "paragraph", text }));

const opening = paragraphs([
  "Mr. Utterson the lawyer was a man of a rugged countenance that was never lighted by a smile.",
  "It was a dreary night of November, and the rain pattered dismally against the panes of the old house.",
  "Breakfast was served at eight.",
  "There is no other door, and nobody goes in or out of that one but the strange gentleman.",
  "Mr. Utterson said nothing, but he could not forget the secret he must keep from his friend.",
  "The moon rose over the churchyard, and a cold mist crept between the graves.",
  "I never saw a man I so disliked.",
  "And then he left.",
  "Who was the man who never left the house after dark?",
  "Mr. Utterson sighed. Mr. Utterson walked home.",
]);

const ORDER: BeatRole[] = ["hook", "world", "who", "complication", "tension", "question"];

describe("pickTrailerBeats", () => {
  const beats = pickTrailerBeats(opening);

  it("follows the trailer guide's order and ends on a question", () => {
    const positions = beats.map((b) => ORDER.indexOf(b.role));
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
    expect(beats[0]?.role).toBe("hook");
    expect(beats.at(-1)).toMatchObject({
      role: "question",
      text: "Who was the man who never left the house after dark?",
    });
  });

  it("quotes the book exactly and uses each sentence once", () => {
    for (const beat of beats) expect(opening.some((b) => b.text.includes(beat.text))).toBe(true);
    expect(new Set(beats.map((b) => b.text)).size).toBe(beats.length);
  });

  it("opens on an intriguing sentence that stands on its own, never a question", () => {
    expect(beats[0]?.text).not.toMatch(/\?$/);
    expect(beats[0]?.text).not.toMatch(/^(And|But|He|She)\b/);
  });

  it("uses the person the opening follows for the who beat", () => {
    expect(beats.find((b) => b.role === "who")?.text).toMatch(/Utterson/);
  });

  it("never uses dull or broken sentences, and leaves beats out rather than inventing text", () => {
    expect(beats.map((b) => b.text)).not.toContain("Breakfast was served at eight.");
    expect(beats.map((b) => b.text)).not.toContain("And then he left.");
    expect(
      pickTrailerBeats(paragraphs(["Breakfast was served at eight o'clock in the small dining room upstairs."])),
    ).toEqual([]);
    expect(
      pickTrailerBeats(
        paragraphs(["The excite-ment of the strange passengers grew, and no one would explain the danger ."]),
      ),
    ).toEqual([]);
  });

  it("reads only the opening of the story", () => {
    const filler = "The day passed quietly and the family went about their usual work in the town. ".repeat(60);
    const late = "The monster was dead, and the secret of his terrible death was buried forever.";
    const beatsWithLate = pickTrailerBeats(paragraphs([...Array(6).fill(filler), late]));
    expect(beatsWithLate.map((b) => b.text)).not.toContain(late);
  });
});

describe("mainCharacter", () => {
  it("finds a named lead, or the narrator of a journal", () => {
    expect(mainCharacter(opening.map((b) => b.text))).toEqual({ name: "Utterson" });
    const journal = Array(12).fill("I walked out, and my heart was heavy, and I did not know why I had come.");
    expect(mainCharacter(journal)).toEqual({ narrator: true });
  });
});

describe("beatSeconds", () => {
  it("gives time to read, and cuts short tension lines faster", () => {
    expect(beatSeconds({ role: "hook", text: "x".repeat(150) })).toBeLessThanOrEqual(6.2);
    expect(beatSeconds({ role: "hook", text: "x".repeat(150) })).toBeGreaterThan(6);
    expect(beatSeconds({ role: "tension", text: "x".repeat(30) })).toBeLessThan(3);
  });
});

describe("popularLabel", () => {
  it("marks books many people read, with the library's own figure", () => {
    expect(popularLabel("gutenberg", 213_735)).toBe("214K downloads on Project Gutenberg in the last 30 days");
    expect(popularLabel("archive", 96_605)).toBe("97K downloads on the Internet Archive");
    expect(popularLabel("gutenberg", 4_000)).toBeNull();
    expect(popularLabel("own", 1_000_000)).toBeNull();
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
    const trailer = buildTrailer({ id: "b1", title: "The House", subjects: ["Ghost stories"] }, chapters);
    expect(trailer.style).toBe("dread");
    expect(trailer.beats.length).toBeGreaterThanOrEqual(4);
    // Every line has its own scene, so the trailer cuts between places and actions.
    expect(trailer.scenes).toHaveLength(trailer.beats.length);
    expect(new Set(trailer.scenes.map((s) => s.performance?.action)).size).toBeGreaterThan(1);
    expect(["rain", "night", "graveyard", "fog"]).toContain(trailer.atmosphere);
  });
});
