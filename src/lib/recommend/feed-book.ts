import { isPopular } from "@/lib/catalog/popularity";
import { forChildren } from "./children";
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
  /** A children's book: picture-book covers, a bright stage, and sunny trailers. */
  kids: boolean;
}

export function toFeedBook(book: CatalogBook): FeedBookData {
  const { id, title, author, description, source, chapterCount, popularity } = book;
  return {
    id,
    title,
    author,
    description,
    source,
    chapterCount,
    popular: isPopular(source, popularity),
    kids: forChildren(book),
  };
}
