import { afterEach, describe, expect, it } from "vitest";
import { activeHolidays, availableThemes, defaultTheme, resolveTheme, themeDate } from "./themes";

const at = (iso: string) => new Date(`${iso}T12:00:00Z`);
const ids = (themes: { id: string }[]) => themes.map((t) => t.id);

describe("theme windows", () => {
  it("makes Kiroween available from December 1 to March 31", () => {
    expect(ids(activeHolidays(at("2026-11-30")))).toEqual([]);
    expect(ids(activeHolidays(at("2026-12-01")))).toEqual(["kiroween"]);
    expect(ids(activeHolidays(at("2027-02-15")))).toEqual(["kiroween"]);
    expect(ids(activeHolidays(at("2027-03-31")))).toEqual(["kiroween"]);
    expect(ids(activeHolidays(at("2027-04-01")))).toEqual([]);
  });

  it("always offers the everyday theme and defaults to the holiday in its window", () => {
    expect(ids(availableThemes(at("2026-07-01")))).toEqual(["everyday"]);
    expect(ids(availableThemes(at("2026-12-10")))).toEqual(["everyday", "kiroween"]);
    expect(defaultTheme(at("2026-12-10")).id).toBe("kiroween");
    expect(defaultTheme(at("2026-07-01")).id).toBe("everyday");
  });

  it("only resolves to themes that are available now", () => {
    expect(resolveTheme("kiroween", at("2026-07-01")).id).toBe("everyday");
    expect(resolveTheme("everyday", at("2026-12-10")).id).toBe("everyday");
    expect(resolveTheme("unknown", at("2026-12-10")).id).toBe("kiroween");
  });
});

describe("themeDate", () => {
  afterEach(() => {
    delete process.env.THEME_PREVIEW_DATE;
  });

  it("uses the preview date when one is set", () => {
    process.env.THEME_PREVIEW_DATE = "2026-12-01";
    expect(themeDate(at("2026-11-27")).toISOString().slice(0, 10)).toBe("2026-12-01");
  });

  it("stops using the preview date once it has passed", () => {
    process.env.THEME_PREVIEW_DATE = "2026-12-01";
    expect(themeDate(at("2027-05-01")).toISOString().slice(0, 10)).toBe("2027-05-01");
  });

  it("ignores an invalid preview date", () => {
    process.env.THEME_PREVIEW_DATE = "not a date";
    expect(themeDate(at("2026-11-27")).toISOString().slice(0, 10)).toBe("2026-11-27");
  });
});
