import { spoilerSafeDescription } from "@/lib/content/description";
import { formatPersonName } from "@/lib/content/text";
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
const SEARCH_FIELDS = ["identifier", "title", "creator", "subject", "downloads", "year"];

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
    year?: string | string[];
    date?: string | string[];
    "possible-copyright-status"?: string | string[];
  };
  files?: Array<{ name: string }>;
}

const first = (value: string | string[] | undefined): string =>
  Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
const list = (value: string | string[] | undefined): string[] => (Array.isArray(value) ? value : value ? [value] : []);

/** Reads a four-digit year from "1904" or "1904-05-01". Anything else is unknown. */
function publicationYear(value: string): number | null {
  const match = /^\s*(\d{4})/.exec(value);
  const year = match ? Number(match[1]) : NaN;
  return year >= 1000 ? year : null;
}

/** The rights conditions every query includes. */
function rightsFilter(): string {
  return [
    "mediatype:texts",
    `possible-copyright-status:${ARCHIVE_PUBLIC_DOMAIN_STATUS}`,
    `year:[1500 TO ${latestPublicDomainYear()}]`,
    "language:(eng OR English)",
  ].join(" AND ");
}

/** Keeps only letters, digits, and spaces, so reader input cannot change the query syntax. */
export function safeSearchTerms(text: string): string {
  return text
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 8)
    .join(" ");
}

async function runQuery(q: string, page: number, limit: number): Promise<SearchResponse> {
  const params = new URLSearchParams({ q, rows: String(limit), page: String(page), output: "json" });
  for (const field of SEARCH_FIELDS) params.append("fl[]", field);
  params.append("sort[]", "downloads desc");
  return fetchJson<SearchResponse>(`${BASE}/advancedsearch.php?${params}`);
}

function toSourceBook(doc: SearchDoc): SourceBook {
  return {
    id: `archive-${doc.identifier}`,
    title: first(doc.title)
      .replace(/\s*[:;,.]\s*$/, "")
      .trim(),
    author: formatPersonName(first(doc.creator)),
    description: "",
    subjects: list(doc.subject),
    language: "en",
    source: "archive",
    sourceUrl: `${BASE}/details/${doc.identifier}`,
    sourceRef: doc.identifier,
    license: "Public domain in the USA (Internet Archive)",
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
    const query = [`subject:(${tags.join(" OR ")})`, `subject:${FICTION_SUBJECTS}`, rightsFilter()].join(" AND ");
    const data = await runQuery(query, page, limit);
    const more = page * limit < data.response.numFound;
    return { books: data.response.docs.map(toSourceBook), cursor: more ? String(page + 1) : null };
  },

  async search(text: string, limit: number): Promise<SourceBook[]> {
    const terms = safeSearchTerms(text);
    if (!terms) return [];
    const data = await runQuery(`(title:(${terms}) OR creator:(${terms})) AND ${rightsFilter()}`, 1, limit);
    return data.response.docs.map(toSourceBook);
  },

  async verify(book: SourceBook): Promise<SourceBook | null> {
    const identifier = book.sourceRef.split("/")[0]!;
    const data = await fetchJson<MetadataResponse>(`${BASE}/metadata/${encodeURIComponent(identifier)}`);
    const meta = data.metadata;
    if (!meta || first(meta["possible-copyright-status"]) !== ARCHIVE_PUBLIC_DOMAIN_STATUS) return null;
    const year = publicationYear(first(meta.year) || first(meta.date));
    if (year === null || year > latestPublicDomainYear()) return null;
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
