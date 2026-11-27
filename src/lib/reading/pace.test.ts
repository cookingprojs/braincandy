import { describe, expect, it } from "vitest";
import { clampPace, PACE, sentenceDurationMs } from "./pace";

describe("reading pace", () => {
  it("keeps the pace within range and on whole steps", () => {
    expect(clampPace(5)).toBe(PACE.min);
    expect(clampPace(9999)).toBe(PACE.max);
    expect(clampPace(231)).toBe(240);
  });

  it("gives longer sentences more time, with a minimum for short ones", () => {
    const sixty = Array.from({ length: 60 }, () => "word").join(" ");
    expect(sentenceDurationMs(sixty, 240)).toBe(15_000);
    expect(sentenceDurationMs("Yes.", 240)).toBe(900);
  });
});
