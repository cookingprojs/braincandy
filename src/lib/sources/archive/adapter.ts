import { spoilerSafeDescription } from "@/lib/content/description";
import { fetchJson, fetchText } from "../http";
import type { DiscoverPage, DiscoverQuery, SourceAdapter, SourceBook } from "../types";
import { cleanScannedText } from "./clean";
import { ARCHIVE_PUBLIC_DOMAIN_STATUS, latestPublicDomainYear } from "./rights";

/**
 * Internet Archive (the library behind Open Library). Only books the Archive itself marks
 * as not in copyright and that were published before the US public-domain cutoff are used.
 */
const BASE = "https://archive.org";
const FICTION_SUBJECTS = "(fiction OR stories OR tales OR novel OR novels OR romance)";

interface SearchDoc {
  identifier: string;
  title?: string | string[];
  creator?: string | string[];
  subject?: string | string[];
  downloads?: number;
  year?: string | number;
}

interface SearchResponse {
  response: { numFound: number; docs: SearchDoc[] };
}

interface MetadataResponse {
  metadata?: {
    title?: string | string[];
    creator?: string | string[];
    description?: string | string[];
    year?: string;
    date?: string;
    "possible-copyright-status"?: string;
  };
  files?: Array<{ name: string }>;
}

const first = (value: string | string[] | undefined): string =>
  Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
const list = (value: string | string[] | undefined): string[] => (Array.isArray(value) ? value : value ? [value] : []);

/** "Blackwood, Algernon, 1869-1951" becomes "Algernon Blackwood". */
function formatCreator(creator: string): string {
  const parts = creator
    .replace(/\([^)]*\)/g, "")
    .replace(/,?\s*\d{3,4}-?(\d{3,4})?\.?\s*$/, "")
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);
  return parts.length >= 2 ? `${parts[1]} ${parts[0]}` : parts[0] || "Unknown author";
}

function searchQuery(tags: string[]): string {
  return [
    `subject:(${tags.join(" OR ")})`,
    `subject:${FICTION_SUBJECTS}`,
    "mediatype:texts",
    `possible-copyright-status:${ARCHIVE_PUBLIC_DOMAIN_STATUS}`,
    `year:[1500 TO ${latestPublicDomainYear()}]`,
    "language:(eng OR English)",
  ].join(" AND ");
}

function toSourceBook(doc: SearchDoc): SourceBook {
  return {
    id: `archive-${doc.identifier}`,
    title: first(doc.title)
      .replace(/\s*[:;,.]\s*$/, "")
      .trim(),
    author: formatCreator(first(doc.creator)),
    description: "",
    subjects: list(doc.subject),
    language: "en",
    source: "archive",
    sourceUrl: `${BASE}/details/${doc.identifier}`,
    sourceRef: doc.identifier,
    license: "Public domain in the USA (Internet Archive, published before the US cutoff)",
    popularity: Number(doc.downloads ?? 0),
    priceCents: 0,
    formats: ["digital", "physical"],
  };
}

export const archiveAdapter: SourceAdapter = {
  id: "archive",
  name: "Internet Archive",
  requiresTitleMatch: true,

  async discover({ tags, cursor, limit }: DiscoverQuery): Promise<DiscoverPage> {
    const page = Number(cursor ?? 1);
    const params = new URLSearchParams({
      q: searchQuery(tags),
      rows: String(limit),
      page: String(page),
      output: "json",
    });
    for (const field of ["identifier", "title", "creator", "subject", "downloads", "year"])
      params.append("fl[]", field);
    params.append("sort[]", "downloads desc");
    const data = await fetchJson<SearchResponse>(`${BASE}/advancedsearch.php?${params}`);
    const books = data.response.docs.map(toSourceBook);
    const more = page * limit < data.response.numFound;
    return { books, cursor: more ? String(page + 1) : null };
  },

  async verify(book: SourceBook): Promise<SourceBook | null> {
    const identifier = book.sourceRef.split("/")[0]!;
    const data = await fetchJson<MetadataResponse>(`${BASE}/metadata/${encodeURIComponent(identifier)}`);
    const meta = data.metadata;
    if (meta?.["possible-copyright-status"] !== ARCHIVE_PUBLIC_DOMAIN_STATUS) return null;
    const year = Number(meta.year ?? meta.date?.slice(0, 4));
    if (!Number.isFinite(year) || year > latestPublicDomainYear()) return null;
    const textFile = data.files?.find((f) => f.name.endsWith("_djvu.txt"));
    if (!textFile) return null;
    return {
      ...book,
      sourceRef: `${identifier}/${textFile.name}`,
      description: spoilerSafeDescription(list(meta.description).join(" ")),
    };
  },

  async fetchText(book: SourceBook): Promise<string> {
    const [identifier, ...file] = book.sourceRef.split("/");
    if (!identifier || file.length === 0) throw new Error(`Book ${book.id} has not been verified yet.`);
    const path = file.map(encodeURIComponent).join("/");
    return cleanScannedText(await fetchText(`${BASE}/download/${encodeURIComponent(identifier)}/${path}`));
  },
};
