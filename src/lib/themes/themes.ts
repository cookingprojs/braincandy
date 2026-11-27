/**
 * Holiday theme registry. Each theme is available for a four-month window that starts on
 * its start month and day. Windows can cross the end of the year.
 */
export interface HolidayTheme {
  id: string;
  name: string;
  /** Month 1-12 and day the window opens. */
  start: { month: number; day: number };
  /** Length of the window in months. */
  months: number;
  /** Tags used for default recommendations while the theme is active. */
  recommendationTags: string[];
}

export const THEMES: HolidayTheme[] = [
  {
    id: "kiroween",
    name: "Kiroween",
    start: { month: 12, day: 1 },
    months: 4,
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

export const DEFAULT_THEME_ID = "kiroween";

function windowContains(theme: HolidayTheme, date: Date): boolean {
  const year = date.getUTCFullYear();
  for (const startYear of [year - 1, year]) {
    const start = Date.UTC(startYear, theme.start.month - 1, theme.start.day);
    const end = Date.UTC(startYear, theme.start.month - 1 + theme.months, theme.start.day);
    const t = date.getTime();
    if (t >= start && t < end) return true;
  }
  return false;
}

export function activeThemes(date: Date = new Date(), themes: HolidayTheme[] = THEMES): HolidayTheme[] {
  return themes.filter((theme) => windowContains(theme, date));
}

/**
 * The theme used for default recommendations. Uses the active holiday theme if there is one.
 * Outside every window it still returns the launch theme's tags, because the launch
 * catalog is built around it.
 */
export function recommendationTheme(date: Date = new Date()): HolidayTheme {
  return activeThemes(date)[0] ?? THEMES.find((t) => t.id === DEFAULT_THEME_ID)!;
}
