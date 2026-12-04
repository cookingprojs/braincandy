import { describe, expect, it } from "vitest";
import { NARRATION_KEY_PATTERN, narrationKey, narrationText } from "./narration-key";

describe("narrationKey", () => {
  it("is the same for the same spoken sentence, whatever its spacing or italics", () => {
    expect(narrationKey("It was on a _dreary_ night  of November. ")).toBe(
      narrationKey("It was on a dreary night of November."),
    );
    expect(narrationText(" A\n_b_  c ")).toBe("A b c");
  });

  it("differs between sentences and fits the route's pattern", () => {
    const a = narrationKey("I beheld the wretch.");
    const b = narrationKey("I beheld the wretch!");
    expect(a).not.toBe(b);
    expect(a).toMatch(NARRATION_KEY_PATTERN);
    expect(narrationKey("")).toMatch(NARRATION_KEY_PATTERN);
  });
});
