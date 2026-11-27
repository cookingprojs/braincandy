import { describe, expect, it } from "vitest";
import { dedupeWorks, workKey } from "./dedupe";

describe("dedupeWorks", () => {
  it("collapses the same work from two sources and the volumes of one set", () => {
    const books = [
      { title: "Dracula", author: "Bram Stoker" },
      { title: "Dracula", author: "Bram Stoker" },
      { title: "The Works of Edgar Allan Poe — Volume 2", author: "Edgar Allan Poe" },
      { title: "The Works of Edgar Allan Poe — Volume 1", author: "Edgar Allan Poe" },
      { title: "Library of the world's best mystery and detective stories", author: "Julian Hawthorne" },
      { title: "Library of the world's best mystery and detective stories", author: "Julian Hawthorne" },
      { title: "Frankenstein; or, The modern Prometheus", author: "Mary Wollstonecraft Shelley" },
      { title: "John Silence, Physician Extraordinary", author: "Algernon Blackwood" },
      { title: "Three John Silence Stories", author: "Algernon Blackwood" },
    ];
    expect(dedupeWorks(books).map((b) => b.title)).toEqual([
      "Dracula",
      "The Works of Edgar Allan Poe — Volume 2",
      "Library of the world's best mystery and detective stories",
      "Frankenstein; or, The modern Prometheus",
      "John Silence, Physician Extraordinary",
      "Three John Silence Stories",
    ]);
  });

  it("keeps different works by the same author apart", () => {
    expect(workKey({ title: "Dracula", author: "Bram Stoker" })).not.toBe(
      workKey({ title: "The Jewel of Seven Stars", author: "Bram Stoker" }),
    );
  });
});
