import { describe, expect, it } from "vitest";
import { pickPet } from "./pets";
import { stagePassage } from "./staging";

describe("pickPet", () => {
  it("finds the animal a passage has, most mentioned first", () => {
    expect(pickPet("The old dog lay by the fire; a cat watched the dog from the stair.")).toEqual({
      pet: "dog",
      terms: ["dog"],
    });
  });

  it("matches whole words only", () => {
    expect(pickPet("Every category of scattered birdseed was catalogued.")).toBeNull();
  });

  it("gives the stage its pet with the words that chose it", () => {
    const staged = stagePassage("A rabbit sat in the meadow, and the boy watched the rabbit.", null, 1);
    expect(staged.performance?.pet).toBe("rabbit");
    expect(staged.reasons).toContainEqual({ signal: "pet:rabbit", terms: ["rabbit"], fromBlock: 0 });
  });

  it("gives someone setting off from home a bundle on a stick", () => {
    const staged = stagePassage("At dawn he set off down the road and walked away from the village.", null, 1);
    expect(staged.performance?.action).toBe("walk");
    expect(staged.performance?.bundle).toBe(true);
  });
});
