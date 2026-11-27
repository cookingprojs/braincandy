import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { parseCatalog } from "./catalog";
import { parseCsv } from "./csv";
import { formatAuthor } from "./format";
import { parseRightsRecord } from "./rdf";

describe("parseCsv", () => {
  it("handles quoted commas, quotes, and newlines", () => {
    expect(parseCsv('a,"b, c","d ""e""","f\ng"\n1,2,3,4')).toEqual([
      ["a", "b, c", 'd "e"', "f\ng"],
      ["1", "2", "3", "4"],
    ]);
  });

  it("round-trips any field values (property)", () => {
    const quote = (v: string) => `"${v.replace(/"/g, '""')}"`;
    fc.assert(
      fc.property(
        fc.array(fc.array(fc.string(), { minLength: 1, maxLength: 5 }), { minLength: 1, maxLength: 5 }),
        (rows) => {
          const csv = rows.map((r) => r.map(quote).join(",")).join("\n");
          expect(parseCsv(csv)).toEqual(rows);
        },
      ),
    );
  });
});

describe("formatAuthor", () => {
  it.each([
    ["Shelley, Mary Wollstonecraft, 1797-1851", "Mary Wollstonecraft Shelley"],
    ["Stoker, Bram, 1847-1912; Smith, John", "Bram Stoker"],
    ["Poe, Edgar Allan, 1809-1849", "Edgar Allan Poe"],
    ["Homer", "Homer"],
    ["Doyle, Arthur Conan, Sir, 1859-1930, author", "Sir Arthur Conan Doyle"],
    ["Baring-Gould, S. (Sabine), 1834-1924", "S. Baring-Gould"],
    ["Radcliffe, Ann Ward, 1764-1823 [Editor]", "Ann Ward Radcliffe"],
    ["", "Unknown author"],
  ])("formats %s", (input, expected) => {
    expect(formatAuthor(input)).toBe(expected);
  });
});

describe("parseCatalog", () => {
  it("keeps text entries and merges subjects with bookshelves", () => {
    const csv = [
      "Text#,Type,Issued,Title,Language,Authors,Subjects,LoCC,Bookshelves",
      '84,Text,1993-10-01,"Frankenstein; Or, The Modern Prometheus",en,"Shelley, Mary Wollstonecraft, 1797-1851","Horror tales; Monsters -- Fiction",PR,"Category: Gothic Fiction"',
      "99,Sound,2000-01-01,Audio,en,Someone,,,",
    ].join("\n");
    expect(parseCatalog(csv)).toEqual([
      {
        ebookNumber: 84,
        title: "Frankenstein; Or, The Modern Prometheus",
        author: "Mary Wollstonecraft Shelley",
        language: "en",
        subjects: ["Horror tales", "Monsters -- Fiction", "Gothic Fiction"],
      },
    ]);
  });
});

describe("parseRightsRecord", () => {
  it("reads rights, downloads, and summary", () => {
    const xml = `<pgterms:ebook><dcterms:rights>Public domain in the USA.</dcterms:rights>
      <pgterms:downloads rdf:datatype="x">1234</pgterms:downloads>
      <pgterms:marc520>A young scientist &amp; his creation.</pgterms:marc520></pgterms:ebook>`;
    expect(parseRightsRecord(xml)).toEqual({
      publicDomainUsa: true,
      downloads: 1234,
      summary: "A young scientist & his creation.",
    });
  });

  it("rejects books with other rights statements", () => {
    expect(
      parseRightsRecord("<dcterms:rights>Copyrighted. Read the copyright notice.</dcterms:rights>").publicDomainUsa,
    ).toBe(false);
  });
});

describe("full-text queries", () => {
  it("turns reader input into quoted prefix terms, ignoring operators and punctuation", async () => {
    const { ftsQuery } = await import("./index-store");
    expect(ftsQuery('Poe "raven" OR NEAR(*)')).toBe('"poe"* "raven"* "or"* "near"*');
    expect(ftsQuery("  !!  ")).toBeNull();
  });

  it("matches any theme tag on subjects", async () => {
    const { tagQuery } = await import("./index-store");
    expect(tagQuery(["ghost", "science fiction"])).toBe('subjects : ("ghost" OR "science fiction")');
  });
});
