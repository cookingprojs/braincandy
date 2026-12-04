import { describe, expect, it } from "vitest";
import fc from "fast-check";
import type { AtmosphereId } from "@/lib/scene/mapping";
import { stageCreatures } from "./creatures";

const SETTINGS: AtmosphereId[] = [
  "none",
  "rain",
  "storm",
  "snow",
  "fog",
  "forest",
  "ocean",
  "mountains",
  "night",
  "hearth",
  "graveyard",
  "church",
  "street",
  "castle",
  "market",
];

describe("stageCreatures", () => {
  it("raises ghosts in a dark book's graveyard and bats in its night", () => {
    expect(stageCreatures("graveyard", { dark: true, kiroween: true, kids: false }).creatures).toEqual([
      "ghost",
      "ghost",
      "crow",
    ]);
    expect(stageCreatures("night", { dark: true, kiroween: false, kids: false }).creatures).toContain("bat");
  });

  it("brings a ghost in when a dark passage is full of dread", () => {
    expect(stageCreatures("forest", { dark: true, kiroween: true, kids: false, dread: true }).creatures).toContain(
      "ghost",
    );
  });

  it("gives other books one touch in the Kiroween look, none otherwise, and none to kids' books", () => {
    expect(stageCreatures("castle", { dark: false, kiroween: true, kids: false }).creatures).toHaveLength(1);
    expect(stageCreatures("castle", { dark: false, kiroween: false, kids: false }).creatures).toEqual([]);
    expect(stageCreatures("graveyard", { dark: true, kiroween: true, kids: true }).creatures).toEqual([]);
  });

  it("always gives a reason (property)", () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...SETTINGS),
        fc.boolean(),
        fc.boolean(),
        fc.boolean(),
        fc.boolean(),
        (atmosphere, dark, kiroween, kids, dread) => {
          const cast = stageCreatures(atmosphere, { dark, kiroween, kids, dread });
          expect(cast.reason.length).toBeGreaterThan(0);
        },
      ),
    );
  });
});
