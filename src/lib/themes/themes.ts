/**
 * Themes. The everyday theme is always available. Each holiday theme is available in its own
 * window every year (windows can cross the end of a year); holidays whose date moves get a
 * window wide enough to hold it every year. Several can be in season at once, and the reader
 * picks one from the theme menu. A theme sets both the look of the app and the books the
 * feed recommends.
 */
export type ThemeLook =
  | "everyday"
  | "kiroween"
  | "christmas"
  | "hanukkah"
  | "genna"
  | "lunar"
  | "diwali"
  | "ramadan"
  | "nowruz"
  | "enkutatash";

export interface Theme {
  id: string;
  name: string;
  kind: "everyday" | "holiday";
  look: ThemeLook;
  /**
   * Holiday themes only: month 1-12 and day the window opens, and its length in months or
   * days, or the month and day it ends (`until`, exclusive).
   */
  window?: { month: number; day: number; months?: number; days?: number; until?: { month: number; day: number } };
  /**
   * Holidays set by hand each year instead of a yearly window (their dates follow the moon and
   * move through the year): inclusive date ranges, as ISO dates.
   */
  dates?: Array<{ from: string; to: string }>;
  /** One line for the theme menu. */
  blurb?: string;
  /** Subject tags used to find books for this theme's feed. */
  recommendationTags: string[];
}

export const EVERYDAY_THEME: Theme = {
  id: "everyday",
  name: "Everyday",
  kind: "everyday",
  look: "everyday",
  recommendationTags: [
    "adventure",
    "love stories",
    "romance",
    "science fiction",
    "fantasy",
    "humorous",
    "sea stories",
    "historical fiction",
    "domestic fiction",
    "fairy tales",
  ],
};

export const HOLIDAY_THEMES: Theme[] = [
  {
    id: "kiroween",
    name: "Kiroween",
    kind: "holiday",
    look: "kiroween",
    // From Halloween to the end of February.
    window: { month: 10, day: 31, until: { month: 3, day: 1 } },
    recommendationTags: [
      "horror",
      "ghost",
      "gothic",
      "supernatural",
      "vampire",
      "mystery",
      "occult",
      "monster",
      "terror",
      "detective",
    ],
    blurb: "Ghost stories, gothic classics, and a haunted stage",
  },
  {
    id: "christmas",
    name: "Christmas",
    kind: "holiday",
    look: "christmas",
    window: { month: 12, day: 1, days: 38 },
    recommendationTags: ["christmas", "christmas stories", "santa claus", "winter", "carols", "snow", "nativity"],
    blurb: "Christmas tales, snowy nights, and twinkling lights",
  },
  {
    id: "hanukkah",
    name: "Hanukkah",
    kind: "holiday",
    look: "hanukkah",
    // Hanukkah begins between November 28 and December 27; the window holds all eight nights.
    window: { month: 11, day: 25, days: 42 },
    recommendationTags: ["hanukkah", "jews", "jewish", "judaism", "jewish fiction", "jewish legends", "maccabees"],
    blurb: "Jewish stories and legends by the light of the menorah",
  },
  {
    id: "genna",
    name: "Genna and Timkat",
    kind: "holiday",
    look: "genna",
    // Ethiopian Christmas (January 7) and Epiphany (January 19).
    window: { month: 12, day: 20, days: 43 },
    recommendationTags: ["ethiopia", "abyssinia", "africa", "african", "folklore -- africa", "coptic"],
    blurb: "Ethiopian Christmas and Epiphany, with tales from Africa",
  },
  {
    id: "lunar",
    name: "Lunar New Year",
    kind: "holiday",
    look: "lunar",
    // The new moon between January 21 and February 20, and the Lantern Festival after it.
    window: { month: 1, day: 15, days: 45 },
    recommendationTags: ["china", "chinese", "folklore -- china", "japan", "korea", "confucius", "tales, chinese"],
    blurb: "Lanterns, dragons, and tales from East Asia",
  },
  {
    id: "diwali",
    name: "Diwali",
    kind: "holiday",
    look: "diwali",
    // The festival of lights falls between mid-October and mid-November.
    window: { month: 10, day: 10, days: 42 },
    recommendationTags: ["india", "hindu", "folklore -- india", "ramayana", "mahabharata", "hindu mythology", "jataka"],
    blurb: "The festival of lights, with the Ramayana and tales from India",
  },
  {
    id: "ramadan",
    name: "Ramadan and Eid",
    kind: "holiday",
    look: "ramadan",
    // Ramadan and the two Eids follow the moon and move about 11 days earlier each year, so
    // they are set by hand: from just before Ramadan to a few days after Eid al-Fitr, and
    // around Eid al-Adha. Expected dates (Umm al-Qura); moon sighting can shift them a day.
    dates: [
      { from: "2027-02-05", to: "2027-03-13" },
      { from: "2027-05-14", to: "2027-05-20" },
      { from: "2028-01-25", to: "2028-03-01" },
      { from: "2028-05-03", to: "2028-05-09" },
      { from: "2029-01-13", to: "2029-02-18" },
      { from: "2029-04-22", to: "2029-04-28" },
      { from: "2030-01-03", to: "2030-02-09" },
      { from: "2030-04-11", to: "2030-04-17" },
      { from: "2030-12-23", to: "2031-01-29" },
    ],
    recommendationTags: ["arabian nights", "islam", "arabs", "arabia", "egypt", "persia", "turkey", "folklore -- arab"],
    blurb: "Lanterns and crescent moons, with the Arabian Nights",
  },
  {
    id: "nowruz",
    name: "Nowruz",
    kind: "holiday",
    look: "nowruz",
    // The Persian New Year at the spring equinox (March 20 or 21), to Sizdah Bedar on its 13th day.
    window: { month: 3, day: 14, until: { month: 4, day: 3 } },
    recommendationTags: ["persia", "iran", "persian", "shahnameh", "omar khayyam", "afghanistan", "folklore -- iran"],
    blurb: "Spring blossoms and the Persian New Year, with tales from Persia",
  },
  {
    id: "enkutatash",
    name: "Enkutatash and Meskel",
    kind: "holiday",
    look: "enkutatash",
    // The Ethiopian New Year (September 11, or 12 before a leap year) and Meskel (September 27).
    window: { month: 9, day: 5, until: { month: 10, day: 1 } },
    recommendationTags: ["ethiopia", "abyssinia", "africa", "african", "folklore -- africa", "coptic"],
    blurb: "The Ethiopian New Year and Meskel, with tales from Africa",
  },
];

/**
 * The first night of Hanukkah (its evening, as a UTC date) for the years ahead, so the
 * menorah lights tonight's candles. Years not listed show the menorah unlit.
 */
const HANUKKAH_STARTS: Record<number, string> = {
  2026: "2026-12-04",
  2027: "2027-12-24",
  2028: "2028-12-12",
  2029: "2029-12-01",
  2030: "2030-12-20",
  2031: "2031-12-09",
};

/** Tonight's night of Hanukkah (1 to 8), or 0 outside the eight nights. */
export function hanukkahNight(now: Date = new Date()): number {
  for (const year of [now.getUTCFullYear() - 1, now.getUTCFullYear()]) {
    const start = HANUKKAH_STARTS[year];
    if (!start) continue;
    const days = Math.floor((now.getTime() - Date.parse(`${start}T00:00:00Z`)) / 86_400_000);
    if (days >= 0 && days < 8) return days + 1;
  }
  return 0;
}

export const ALL_THEMES: Theme[] = [EVERYDAY_THEME, ...HOLIDAY_THEMES];

function windowContains(theme: Theme, date: Date): boolean {
  const t = date.getTime();
  if (theme.dates)
    return theme.dates.some(
      (d) => t >= Date.parse(`${d.from}T00:00:00Z`) && t < Date.parse(`${d.to}T00:00:00Z`) + 86_400_000,
    );
  if (!theme.window) return true;
  const { month, day, months, days, until } = theme.window;
  return [date.getUTCFullYear() - 1, date.getUTCFullYear()].some((year) => {
    const start = Date.UTC(year, month - 1, day);
    let end = days ? start + days * 86_400_000 : Date.UTC(year, month - 1 + (months ?? 1), day);
    if (until) {
      end = Date.UTC(year, until.month - 1, until.day);
      if (end <= start) end = Date.UTC(year + 1, until.month - 1, until.day);
    }
    return t >= start && t < end;
  });
}

/**
 * The date used for theme windows. `THEME_PREVIEW_DATE` (an ISO date) lets a deployment
 * show a holiday theme before its window opens. It only applies while that date is still in
 * the future, so a forgotten setting switches itself off.
 */
export function themeDate(now: Date = new Date()): Date {
  const preview = process.env.THEME_PREVIEW_DATE;
  const parsed = preview ? new Date(preview) : null;
  return parsed && !Number.isNaN(parsed.getTime()) && parsed > now ? parsed : now;
}

export function activeHolidays(date: Date = themeDate()): Theme[] {
  return HOLIDAY_THEMES.filter((theme) => windowContains(theme, date));
}

/** Themes the reader can choose now: the everyday theme plus any holiday in its window. */
export function availableThemes(date: Date = themeDate()): Theme[] {
  return [EVERYDAY_THEME, ...activeHolidays(date)];
}

/** The active holiday theme is the default while its window is open. */
export function defaultTheme(date: Date = themeDate()): Theme {
  return activeHolidays(date)[0] ?? EVERYDAY_THEME;
}

/** Resolves a requested theme id, falling back to the default if it is not available now. */
export function resolveTheme(requestedId: string | null | undefined, date: Date = themeDate()): Theme {
  return availableThemes(date).find((t) => t.id === requestedId) ?? defaultTheme(date);
}

export function themeById(id: string): Theme | null {
  return ALL_THEMES.find((t) => t.id === id) ?? null;
}

export const THEME_COOKIE = "bc-theme";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const dayLabel = (ms: number) => {
  const d = new Date(ms);
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}`;
};

/**
 * A holiday's current or next season, as dates: for the theme menu ("Oct 31 to Feb 28").
 * `start` is when that season opens, so the menu can list what is coming up in order.
 */
export function themeSeason(theme: Theme, date: Date = themeDate()): { start: number; label: string } | null {
  const t = date.getTime();
  const DAY = 86_400_000;
  if (theme.dates) {
    const next = theme.dates
      .map((d) => ({ from: Date.parse(`${d.from}T00:00:00Z`), to: Date.parse(`${d.to}T00:00:00Z`) }))
      .find((d) => d.to + DAY > t);
    if (!next) return null;
    return {
      start: next.from,
      label: `${dayLabel(next.from)} to ${dayLabel(next.to)}, ${new Date(next.from).getUTCFullYear()}`,
    };
  }
  if (!theme.window) return null;
  const { month, day, months, days, until } = theme.window;
  for (const year of [date.getUTCFullYear() - 1, date.getUTCFullYear(), date.getUTCFullYear() + 1]) {
    const start = Date.UTC(year, month - 1, day);
    let end = days ? start + days * DAY : Date.UTC(year, month - 1 + (months ?? 1), day);
    if (until) {
      end = Date.UTC(year, until.month - 1, until.day);
      if (end <= start) end = Date.UTC(year + 1, until.month - 1, until.day);
    }
    if (end > t) return { start, label: `${dayLabel(start)} to ${dayLabel(end - DAY)}` };
  }
  return null;
}

/** Holidays out of season now, with when each opens next, soonest first. */
export function upcomingHolidays(date: Date = themeDate()): Array<{ theme: Theme; label: string }> {
  const active = new Set(activeHolidays(date).map((t) => t.id));
  return HOLIDAY_THEMES.filter((t) => !active.has(t.id))
    .map((theme) => ({ theme, season: themeSeason(theme, date) }))
    .filter((x): x is { theme: Theme; season: { start: number; label: string } } => x.season !== null)
    .sort((a, b) => a.season.start - b.season.start)
    .map(({ theme, season }) => ({ theme, label: season.label }));
}
