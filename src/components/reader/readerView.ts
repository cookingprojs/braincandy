import type { Chapter } from "@/lib/content/types";
import type { BlockPosition, SentencePosition } from "@/lib/reading/position";

export type { BlockPosition, SentencePosition };

/** A place to open at. `key` changes for every new request, so asking twice for one place still moves there. */
export interface OpenTarget extends BlockPosition {
  key: number;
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

/** The element id of a block. Every reading view uses it, so any view can find any place. */
export function blockId(place: BlockPosition): string {
  return `b-${place.chapter}-${place.block}`;
}

/** The element id of one sentence inside a block. */
export function sentenceId(place: SentencePosition): string {
  return `${blockId(place)}-s${place.sentence}`;
}

export function blockElement(place: BlockPosition): HTMLElement | null {
  return document.getElementById(blockId(place));
}

/** The element of one sentence, once it is on the page. */
export function sentenceElement(place: SentencePosition): HTMLElement | null {
  return document.getElementById(sentenceId(place));
}

/** The sentence to highlight within one block, or null when it is elsewhere. */
export function highlightIn(highlight: SentencePosition | null, chapter: number, block: number): number | null {
  return highlight?.chapter === chapter && highlight.block === block ? highlight.sentence : null;
}
