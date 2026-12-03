import { isPopular } from "@/lib/catalog/popularity";
import type { CatalogBook } from "@/lib/catalog/store";

/** The fields the discovery screens need. Keeps catalog internals out of the browser. */
export interface FeedBookData {
  id: string;
  title: string;
  author: string;
  description: string;
  source: string;
  chapterCount: number;
  /** Many people read it (see popularity.ts). */
  popular: boolean;
}

export function toFeedBook({
  id,
  title,
  author,
  description,
  source,
  chapterCount,
  popularity,
}: CatalogBook): FeedBookData {
  return { id, title, author, description, source, chapterCount, popular: isPopular(source, popularity) };
}
