import { gunzipSync } from "node:zlib";
import { politeFetch } from "../http";
import { parseCsv } from "./csv";
import { formatAuthor, formatTitle } from "./format";

/**
 * The official Project Gutenberg catalog index. It holds metadata only (titles, authors,
 * subjects), never book text. The compressed file is about 5 MB.
 */
export const MIRROR = "https://gutenberg.pglaf.org/cache/epub";
const CATALOG_URL = `${MIRROR}/feeds/pg_catalog.csv.gz`;
const DOWNLOAD_TIMEOUT_MS = 5 * 60 * 1000;

export interface CatalogEntry {
  ebookNumber: number;
  title: string;
  author: string;
  language: string;
  subjects: string[];
}

const REQUIRED_COLUMNS = ["Text#", "Type", "Title", "Language", "Authors", "Subjects", "Bookshelves"];

/** Throws if the file does not have the expected columns, so a changed format is noticed. */
export function parseCatalog(csv: string): CatalogEntry[] {
  const [header, ...rows] = parseCsv(csv.replace(/^\uFEFF/, ""));
  const missing = REQUIRED_COLUMNS.filter((name) => !header?.includes(name));
  if (!header || missing.length > 0) throw new Error(`Gutenberg catalog is missing columns: ${missing.join(", ")}`);
  const column = (name: string) => header.indexOf(name);
  const at = {
    id: column("Text#"),
    type: column("Type"),
    title: column("Title"),
    language: column("Language"),
    authors: column("Authors"),
    subjects: column("Subjects"),
    shelves: column("Bookshelves"),
  };

  const entries: CatalogEntry[] = [];
  for (const row of rows) {
    const ebookNumber = Number(row[at.id]);
    if (row[at.type] !== "Text" || !Number.isInteger(ebookNumber) || ebookNumber <= 0) continue;
    const subjects = `${row[at.subjects] ?? ""};${row[at.shelves] ?? ""}`
      .split(";")
      .map((s) => s.replace(/^Category:\s*/i, "").trim())
      .filter(Boolean);
    entries.push({
      ebookNumber,
      title: formatTitle(row[at.title] ?? ""),
      author: formatAuthor(row[at.authors] ?? ""),
      language: (row[at.language] ?? "en").split(";")[0]?.trim() || "en",
      subjects,
    });
  }
  return entries;
}

export async function downloadCatalog(): Promise<CatalogEntry[]> {
  const response = await politeFetch(CATALOG_URL, { timeoutMs: DOWNLOAD_TIMEOUT_MS });
  const csv = gunzipSync(Buffer.from(await response.arrayBuffer())).toString("utf8");
  return parseCatalog(csv);
}
