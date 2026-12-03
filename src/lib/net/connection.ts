"use client";

/**
 * Whether the reader is on mobile data or has asked their browser to save data, where the
 * browser says (Chrome on Android does). Big downloads then say so before the reader agrees.
 */
export function onMobileData(): boolean {
  if (typeof navigator === "undefined") return false;
  const c = (navigator as Navigator & { connection?: { type?: string; saveData?: boolean } }).connection;
  return c?.type === "cellular" || c?.saveData === true;
}
