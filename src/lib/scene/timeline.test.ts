import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { scoreText } from "./scoring";
import { buildTimeline } from "./timeline";
import { SIGNALS } from "./lexicon";
import type { Block } from "@/lib/content/types";

const blocks = (texts: string[]): Block[] => texts.map((text, index) => ({ index, kind: "paragraph", text }));

describe("scoreText", () => {
  it("matches whole words and records the matched terms", () => {
    const hits = scoreText("The rain fell on the forest. Training is not rain.");
    const rain = hits.find((h) => h.signal === "rain");
    expect(rain?.terms).toEqual(["rain"]);
    expect(hits.some((h) => h.signal === "forest")).toBe(true);
  });
});

describe("buildTimeline", () => {
  it("detects a rainy night scene from plain prose", () => {
    const frames = buildTimeline(
      blocks([
        "It was a dreary night. The rain pattered dismally against the panes, and the moon was hidden.",
        "Rain still fell in the darkness as she walked along the wet street.",
      ]),
    );
    const last = frames.at(-1)!;
    expect(last.state.weather).toBe("rain");
    expect(last.outputs.atmosphere).toBe("rain");
    expect(last.outputs.texture).toBe("rain");
    expect(last.outputs.performance?.action).toBe("umbrella");
  });

  it("does not flicker on a single passing mention", () => {
    const frames = buildTimeline(
      blocks([
        "The forest was deep and the trees rose around them; leaves drifted over the glade.",
        "Among the trees and branches of the wood they walked for hours.",
        "She thought briefly of the sea.",
        "The forest grew darker among the oaks.",
      ]),
    );
    expect(frames.map((f) => f.state.environment)).toEqual(["forest", "forest", "forest", "forest"]);
  });

  it("is deterministic and every chosen value has a reason (property)", () => {
    const vocabulary = SIGNALS.flatMap((s) => s.terms.map((t) => t.replace("*", ""))).concat([
      "the",
      "and",
      "she",
      "said",
      '"Hello," he said. "Good night,"',
    ]);
    const paragraph = fc.array(fc.constantFrom(...vocabulary), { minLength: 1, maxLength: 30 }).map((w) => w.join(" "));
    fc.assert(
      fc.property(fc.array(paragraph, { minLength: 1, maxLength: 15 }), (texts) => {
        const input = blocks(texts);
        const a = buildTimeline(input);
        expect(buildTimeline(input)).toEqual(a);
        for (const frame of a) {
          const reasonSignals = frame.reasons.map((r) => r.signal);
          for (const value of [
            frame.state.environment,
            frame.state.weather,
            frame.state.time,
            frame.state.mood,
            frame.state.action,
          ]) {
            if (value) expect(reasonSignals).toContain(value);
          }
          if (frame.state.cast >= 2) expect(reasonSignals.some((s) => s === "dialogue" || s === "crowd")).toBe(true);
        }
      }),
      { numRuns: 200 },
    );
  });
});

describe("false positives", () => {
  it("does not treat falling rain, night, or sleep as a character falling", () => {
    const fallHits = (t: string) => scoreText(t).filter((h) => h.signal === "fall").length;
    expect(fallHits("The rain fell softly. Night fell over the town. He fell asleep.")).toBe(0);
    expect(fallHits("She stumbled and fell on the stones.")).toBe(1);
  });
});

describe("lexicon precision", () => {
  it.each([
    ["She looked out of the window and the windows rattled.", "wind"],
    ["The mistress gave the mister a mistaken look.", "fog"],
    ["He spoke gravely about gravity.", "graveyard"],
    ["She pined for him and did not waver.", "forest"],
    ["The nightingale sang of glad tidings.", "night"],
    ["The marketing plan was approved.", "market"],
    ["The streetcar passed the churchyard gate.", "street"],
    ["He pointedly ignored the knockout.", "point"],
  ])("does not read %j as %s", (text, signal) => {
    expect(scoreText(text).some((h) => h.signal === signal)).toBe(false);
  });

  it("keeps a scene across a chapter break when given the previous chapter's end", () => {
    const end = blocks(["The storm raged; thunder rolled and lightning split the sky over the moor."]);
    const next = blocks(["She waited by the door."]);
    expect(buildTimeline(next)[0]?.state.weather).toBeNull();
    expect(buildTimeline(next, end)[0]?.state.weather).toBe("storm");
  });

  it("explains a scene with recent evidence only", () => {
    const frames = buildTimeline(
      blocks([
        "The rain poured down; she was drenched in the rain.",
        ...Array.from({ length: 30 }, () => "They talked of nothing in particular."),
        "Rain began again, a soft rain on the roof.",
      ]),
    );
    const reason = frames.at(-1)!.reasons.find((r) => r.signal === "rain");
    expect(reason?.fromBlock).toBe(31);
  });
});
