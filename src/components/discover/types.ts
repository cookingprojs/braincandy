/** The fields of a book that the discovery feed needs. */
export interface FeedBook {
  id: string;
  title: string;
  author: string;
  description: string;
  source: string;
  chapterCount: number;
}

export interface FeedResponse {
  books: FeedBook[];
  nextOffset: number | null;
  filling: boolean;
}
