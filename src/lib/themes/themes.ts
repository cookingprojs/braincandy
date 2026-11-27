/**
 * Themes. The everyday theme is always available. Each holiday theme is available for a
 * four-month window that starts on its start date (windows can cross the end of a year).
 * A theme sets both the look of the app and the books the feed recommends.
 */
export type ThemeLook = "everyday" | "kiroween";

export interface Theme {
  id: string;
  name: string;
  kind: "everyday" | "holiday";
  look: ThemeLook;
  /** Holiday themes only: month 1-12 and day the window opens, and its length. */
  window?: { month: number; day: number; months: number };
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
  },
];

export const ALL_THEMES: Theme[] = [EVERYDAY_THEME, ...HOLIDAY_THEMES];

function windowContains(theme: Theme, date: Date): boolean {
  if (!theme.window) return true;
  const { month, day, months } = theme.window;
  const t = date.getTime();
  return [date.getUTCFullYear() - 1, date.getUTCFullYear()].some((year) => {
    const start = Date.UTC(year, month - 1, day);
    const end = Date.UTC(year, month - 1 + months, day);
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
