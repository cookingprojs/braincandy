import type { FeedBookData } from "@/lib/recommend/feed-book";

/** The fields of a book that the discovery screens need. */
export type FeedBook = FeedBookData;

export interface FeedResponse {
  books: FeedBook[];
  nextOffset: number | null;
  filling: boolean;
}
