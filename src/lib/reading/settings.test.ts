import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { DEFAULT_SETTINGS, LIMITS, sanitizeSettings } from "./settings";

describe("sanitizeSettings", () => {
  it("fills missing values with the defaults", () => {
    expect(sanitizeSettings(null)).toEqual(DEFAULT_SETTINGS);
    expect(sanitizeSettings({ fontSize: 22 })).toEqual({ ...DEFAULT_SETTINGS, fontSize: 22 });
    expect(sanitizeSettings({ layout: "page" }).layout).toBe("page");
  });

  it("opens on paper unless the reader chose another theme", () => {
    expect(sanitizeSettings({ theme: "dark" }).theme).toBe("paper");
    expect(sanitizeSettings({ theme: "dark", themeChosen: true }).theme).toBe("dark");
  });

  it("keeps values inside their ranges and rejects unknown options", () => {
    expect(sanitizeSettings({ fontSize: 99, lineHeight: 0.2, theme: "neon", font: "comic", layout: "spiral" })).toEqual(
      {
        ...DEFAULT_SETTINGS,
        fontSize: LIMITS.fontSize.max,
        lineHeight: LIMITS.lineHeight.min,
      },
    );
  });

  it("always returns valid settings, whatever was saved (property)", () => {
    fc.assert(
      fc.property(fc.anything(), (saved) => {
        const s = sanitizeSettings(saved);
        expect(s.fontSize).toBeGreaterThanOrEqual(LIMITS.fontSize.min);
        expect(s.fontSize).toBeLessThanOrEqual(LIMITS.fontSize.max);
        expect(s.lineHeight).toBeGreaterThanOrEqual(LIMITS.lineHeight.min);
        expect(s.lineHeight).toBeLessThanOrEqual(LIMITS.lineHeight.max);
        expect(["dark", "light", "paper", "contrast"]).toContain(s.theme);
        expect(["scroll", "page", "perform"]).toContain(s.layout);
        expect(typeof s.performFigures).toBe("boolean");
      }),
    );
  });
});
