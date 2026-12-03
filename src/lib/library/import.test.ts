import { describe, expect, it } from "vitest";
import { strToU8, zipSync } from "fflate";
import { htmlToText, importEpub, ImportError, importText } from "./import";

const para = (n: number) => `<p>${Array.from({ length: 50 }, (_, i) => `word${n}${i}`).join(" ")}.</p>`;

function epub(extra: Record<string, string> = {}) {
  return zipSync({
    mimetype: strToU8("application/epub+zip"),
    "META-INF/container.xml": strToU8(
      '<container><rootfiles><rootfile full-path="OEBPS/content.opf"/></rootfiles></container>',
    ),
    "OEBPS/content.opf":
      strToU8(`<package><metadata><dc:title>The Lantern &amp; the Fog</dc:title><dc:creator>A. Writer</dc:creator></metadata>
      <manifest><item id="cover" href="cover.xhtml"/><item id="c1" href="text/one.xhtml"/><item id="c2" href="text/two.xhtml"/></manifest>
      <spine><itemref idref="cover"/><itemref idref="c1"/><itemref idref="c2"/></spine></package>`),
    "OEBPS/cover.xhtml": strToU8("<html><body><p>Cover</p></body></html>"),
    "OEBPS/text/one.xhtml": strToU8(
      `<html><head><title>x</title></head><body><h1>Chapter One</h1>${para(1)}${para(2)}</body></html>`,
    ),
    "OEBPS/text/two.xhtml": strToU8(`<html><body><h2>Chapter Two</h2>${para(3)}</body></html>`),
    ...Object.fromEntries(Object.entries(extra).map(([k, v]) => [k, strToU8(v)])),
  });
}

describe("importing your own books", () => {
  it("reads an EPUB in its reading order, skipping the cover", () => {
    const book = importEpub(epub());
    expect(book.title).toBe("The Lantern & the Fog");
    expect(book.author).toBe("A. Writer");
    expect(book.chapters.map((c) => c.title)).toEqual(["Chapter One", "Chapter Two"]);
    expect(book.chapters[0]!.blocks.filter((b) => b.kind === "paragraph")).toHaveLength(2);
    expect(book.chapters[0]!.blocks[0]).toMatchObject({ kind: "heading", text: "Chapter One" });
  });

  it("refuses protected and broken files with a clear message", () => {
    expect(() => importEpub(epub({ "META-INF/encryption.xml": "<encryption/>" }))).toThrow(ImportError);
    expect(() => importEpub(new Uint8Array([1, 2, 3]))).toThrow("could not be opened");
  });

  it("turns HTML into paragraphs without tags or entities", () => {
    expect(htmlToText("<p>It was&nbsp;a <em>dark</em> night.</p><p>&#8220;Hello&#8221;</p>")).toBe(
      "It was a dark night.\n\n\u201cHello\u201d",
    );
  });

  it("imports plain text with a title from the file name", () => {
    const book = importText("my_own-story.txt", "CHAPTER I\n\nOnce upon a time.\n\nCHAPTER II\n\nThe end came.");
    expect(book.title).toBe("my own story");
    expect(book.chapters.length).toBeGreaterThanOrEqual(1);
    expect(() => importText("empty.txt", "   ")).toThrow(ImportError);
  });
});
