import { describe, expect, it } from "vitest";
import { coverTitle } from "./BookCover";

describe("coverTitle", () => {
  it.each([
    ["Frankenstein; or, The modern Prometheus", "Frankenstein"],
    ['The Boats of the "Glen Carrig" Being an account of their Adventures', 'The Boats of the "Glen Carrig"'],
    ["The Happy Prince, and Other Tales", "The Happy Prince"],
    ["Dracula", "Dracula"],
  ])("prints %j as %j", (input, expected) => {
    expect(coverTitle(input)).toBe(expected);
  });

  it("shortens very long titles at a word break", () => {
    const long = "A very long title that keeps going on and on about many different things without stopping";
    expect(coverTitle(long).length).toBeLessThanOrEqual(61);
    expect(coverTitle(long).endsWith("…")).toBe(true);
  });
});
