import type { Chapter } from "@/lib/content/types";

/** A place in the book: a chapter and a block (paragraph, heading, or break) inside it. */
export interface BlockPosition {
  chapter: number;
  block: number;
}

/** A place to open at. `key` changes for every new request, so asking twice for one place still moves there. */
export interface OpenTarget extends BlockPosition {
  key: number;
}

/** A sentence inside a block, for the follow-along highlight. */
export interface SentencePosition extends BlockPosition {
  sentence: number;
}

/**
 * What the reader shell needs from a reading mode (scroll or pages). Both modes show the same
 * chapters and report the same positions, so switching between them keeps the reader's place.
 */
export interface ReaderViewHandle {
  /** The block at the top of what the reader sees now. */
  topBlock(): BlockPosition | null;
  /** Brings the highlighted sentence into view while following along, changing chapter if needed. */
  reveal(position: SentencePosition): void;
  /** Following along reached the end of what is shown; show the next chapter. */
  showMore(): void;
}

export interface ReaderViewProps {
  chapters: Chapter[];
  /** Where to open. The view moves there once the chapter is loaded. */
  target: OpenTarget | null;
  highlight: SentencePosition | null;
  finished: boolean;
  title: string;
  author: string;
  /** The reader's place changed; the shell saves it. */
  onPosition(position: BlockPosition): void;
  /** The reader scrolled or turned a page by hand. */
  onManualMove(): void;
}

/** The element of one sentence, once it is on the page. */
export function sentenceElement(p: SentencePosition): HTMLElement | null {
  return document.getElementById(`b-${p.chapter}-${p.block}-s${p.sentence}`);
}

/** The sentence to highlight within one block, or null when it is elsewhere. */
export function highlightIn(highlight: SentencePosition | null, chapter: number, block: number): number | null {
  return highlight?.chapter === chapter && highlight.block === block ? highlight.sentence : null;
}
