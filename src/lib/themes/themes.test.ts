import { describe, expect, it } from "vitest";
import { activeThemes, recommendationTheme } from "./themes";

const at = (iso: string) => new Date(`${iso}T12:00:00Z`);

describe("holiday theme windows", () => {
  it("makes Kiroween available from December 1 to March 31", () => {
    expect(activeThemes(at("2026-11-30")).map((t) => t.id)).toEqual([]);
    expect(activeThemes(at("2026-12-01")).map((t) => t.id)).toEqual(["kiroween"]);
    expect(activeThemes(at("2027-02-15")).map((t) => t.id)).toEqual(["kiroween"]);
    expect(activeThemes(at("2027-03-31")).map((t) => t.id)).toEqual(["kiroween"]);
    expect(activeThemes(at("2027-04-01")).map((t) => t.id)).toEqual([]);
  });

  it("falls back to the launch theme for recommendations outside every window", () => {
    expect(recommendationTheme(at("2026-07-01")).id).toBe("kiroween");
  });
});
