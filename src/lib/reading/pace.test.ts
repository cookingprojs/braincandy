import { describe, expect, it } from "vitest";
import { clampPace, PACE, sentenceDurationMs, stepPace } from "./pace";

describe("reading pace", () => {
  it("covers very slow to very fast reading, snapping to the nearest step", () => {
    expect(clampPace(5)).toBe(PACE.min);
    expect(PACE.min).toBeLessThanOrEqual(20);
    expect(clampPace(99999)).toBe(PACE.max);
    expect(PACE.max).toBeGreaterThanOrEqual(1500);
    expect(clampPace(231)).toBe(220);
    expect(clampPace(Number.NaN)).toBe(PACE.default);
  });

  it("steps finely when slow and coarsely when fast", () => {
    expect(stepPace(20, 1)).toBe(30);
    expect(stepPace(20, -1)).toBe(20);
    expect(stepPace(1000, 1)).toBe(1200);
  });

  it("gives longer sentences more time, with a short minimum for fast readers", () => {
    const sixty = Array.from({ length: 60 }, () => "word").join(" ");
    expect(sentenceDurationMs(sixty, 250)).toBe(14_400);
    expect(sentenceDurationMs("Yes.", 1500)).toBe(300);
    expect(sentenceDurationMs("Yes.", 20)).toBe(3_000);
  });
});
