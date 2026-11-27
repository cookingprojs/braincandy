import type { CatalogBook } from "@/lib/catalog/store";

/** The fields the discovery screens need. Keeps catalog internals out of the browser. */
export interface FeedBookData {
  id: string;
  title: string;
  author: string;
  description: string;
  source: string;
  chapterCount: number;
}

export function toFeedBook({ id, title, author, description, source, chapterCount }: CatalogBook): FeedBookData {
  return { id, title, author, description, source, chapterCount };
}
