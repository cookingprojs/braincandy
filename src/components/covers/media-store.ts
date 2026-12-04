"use client";

/**
 * Which books have an AI cover painting and which trailers have a full recorded voice-over,
 * given to the page by the server (see MediaIndexScript) before anything renders.
 */
let covers = new Set<string>();
let voiced = new Set<string>();

export function setMediaIndex(index: { covers: string[]; voiced: string[] }): void {
  covers = new Set(index.covers);
  voiced = new Set(index.voiced);
}

if (typeof window !== "undefined") {
  const given = (window as Window & { __bcMedia?: { covers: string[]; voiced: string[] } }).__bcMedia;
  if (given) setMediaIndex(given);
}

export const hasPainting = (bookId: string) => covers.has(bookId);
export const hasRecordedVoice = (bookId: string) => voiced.has(bookId);
/** Painted covers have their own address, so no reader is ever served an old "not found". */
export const paintingUrl = (bookId: string) => `/api/books/${encodeURIComponent(bookId)}/cover?art=1`;
