import { describe, expect, it } from "vitest";
import { trailerHook } from "./hook";

const opening = { atmosphere: "snow" as const, moods: ["dread", "wonder"], actions: ["sail"] };

describe("trailerHook", () => {
  it("uses a real summary sentence when the catalog has one", () => {
    const hook = trailerHook(
      {
        description:
          "A beautiful princess survives the rage of her wicked stepmother with the help of seven kindly little men. A beautiful princess survives the rage of her wicked stepmother with the help of seven kindly little men.",
        subjects: ["Fairy tales"],
        title: "Snow White",
      },
      opening,
    );
    expect(hook).toEqual([
      "A beautiful princess survives the rage of her wicked stepmother with the help of seven kindly little men.",
    ]);
  });

  it("skips sentences about the book itself and uses the first sentence about the story", () => {
    const hook = trailerHook(
      {
        description:
          '"Frankenstein; Or, The Modern Prometheus" by Mary Wollstonecraft Shelley is a Gothic novel published in 1818. The story follows a young scientist who creates a living being.',
        subjects: ["Horror tales"],
        title: "Frankenstein; Or, The Modern Prometheus",
      },
      opening,
    );
    expect(hook).toEqual(["The story follows a young scientist who creates a living being."]);
  });

  it("writes a hook from the genre and the opening when the catalog text is a contents list or a note", () => {
    for (const description of [
      "The happy prince.--The nightingale and the rose.--The selfish giant.",
      "Swahili and English on opposite pages. Rights: the library holds full rights.",
      "",
      '"The Strange Case of Dr. Jekyll and Mr.',
    ]) {
      const hook = trailerHook(
        { description, subjects: ["Horror tales", "Gothic fiction"], title: "Frankenstein" },
        opening,
      );
      expect(hook).toEqual(["It begins in the frozen north.", "A dark tale of terror and wonder."]);
    }
  });

  it("leads a dark genre with its dark moods", () => {
    const hook = trailerHook(
      { description: "", subjects: ["Horror tales"], title: "Frankenstein" },
      { atmosphere: "snow", moods: ["joy", "love", "wonder"], actions: [] },
    );
    expect(hook.at(-1)).toBe("A dark tale of wonder and delight.");
  });

  it("never names anything past the opening, and always gives at least one line", () => {
    const hook = trailerHook(
      { description: "", subjects: [], title: "Untitled" },
      { atmosphere: "none", moods: [], actions: [] },
    );
    expect(hook).toEqual(["A story worth staying up for."]);
  });
});
