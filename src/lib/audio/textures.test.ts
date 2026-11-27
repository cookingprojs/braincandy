import { describe, expect, it } from "vitest";
import { TEXTURES } from "./textures";

describe("sound textures", () => {
  it("defines every texture the scene engine can choose, with quiet, gentle levels", () => {
    const ids = ["none", "rain", "storm", "wind", "forest", "ocean", "night", "hearth", "room"] as const;
    for (const id of ids) {
      const recipe = TEXTURES[id];
      expect(recipe).toBeDefined();
      // Nothing louder than about half volume, so no texture can startle.
      for (const bed of recipe.beds)
        expect(bed.gain + (bed.lfo?.target === "gain" ? bed.lfo.depth : 0)).toBeLessThanOrEqual(0.8);
      for (const event of recipe.events) {
        expect(event.gain).toBeLessThanOrEqual(0.6);
        expect(event.every[0]).toBeGreaterThan(0);
        expect(event.every[1]).toBeGreaterThanOrEqual(event.every[0]);
      }
    }
    expect(TEXTURES.none.beds).toHaveLength(0);
  });
});
