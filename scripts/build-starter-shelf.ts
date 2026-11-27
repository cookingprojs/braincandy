/**
 * Writes the starter shelf: catalog records of books that have passed every check, so a
 * new server shows a full feed immediately. It stores metadata only (title, author,
 * description, rights), never book text. Text is still fetched live when a book is opened,
 * and rights are confirmed again at that point.
 *
 * Run after `npm run warm`: npm run starter-shelf
 */
import { writeFileSync } from "node:fs";
import { listReady } from "@/lib/catalog/store";
import { sourceFor } from "@/lib/sources/registry";
import { dedupeWorks } from "@/lib/recommend/dedupe";
import { ALL_THEMES } from "@/lib/themes/themes";
import type { StarterBook, StarterShelves } from "@/lib/catalog/starter-shelf";

const MAX_BOOKS = 60;
const OUTPUT = "src/lib/catalog/starter-shelf.json";

const output: StarterShelves = { shelves: {} };
for (const theme of ALL_THEMES) {
  // Each book's record is fetched from its library again: this confirms the rights once
  // more and rebuilds the description with the current rules.
  const ready: Array<Awaited<ReturnType<typeof listReady>>[number]> = [];
  for (const book of dedupeWorks(await listReady({ themeId: theme.id, limit: 1000 }))) {
    const fresh = await sourceFor(book.source)?.verify(book);
    if (fresh) ready.push({ ...book, description: fresh.description, sourceRef: fresh.sourceRef });
    else console.warn(`Skipped ${book.id}: rights not confirmed`);
  }
  // Books with a description first, because they make better first impressions.
  const ordered = [...ready.filter((b) => b.description), ...ready.filter((b) => !b.description)].slice(0, MAX_BOOKS);
  output.shelves[theme.id] = ordered.map((b): StarterBook => ({
    id: b.id,
    source: b.source,
    sourceRef: b.sourceRef,
    sourceUrl: b.sourceUrl,
    license: b.license,
    title: b.title,
    author: b.author,
    description: b.description,
    subjects: b.subjects.slice(0, 12),
    language: b.language,
    popularity: b.popularity,
    wordCount: b.wordCount,
    chapterCount: b.chapterCount,
  }));
  console.log(`${theme.name}: ${ordered.length} books`);
}

writeFileSync(OUTPUT, `${JSON.stringify(output, null, 2)}\n`);
console.log(`Wrote ${OUTPUT}`);
