import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { curtainFrameWidth, MIN_TEXT_WIDTH, overlaps, planStage, type Box } from "./plan";

const inside = (box: Box, width: number, height: number) =>
  box.x >= 0 && box.y >= 0 && box.x + box.width <= width + 0.5 && box.y + box.height <= height + 0.5;

describe("planStage", () => {
  it("never overlaps text and figures, and keeps everything on screen (property)", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 320, max: 2560 }),
        fc.integer({ min: 480, max: 1600 }),
        fc.boolean(),
        fc.constantFrom<"left" | "right">("left", "right"),
        fc.integer({ min: 1, max: 80 }),
        fc.boolean(),
        (width, height, hasFigures, side, words, tall) => {
          const reserveSide = curtainFrameWidth(width);
          const plan = planStage({
            width,
            height,
            reserveTop: 64,
            reserveBottom: 72,
            reserveSide,
            hasFigures,
            side,
            words,
            tall,
          });
          expect(inside(plan.text, width, height)).toBe(true);
          expect(plan.text.x).toBeGreaterThanOrEqual(reserveSide);
          expect(plan.text.x + plan.text.width).toBeLessThanOrEqual(width - reserveSide);
          expect(plan.text.width).toBeGreaterThanOrEqual(MIN_TEXT_WIDTH);
          expect(plan.text.y).toBeGreaterThanOrEqual(64);
          if (plan.figures) {
            expect(inside(plan.figures, width, height)).toBe(true);
            expect(overlaps(plan.text, plan.figures)).toBe(false);
            expect(plan.figures.y + plan.figures.height).toBeLessThanOrEqual(height - 72);
          }
          if (!hasFigures) expect(plan.figures).toBeNull();
        },
      ),
    );
  });

  it("puts the cast below the text on phones and beside it on wide screens", () => {
    const phone = planStage({
      width: 390,
      height: 844,
      reserveTop: 64,
      reserveBottom: 72,
      hasFigures: true,
      side: "left",
      words: 40,
    });
    expect(phone.figures!.y).toBeGreaterThan(phone.text.y + phone.text.height);
    const desktop = planStage({
      width: 1440,
      height: 900,
      reserveTop: 64,
      reserveBottom: 72,
      hasFigures: true,
      side: "right",
      words: 40,
    });
    expect(desktop.figures!.x).toBeGreaterThan(desktop.text.x + desktop.text.width);
  });
});
