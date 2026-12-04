import { afterEach, describe, expect, it } from "vitest";
import {
  activeHolidays,
  availableThemes,
  defaultTheme,
  hanukkahNight,
  resolveTheme,
  themeById,
  themeDate,
  themeSeason,
  upcomingHolidays,
} from "./themes";

const at = (iso: string) => new Date(`${iso}T12:00:00Z`);
const ids = (themes: { id: string }[]) => themes.map((t) => t.id);

describe("theme windows", () => {
  it("makes Kiroween available from Halloween to the end of February", () => {
    expect(ids(activeHolidays(at("2026-10-30")))).not.toContain("kiroween");
    expect(ids(activeHolidays(at("2026-10-31")))).toContain("kiroween");
    expect(ids(activeHolidays(at("2027-02-15")))).toContain("kiroween");
    expect(ids(activeHolidays(at("2027-02-28")))).toContain("kiroween");
    expect(ids(activeHolidays(at("2027-03-01")))).not.toContain("kiroween");
  });

  it("sets Ramadan and Eid by hand, and opens Nowruz and Enkutatash in their weeks", () => {
    expect(ids(activeHolidays(at("2027-02-04")))).not.toContain("ramadan");
    expect(ids(activeHolidays(at("2027-02-05")))).toContain("ramadan");
    expect(ids(activeHolidays(at("2027-03-13")))).toContain("ramadan");
    expect(ids(activeHolidays(at("2027-03-14")))).not.toContain("ramadan");
    expect(ids(activeHolidays(at("2027-05-16")))).toEqual(["ramadan"]);
    expect(ids(activeHolidays(at("2027-03-21")))).toEqual(["nowruz"]);
    expect(ids(activeHolidays(at("2027-04-03")))).toEqual([]);
    expect(ids(activeHolidays(at("2027-09-11")))).toEqual(["enkutatash"]);
    expect(ids(activeHolidays(at("2027-09-27")))).toEqual(["enkutatash"]);
  });

  it("offers every holiday in season, Kiroween first", () => {
    expect(ids(activeHolidays(at("2026-12-10")))).toEqual(["kiroween", "christmas", "hanukkah"]);
    expect(ids(activeHolidays(at("2027-01-10")))).toEqual(["kiroween", "genna"]);
    expect(ids(activeHolidays(at("2027-02-01")))).toEqual(["kiroween", "lunar"]);
    expect(ids(activeHolidays(at("2026-10-20")))).toEqual(["diwali"]);
    expect(ids(activeHolidays(at("2026-11-05")))).toEqual(["kiroween", "diwali"]);
    expect(ids(activeHolidays(at("2026-08-01")))).toEqual([]);
  });

  it("knows tonight's night of Hanukkah", () => {
    expect(hanukkahNight(at("2026-12-03"))).toBe(0);
    expect(hanukkahNight(at("2026-12-04"))).toBe(1);
    expect(hanukkahNight(at("2026-12-11"))).toBe(8);
    expect(hanukkahNight(at("2026-12-12"))).toBe(0);
  });

  it("always offers the everyday theme and defaults to the holiday in its window", () => {
    expect(ids(availableThemes(at("2026-07-01")))).toEqual(["everyday"]);
    expect(ids(availableThemes(at("2026-12-10")))).toEqual(["everyday", "kiroween", "christmas", "hanukkah"]);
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

describe("theme seasons for the menu", () => {
  it("names each season's dates and lists what is coming up, soonest first", () => {
    expect(themeSeason(themeById("kiroween")!, at("2026-12-04"))?.label).toBe("Oct 31 to Feb 28");
    expect(themeSeason(themeById("ramadan")!, at("2026-12-04"))?.label).toBe("Feb 5 to Mar 13, 2027");
    const upcoming = upcomingHolidays(at("2026-12-04")).map((u) => u.theme.id);
    expect(upcoming[0]).toBe("genna");
    expect(upcoming).toContain("nowruz");
    expect(upcoming).not.toContain("kiroween");
  });
});
