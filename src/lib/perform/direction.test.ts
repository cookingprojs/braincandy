import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { SIGNALS } from "@/lib/scene/lexicon";
import { directShot, foleyFor, GIANT_SCALE, SMALL_SCALE } from "./direction";

describe("directShot", () => {
  it("drops a fall from a height from the top of the stage", () => {
    const shot = directShot("He stumbled at the edge of the precipice and fell.", null);
    expect(shot.blocking).toBe("descent");
    expect(shot.cues).toEqual(expect.arrayContaining(["dust", "speed"]));
    expect(shot.reasons.map((r) => r.signal)).toContain("height");
  });

  it("sends flights and airships across the sky", () => {
    expect(directShot("The birds flew over the town.", null).blocking).toBe("sky");
    const plane = directShot("The aeroplane climbed into the clouds.", null);
    expect(plane).toMatchObject({ blocking: "sky", vehicle: "plane" });
    expect(plane.cues).toContain("smoke");
  });

  it("makes journeys cross the stage, alternating direction", () => {
    const a = directShot("They walked on through the night.", null, 0);
    const b = directShot("They walked on through the night.", null, 1);
    expect(a.blocking).toBe("journey");
    expect([a.heading, b.heading]).toEqual([1, -1]);
    expect(directShot("We travelled by sledge across the ice.", null)).toMatchObject({
      vehicle: "sledge",
      blocking: "journey",
    });
  });

  it("shows a giant towering over an ordinary figure", () => {
    const shot = directShot("The giant looked down at the village.", null);
    expect(shot.cast).toEqual([1, GIANT_SCALE]);
    expect(directShot("The children played in the yard.", null).cast).toEqual([SMALL_SCALE]);
  });

  it("adds cartoon marks that match the moment", () => {
    expect(directShot('"Come here," she said. "Now," he replied.', null).cues).toContain("speech");
    expect(directShot("She kissed him with love and tenderness.", null).cues).toContain("hearts");
    expect(directShot("He trembled with terror.", null).cues).toContain("sweat");
    expect(directShot("He raged in fury.", null).cues).toContain("steam");
    expect(directShot("Suddenly the door burst open!", null).cues).toContain("exclaim");
  });

  it("gives each shot the sound of what happens in it", () => {
    expect(foleyFor(directShot("He galloped away on his horse.", null))).toBe("hooves");
    expect(foleyFor(directShot("The train rushed through the valley.", null))).toBe("train");
    expect(foleyFor(directShot("He trembled with terror.", null))).toBe("heartbeat");
    expect(foleyFor(directShot("They walked on.", null))).toBe("steps");
    expect(foleyFor(directShot("She sat quietly.", null))).toBeNull();
  });

  it("explains every choice and keeps the cast within the vehicle (property)", () => {
    const vocabulary = SIGNALS.flatMap((s) => s.terms).concat(["the", "and", "she", "!", "?"]);
    const text = fc.array(fc.constantFrom(...vocabulary), { minLength: 1, maxLength: 25 }).map((w) => w.join(" "));
    fc.assert(
      fc.property(text, fc.nat(), (t, seed) => {
        const shot = directShot(t, null, seed);
        expect(shot.cast.length).toBe(shot.performance.figures);
        expect(shot.cast.length).toBeGreaterThanOrEqual(1);
        if (shot.vehicle) {
          expect(shot.cast.length).toBeLessThanOrEqual(3);
          const vehicleReason = shot.reasons.some((r) => r.signal === shot.vehicle || r.signal === "sail");
          expect(vehicleReason).toBe(true);
        }
        if (shot.blocking === "descent") expect(shot.reasons.some((r) => r.signal === "height")).toBe(true);
        expect(shot.reasons.every((r) => r.terms.length > 0)).toBe(true);
      }),
    );
  });
});
