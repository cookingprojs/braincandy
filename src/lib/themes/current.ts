import { cookies } from "next/headers";
import { resolveTheme, THEME_COOKIE, type Theme } from "./themes";

/** The theme for the current request: the reader's saved choice if it is available now. */
export async function currentTheme(): Promise<Theme> {
  const store = await cookies();
  return resolveTheme(store.get(THEME_COOKIE)?.value);
}
