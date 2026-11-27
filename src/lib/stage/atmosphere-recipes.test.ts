import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { ATMOSPHERES } from "@/lib/scene/mapping";
import { EMERGE_SECONDS, RECIPES, stepLevel } from "./atmosphere-recipes";

describe("atmosphere recipes", () => {
  it("gives every atmosphere at least one moving element", () => {
    for (const id of [...ATMOSPHERES, "none" as const]) expect(Object.keys(RECIPES[id]).length).toBeGreaterThan(0);
  });

  it("emerges over the emergence time, never overshooting (property)", () => {
    fc.assert(
      fc.property(
        fc.double({ min: 0.1, max: 2, noNaN: true }),
        fc.double({ min: 0.001, max: 0.1, noNaN: true }),
        (target, dt) => {
          let level = 0;
          let t = 0;
          while (level < target && t < 100) {
            const next = stepLevel(level, target, dt);
            expect(next).toBeGreaterThanOrEqual(level);
            expect(next).toBeLessThanOrEqual(target);
            level = next;
            t += dt;
          }
          // Gradual: never sooner than most of the emergence time.
          expect(t).toBeGreaterThanOrEqual((EMERGE_SECONDS * 0.99 * target) / Math.max(1, target) - dt);
        },
      ),
    );
  });

  it("fades an old scene out", () => {
    expect(stepLevel(1, 0, 1)).toBeLessThan(1);
    expect(stepLevel(0.1, 0, 10)).toBe(0);
  });
});
