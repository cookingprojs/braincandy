import { describe, expect, it } from "vitest";
import { parseTaste, rankByTaste } from "./taste";

const book = (title: string, subjects: string[], description = "") => ({ title, subjects, description });

describe("taste", () => {
  it("turns everyday words into subject words", () => {
    expect(parseTaste("I'd like something funny and spooky").terms).toEqual(
      expect.arrayContaining(["funny", "humor", "spooky", "ghost"]),
    );
  });

  it("puts the books that fit first and keeps the rest in order", () => {
    const books = [
      book("Pride and Prejudice", ["Love stories"]),
      book("The Hound of the Baskervilles", ["Detective and mystery stories"]),
      book("Moby Dick", ["Sea stories"]),
      book("A Study in Scarlet", ["Detective and mystery stories", "Murder"]),
    ];
    expect(rankByTaste(books, "detectives please").map((b) => b.title)).toEqual([
      "The Hound of the Baskervilles",
      "A Study in Scarlet",
      "Pride and Prejudice",
      "Moby Dick",
    ]);
  });

  it("leaves the order alone with nothing to go on", () => {
    const books = [book("A", []), book("B", [])];
    expect(rankByTaste(books, "the and of")).toBe(books);
  });
});
