/**
 * Themes. The everyday theme is always available. Each holiday theme is available in its own
 * window every year (windows can cross the end of a year); holidays whose date moves get a
 * window wide enough to hold it every year. Several can be in season at once, and the reader
 * picks one from the theme menu. A theme sets both the look of the app and the books the
 * feed recommends.
 */
export type ThemeLook = "everyday" | "kiroween" | "christmas" | "hanukkah" | "genna" | "lunar" | "diwali";

export interface Theme {
  id: string;
  name: string;
  kind: "everyday" | "holiday";
  look: ThemeLook;
  /** Holiday themes only: month 1-12 and day the window opens, and its length in months or days. */
  window?: { month: number; day: number; months?: number; days?: number };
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
    window: { month: 12, day: 1, months: 4 },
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
  if (!theme.window) return true;
  const { month, day, months, days } = theme.window;
  const t = date.getTime();
  return [date.getUTCFullYear() - 1, date.getUTCFullYear()].some((year) => {
    const start = Date.UTC(year, month - 1, day);
    const end = days ? start + days * 86_400_000 : Date.UTC(year, month - 1 + (months ?? 1), day);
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
