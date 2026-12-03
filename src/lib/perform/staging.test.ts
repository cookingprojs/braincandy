import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { SIGNALS } from "@/lib/scene/lexicon";
import { buildTimeline } from "@/lib/scene/timeline";
import { stagePassage } from "./staging";

const frameFor = (text: string) => buildTimeline([{ index: 0, kind: "paragraph", text }]).at(-1) ?? null;

describe("stagePassage", () => {
  it("acts out what the passage says", () => {
    expect(stagePassage("I sat down and wrote this letter to my sister by candlelight.", null).performance.action).toBe(
      "write",
    );
    expect(stagePassage("She knelt by the bed and prayed.", null).performance.action).toBe("kneel");
    expect(stagePassage("They embraced at the door.", null).performance).toMatchObject({
      action: "embrace",
      figures: 2,
    });
  });

  it("acts out more of what people do", () => {
    const act = (text: string) => stagePassage(text, null).performance.action;
    expect(act("She sat alone and sobbed into her hands.")).toBe("cry");
    expect(act("Someone knocked three times at the door.")).toBe("knock");
    expect(act("He hid behind the hedge and crouched low.")).toBe("hide");
    expect(act("The boy jumped and leapt about the room.")).toBe("jump");
    expect(act("He pointed at the tower.")).toBe("point");
    expect(act("She stood in the snow and shivered.")).toBe("shiver");
  });

  it("finds new places", () => {
    expect(
      stagePassage("They entered the church and walked down the aisle past the pews to the altar.", null).atmosphere,
    ).toBe("church");
    expect(stagePassage("The market was crowded; merchants called from every stall.", null).atmosphere).toBe("market");
    expect(stagePassage("The king sat upon his throne in the castle as the banquet began.", null).atmosphere).toBe(
      "castle",
    );
    expect(stagePassage("She hurried along the narrow street and down the lane.", null).atmosphere).toBe("street");
  });

  it("shows two speakers for quoted dialogue", () => {
    const staging = stagePassage('"Where are you going?" she asked. "Home," he said.', null);
    expect(staging.performance).toMatchObject({ action: "talk", figures: 2 });
  });

  it("shows the mood on faces and in posture", () => {
    expect(stagePassage("I wept in my misery and despair.", null).performance).toMatchObject({ emotion: "sorrow" });
    expect(stagePassage("He trembled with terror and fear.", null).performance.emotion).toBe("fear");
    expect(stagePassage("She laughed with joy and delight.", null).performance.emotion).toBe("joy");
  });

  it("lets a passage that names its place change the setting", () => {
    const frame = frameFor("Snow fell on the mountains; the snow lay deep on every peak.");
    expect(stagePassage("We walked along the shore of the sea.", frame).atmosphere).toBe("ocean");
    expect(stagePassage("He said nothing more.", frame).atmosphere).toBe(frame!.outputs.atmosphere);
  });

  it("keeps the scene's setting and its reasons", () => {
    const frame = frameFor("Rain lashed the dark street; the rain would not stop.");
    const staging = stagePassage("He walked on.", frame);
    expect(staging.atmosphere).toBe("rain");
    expect(staging.performance.action).toBe("umbrella");
    expect(staging.reasons.map((r) => r.signal)).toContain("rain");
  });

  it("always puts someone on stage, and every chosen action and mood has a reason (property)", () => {
    const vocabulary = SIGNALS.flatMap((s) => s.terms).concat(["the", "and", "she", "said", "quietly"]);
    const text = fc.array(fc.constantFrom(...vocabulary), { minLength: 1, maxLength: 25 }).map((w) => w.join(" "));
    fc.assert(
      fc.property(text, (t) => {
        const staging = stagePassage(t, null);
        expect(staging.performance.figures).toBeGreaterThanOrEqual(1);
        expect(staging.reasons.every((r) => r.terms.length > 0)).toBe(true);
        const moods = SIGNALS.filter((s) => s.category === "mood").map((s) => s.id);
        if (staging.performance.emotion && staging.performance.emotion !== "neutral")
          expect(staging.reasons.some((r) => moods.includes(r.signal))).toBe(true);
      }),
    );
  });

  it("varies the quiet staging between plain passages, the same way every time", () => {
    const plain = "Nothing more was said about it that day.";
    const actions = new Set(Array.from({ length: 6 }, (_, i) => stagePassage(plain, null, i).performance.action));
    expect(actions.size).toBeGreaterThan(2);
    expect(stagePassage(plain, null, 4)).toEqual(stagePassage(plain, null, 4));
  });
});
