import { describe, expect, it } from "vitest";
import type { Block, Chapter } from "@/lib/content/types";
import { bookCharacter } from "./character";

const chapter = (texts: string[]): Chapter[] => [
  { index: 0, title: "One", blocks: texts.map((text, index): Block => ({ index, kind: "paragraph", text })) },
];

const selfHelp =
  "You can change the way you think about your mornings. When you wake up, notice your first thought. Your habits shape your day, and you choose them. Fear of failure is normal, and you can face it. Start small and keep your promise to yourself. ";
const ghost =
  "The ghost rose from the grave and a scream of terror echoed through the house. She trembled with dread, afraid of the phantom that followed her through the dark halls. The horror of it never left her. ";
const romance =
  '"Will you walk with me?" he asked. She smiled and took his arm, and they went down to the river where the light lay soft on the water and the evening was warm. ';

describe("bookCharacter", () => {
  it("knows a book that talks to the reader from one that tells a story", () => {
    expect(bookCharacter(chapter(Array(12).fill(selfHelp)))).toEqual({
      expository: true,
      dark: false,
      kind: "selfhelp",
    });
    expect(bookCharacter(chapter(Array(12).fill(romance))).expository).toBe(false);
  });

  it("knows a dark book from one that only mentions fear", () => {
    expect(bookCharacter(chapter(Array(12).fill(ghost))).dark).toBe(true);
    expect(bookCharacter(chapter(Array(12).fill(romance))).dark).toBe(false);
  });

  it("knows a business book", () => {
    const business =
      "A business grows when its customers trust it. The merchant who keeps his prices fair and his credit good will see profit return; capital invested in a sound enterprise earns income, and the firm that manages its costs well can pay fair wages to every employee. ";
    expect(bookCharacter(chapter(Array(12).fill(business))).kind).toBe("business");
    expect(bookCharacter(chapter(Array(12).fill(romance))).kind).toBe("story");
  });

  it("says nothing about a very short text", () => {
    expect(bookCharacter(chapter(["A short note."]))).toEqual({ expository: false, dark: false, kind: "story" });
  });
});
