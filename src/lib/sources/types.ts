import type { BookMeta } from "@/lib/content/types";

export interface DiscoverQuery {
  /** Subject tags to match, for example the active theme's tags. */
  tags: string[];
  /** Opaque position returned by the previous page, or null for the first page. */
  cursor: string | null;
  limit: number;
  /**
   * Allows slow one-time setup such as downloading a catalog index. Background jobs set
   * this; requests from readers do not, so a reader never waits for it.
   */
  allowSlowSetup?: boolean;
}

export interface DiscoverPage {
  books: SourceBook[];
  /** Null when the source has no more results. */
  cursor: string | null;
  /** True when the source skipped this call because it still needs slow setup. */
  deferred?: boolean;
}

/** Catalog metadata plus the source-specific reference needed to fetch the text. */
export interface SourceBook extends BookMeta {
  /** For Gutenberg the ebook number, for the Internet Archive the item and file path. */
  sourceRef: string;
}

/**
 * A content source. Adding a library means adding one adapter; nothing else changes.
 */
export interface SourceAdapter {
  id: string;
  name: string;
  /**
   * True when a file can be attached to the wrong catalog record, so the quality check
   * must confirm the text mentions the title.
   */
  requiresTitleMatch: boolean;
  /** Finds books by title or author. Results may still fail the rights or quality checks. */
  search(text: string, limit: number): Promise<SourceBook[]>;
  /** Finds candidate books. Results may still fail the rights or quality checks. */
  discover(query: DiscoverQuery): Promise<DiscoverPage>;
  /**
   * Confirms the book is public domain from the source's own record and fills in
   * details such as popularity and description. Returns null when it is not usable.
   */
  verify(book: SourceBook): Promise<SourceBook | null>;
  /** Downloads the book's plain text with source boilerplate removed. */
  fetchText(book: SourceBook): Promise<string>;
}
