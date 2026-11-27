/**
 * Reading progress, stored in the browser. No account is needed and nothing is sent to
 * the server. Stored values are validated, so a damaged entry never breaks the reader.
 */
export interface ReadingProgress {
  chapter: number;
  block: number;
  updatedAt: number;
  /** Shown on the Library page under "Continue reading". */
  title?: string;
  author?: string;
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

export function saveProgress(
  bookId: string,
  position: { chapter: number; block: number },
  book?: { title: string; author: string },
): void {
  try {
    const value: ReadingProgress = { ...position, updatedAt: Date.now(), ...book };
    window.localStorage.setItem(KEY_PREFIX + bookId, JSON.stringify(value));
  } catch {
    // Storage can be full or disabled (private browsing). Reading still works.
  }
}

/** Every book with saved progress, most recently read first. */
export function listProgress(): Array<ReadingProgress & { bookId: string }> {
  const out: Array<ReadingProgress & { bookId: string }> = [];
  try {
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i);
      if (!key?.startsWith(KEY_PREFIX)) continue;
      const progress = loadProgress(key.slice(KEY_PREFIX.length));
      if (progress) out.push({ ...progress, bookId: key.slice(KEY_PREFIX.length) });
    }
  } catch {
    return [];
  }
  return out.sort((a, b) => b.updatedAt - a.updatedAt);
}

let listCache: { raw: string; value: Array<ReadingProgress & { bookId: string }> } = { raw: "", value: [] };

/** A stable snapshot of `listProgress()` for `useSyncExternalStore`: the same array until something changes. */
export function progressSnapshot(): Array<ReadingProgress & { bookId: string }> {
  const value = listProgress();
  const raw = JSON.stringify(value);
  if (raw !== listCache.raw) listCache = { raw, value };
  return listCache.value;
}
