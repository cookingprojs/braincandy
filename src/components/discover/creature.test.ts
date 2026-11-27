import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { CREATURES, creatureFor } from "./HalloweenCreature";

describe("creatureFor", () => {
  it("never gives neighbouring cards the same creature (property)", () => {
    fc.assert(
      fc.property(fc.nat(10_000), (index) => {
        expect(creatureFor(index + 1)).not.toBe(creatureFor(index));
      }),
    );
  });

  it("shows every creature once before any repeats", () => {
    const first = Array.from({ length: CREATURES.length }, (_, i) => creatureFor(i));
    expect(new Set(first).size).toBe(CREATURES.length);
  });
});
