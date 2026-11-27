export type BlockKind = "paragraph" | "heading" | "break";

export interface Block {
  /** Position of the block inside its chapter, starting at 0. */
  index: number;
  kind: BlockKind;
  /** The text exactly as it appears in the source, with hard line wraps joined. */
  text: string;
}

export interface Chapter {
  index: number;
  title: string;
  blocks: Block[];
}

export type BookFormat = "digital" | "physical";

/** Catalog information about a book. Text is fetched separately. */
export interface BookMeta {
  /** Globally unique: "<source>-<source id>", for example "gutenberg-84". */
  id: string;
  title: string;
  author: string;
  description: string;
  subjects: string[];
  language: string;
  /** Source adapter id, for example "gutenberg", "archive", "author". */
  source: string;
  /** Link to the original item. */
  sourceUrl: string;
  /** Human-readable license or public-domain basis. */
  license: string;
  /** Source-specific popularity signal (downloads), used for ranking only. */
  popularity: number;
  /** Price in US cents. 0 means free. */
  priceCents: number;
  formats: BookFormat[];
}

export interface BookText {
  chapters: Chapter[];
  wordCount: number;
}
