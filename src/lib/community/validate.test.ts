import { describe, expect, it } from "vitest";
import { COMMENT_MAX, validateComment, validateReason } from "./validate";

describe("validateComment", () => {
  it("accepts a normal comment and tidies it", () => {
    const result = validateComment({
      text: "  What a chilling opening!\n\n\n\nLoved it.  ",
      name: "  Night  Owl ",
      spoiler: true,
    });
    expect(result).toEqual({
      ok: true,
      value: {
        text: "What a chilling opening!\n\nLoved it.",
        name: "Night Owl",
        spoiler: true,
        parentId: null,
        crown: false,
      },
    });
  });

  it("rejects empty, too long, or nameless comments with a clear message", () => {
    expect(validateComment({ text: "   ", name: "A" })).toEqual({ ok: false, error: "Please write a comment." });
    expect(validateComment({ text: "x".repeat(COMMENT_MAX + 1), name: "A" }).ok).toBe(false);
    expect(validateComment({ text: "Hi", name: "" })).toEqual({ ok: false, error: "Please choose a display name." });
    expect(validateComment(null).ok).toBe(false);
  });

  it("keeps only a well-formed parent id", () => {
    const parent = "123e4567-e89b-12d3-a456-426614174000";
    expect(validateComment({ text: "Hi", name: "A", parentId: parent })).toMatchObject({ value: { parentId: parent } });
    expect(validateComment({ text: "Hi", name: "A", parentId: "'; DROP TABLE" })).toMatchObject({
      value: { parentId: null },
    });
  });

  it("strips control characters", () => {
    expect(validateComment({ text: "Hi\u0000there\u0007", name: "A" })).toMatchObject({ value: { text: "Hithere" } });
  });
});

describe("validateReason", () => {
  it("accepts only known report reasons", () => {
    expect(validateReason({ reason: "spoiler" })).toBe("spoiler");
    expect(validateReason({ reason: "because" })).toBeNull();
  });
});
