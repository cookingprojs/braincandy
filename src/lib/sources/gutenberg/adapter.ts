import { spoilerSafeDescription } from "@/lib/content/description";
import { fetchText } from "../http";
import type { DiscoverPage, DiscoverQuery, SourceAdapter, SourceBook } from "../types";
import { MIRROR, downloadCatalog, type CatalogEntry } from "./catalog";
import { ensureSearchIndex, indexIsStale, indexRefreshedAt, queryIndex, saveIndex, searchIndex } from "./index-store";
import { stripGutenbergBoilerplate } from "./clean";
import { fetchRightsRecord } from "./rdf";

const LICENSE = "Public domain in the USA (Project Gutenberg)";

function toSourceBook(entry: CatalogEntry): SourceBook {
  return {
    id: `gutenberg-${entry.ebookNumber}`,
    title: entry.title,
    author: entry.author,
    description: "",
    subjects: entry.subjects,
    language: entry.language,
    source: "gutenberg",
    sourceUrl: `https://www.gutenberg.org/ebooks/${entry.ebookNumber}`,
    sourceRef: String(entry.ebookNumber),
    license: LICENSE,
    popularity: 0,
    priceCents: 0,
    formats: ["digital", "physical"],
  };
}

/**
 * Downloads the official catalog index and stores books that are new since the last
 * refresh. Runs at most once a week. Returns how many books were added.
 */
export async function refreshGutenbergIndex(): Promise<number> {
  await ensureSearchIndex();
  return saveIndex(await downloadCatalog());
}

/**
 * Project Gutenberg, through the official PGLAF mirror that Project Gutenberg provides
 * for automated access. Discovery reads the stored catalog index; text is fetched live per book.
 */
export const gutenbergAdapter: SourceAdapter = {
  id: "gutenberg",
  name: "Project Gutenberg",
  requiresTitleMatch: false,

  async discover({ tags, cursor, limit, allowSlowSetup }: DiscoverQuery): Promise<DiscoverPage> {
    if (await indexIsStale()) {
      // The index download takes minutes on some networks. Only background jobs do it.
      if (!allowSlowSetup && (await indexRefreshedAt()) === null) return { books: [], cursor, deferred: true };
      if (allowSlowSetup) await refreshGutenbergIndex();
    }
    const offset = Number(cursor ?? 0);
    const entries = await queryIndex(tags, offset, limit);
    return { books: entries.map(toSourceBook), cursor: entries.length === limit ? String(offset + limit) : null };
  },

  async search(text: string, limit: number): Promise<SourceBook[]> {
    return (await searchIndex(text, limit)).map(toSourceBook);
  },

  async verify(book: SourceBook): Promise<SourceBook | null> {
    const record = await fetchRightsRecord(Number(book.sourceRef));
    if (!record.publicDomainUsa) return null;
    return { ...book, popularity: record.downloads, description: spoilerSafeDescription(record.summary) };
  },

  async fetchText(book: SourceBook): Promise<string> {
    const raw = await fetchText(`${MIRROR}/${book.sourceRef}/pg${book.sourceRef}.txt`);
    return stripGutenbergBoilerplate(raw);
  },
};
