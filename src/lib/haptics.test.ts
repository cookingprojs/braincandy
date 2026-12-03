import { describe, expect, it } from "vitest";
import { hapticFor } from "./haptics";

describe("hapticFor", () => {
  it("finds the strongest pattern a passage calls for, with its word", () => {
    expect(hapticFor("There came a knocking at the door, and then the thunder rolled.")).toEqual({
      haptic: "thunder",
      word: "thunder",
    });
    expect(hapticFor("Someone knocked twice.")).toEqual({ haptic: "knock", word: "knocked" });
    expect(hapticFor("Her heart pounded as the gate slammed.")?.haptic).toBe("heartbeat");
  });

  it("matches whole words only", () => {
    expect(hapticFor("The banquet was a slammer of a feast, said Thunderbird's knockoff ad.")).toBeNull();
  });
});
