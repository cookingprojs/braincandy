"use client";

import { useSyncExternalStore } from "react";

/**
 * Trick or Treat: readers earn candy for what they read, in every reading mode. The first
 * treats come quickly (the first after a short paragraph) and each one after asks a little
 * more reading, so there is always a next treat close by. Levels follow the treats, up to the
 * Candy Crown, which takes several novels and shows as a crown next to the reader's name.
 * Treats are only ever added: none are taken away, nothing expires, and there is no penalty
 * for a day without reading. Counted words come from paragraphs passed in order; a big jump
 * (opening a chapter from the contents, dragging far ahead) is not counted as reading.
 */

/** Words for the first treat, and how many more each following treat asks. */
const FIRST_TREAT_WORDS = 30;
const GROWTH_WORDS = 15;

/** Total words needed to have earned `n` treats. */
export function wordsForTreats(n: number): number {
  return n <= 0 ? 0 : FIRST_TREAT_WORDS * n + (GROWTH_WORDS * n * (n - 1)) / 2;
}
/** About how many words a printed page holds, for "pages read". */
export const WORDS_PER_PAGE = 275;
/** Moving further than this in one step is a jump, not reading. */
const MAX_WORDS_PER_STEP = 1_500;

export interface BookTreats {
  title: string;
  author: string;
  /** Furthest place read in order, so rereading never counts twice. */
  chapter: number;
  block: number;
  words: number;
  finished: boolean;
}

export interface TreatState {
  words: number;
  books: Record<string, BookTreats>;
}

export interface Milestone {
  treats: number;
  name: string;
}

export const MILESTONES: Milestone[] = [
  { treats: 1, name: "First treat" },
  { treats: 5, name: "Sweet tooth" },
  { treats: 15, name: "Trick-or-treater" },
  { treats: 40, name: "Full bucket" },
  { treats: 80, name: "Candy collector" },
  { treats: 140, name: "Pumpkin royalty" },
  { treats: 220, name: "Haunted librarian" },
  { treats: 300, name: "Candy Crown" },
];

/** The top level. Reaching it puts a crown next to the reader's name. */
export const CROWN = MILESTONES[MILESTONES.length - 1]!;
export const crowned = (treats: number) => treats >= CROWN.treats;

export const EMPTY_TREATS: TreatState = { words: 0, books: {} };

/** Treats earned for a number of words read. */
export function treatsFor(words: number): number {
  if (words <= 0) return 0;
  // Solves wordsForTreats(n) <= words for the largest whole n.
  const a = GROWTH_WORDS / 2;
  const b = FIRST_TREAT_WORDS - GROWTH_WORDS / 2;
  let n = Math.floor((-b + Math.sqrt(b * b + 4 * a * words)) / (2 * a));
  while (wordsForTreats(n + 1) <= words) n++;
  while (n > 0 && wordsForTreats(n) > words) n--;
  return n;
}
export const pagesFor = (words: number) => Math.floor(words / WORDS_PER_PAGE);

/** The milestones reached with this many treats, and the next one to reach. */
export function milestoneProgress(treats: number): { reached: Milestone[]; next: Milestone | null } {
  return {
    reached: MILESTONES.filter((m) => treats >= m.treats),
    next: MILESTONES.find((m) => treats < m.treats) ?? null,
  };
}

const after = (a: { chapter: number; block: number }, b: { chapter: number; block: number }) =>
  a.chapter > b.chapter || (a.chapter === b.chapter && a.block > b.block);

/**
 * Credits reading from the book's furthest place to `to`. `wordsBetween` counts the words of
 * the paragraphs passed, or returns null when they are not loaded (nothing is credited then).
 * Pure: returns the new state.
 */
export function creditReading(
  state: TreatState,
  book: { id: string; title: string; author: string },
  to: { chapter: number; block: number },
  wordsBetween: (from: { chapter: number; block: number }, to: { chapter: number; block: number }) => number | null,
): TreatState {
  const current = state.books[book.id];
  if (!current) {
    // The first place seen in a book is where reading starts; nothing is read yet.
    return {
      ...state,
      books: {
        ...state.books,
        [book.id]: { title: book.title, author: book.author, ...to, words: 0, finished: false },
      },
    };
  }
  if (!after(to, current)) return state;
  const words = wordsBetween(current, to);
  const counted = words !== null && words <= MAX_WORDS_PER_STEP ? words : 0;
  return {
    words: state.words + counted,
    books: { ...state.books, [book.id]: { ...current, ...to, words: current.words + counted } },
  };
}

export function markFinished(state: TreatState, bookId: string): TreatState {
  const current = state.books[bookId];
  if (!current || current.finished) return state;
  return { ...state, books: { ...state.books, [bookId]: { ...current, finished: true } } };
}

function sanitize(value: unknown): TreatState {
  if (typeof value !== "object" || value === null) return EMPTY_TREATS;
  const v = value as Partial<TreatState>;
  const words = typeof v.words === "number" && Number.isFinite(v.words) && v.words >= 0 ? Math.floor(v.words) : 0;
  const books: Record<string, BookTreats> = {};
  if (v.books && typeof v.books === "object") {
    for (const [id, b] of Object.entries(v.books)) {
      if (!b || typeof b !== "object") continue;
      const nums = [b.chapter, b.block, b.words].every((n) => typeof n === "number" && Number.isFinite(n) && n >= 0);
      if (nums && typeof b.title === "string" && typeof b.author === "string")
        books[id] = {
          title: b.title,
          author: b.author,
          chapter: b.chapter,
          block: b.block,
          words: b.words,
          finished: b.finished === true,
        };
    }
  }
  return { words, books };
}

const KEY = "braincandy:treats";
const listeners = new Set<() => void>();
let cache: { raw: string | null; value: TreatState } = { raw: null, value: EMPTY_TREATS };

export function readTreats(): TreatState {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw !== cache.raw) cache = { raw, value: sanitize(raw ? JSON.parse(raw) : null) };
  } catch {
    // Storage unavailable: treats last for this visit only.
  }
  return cache.value;
}

export function writeTreats(state: TreatState): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    cache = { raw: null, value: state };
  }
  listeners.forEach((n) => n());
}

function subscribe(notify: () => void): () => void {
  listeners.add(notify);
  window.addEventListener("storage", notify);
  return () => {
    listeners.delete(notify);
    window.removeEventListener("storage", notify);
  };
}

export function useTreats(): TreatState {
  return useSyncExternalStore(subscribe, readTreats, () => EMPTY_TREATS);
}
