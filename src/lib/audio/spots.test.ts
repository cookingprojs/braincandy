import { describe, expect, it } from "vitest";
import { pickSpot, rainStrength } from "./spots";

describe("pickSpot", () => {
  it("plays the first sound a paragraph names, with its word", () => {
    expect(pickSpot("A dog barked in the yard, and then someone knocked at the door.")).toEqual({
      spot: "dog",
      word: "dog barked",
    });
    expect(pickSpot("At midnight the church bells rang across the town.")?.spot).toBe("bell");
    expect(pickSpot("The old door creaked open.")?.spot).toBe("creak");
  });

  it("matches whole words only", () => {
    expect(pickSpot("The hooter of the factory and the bellows of the forge.")).toBeNull();
  });
});

describe("rainStrength", () => {
  it("builds from a drizzle to a downpour", () => {
    const drizzle = rainStrength(["A fine drizzle fell."]);
    const rain = rainStrength(["It rained all day."]);
    const downpour = rainStrength(["Then the downpour came, lashing the windows."]);
    expect(drizzle).toBeLessThan(rain);
    expect(rain).toBeLessThan(downpour);
  });

  it("is ordinary rain when nothing is said", () => {
    expect(rainStrength(["They talked by the fire."])).toBe(1);
  });
});
