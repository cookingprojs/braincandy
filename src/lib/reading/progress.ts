/**
 * Reading progress, stored in the browser. No account is needed and nothing is sent to
 * the server. Stored values are validated, so a damaged entry never breaks the reader.
 */
export interface ReadingProgress {
  chapter: number;
  block: number;
  updatedAt: number;
}

const KEY_PREFIX = "braincandy:progress:";

function isProgress(value: unknown): value is ReadingProgress {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return [v.chapter, v.block, v.updatedAt].every((n) => typeof n === "number" && Number.isInteger(n) && n >= 0);
}

export function loadProgress(bookId: string): ReadingProgress | null {
  try {
    const raw = window.localStorage.getItem(KEY_PREFIX + bookId);
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    return isProgress(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function saveProgress(bookId: string, position: { chapter: number; block: number }): void {
  try {
    const value: ReadingProgress = { ...position, updatedAt: Date.now() };
    window.localStorage.setItem(KEY_PREFIX + bookId, JSON.stringify(value));
  } catch {
    // Storage can be full or disabled (private browsing). Reading still works.
  }
}
