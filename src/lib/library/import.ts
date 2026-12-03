import { strFromU8, unzipSync } from "fflate";
import { splitBlocks } from "@/lib/content/parse/blocks";
import { parseChapters } from "@/lib/content/parse/chapters";
import type { Chapter } from "@/lib/content/types";

/**
 * Importing a book or document the reader already owns: PDF, EPUB, Word (.docx), plain
 * text, Markdown, or HTML. Everything happens on the
 * reader's device; the file is never uploaded. The result is the same chapter model as the
 * catalog's books, so every reading mode and the scene engine work on it unchanged.
 */
export interface ImportedBook {
  title: string;
  author: string;
  chapters: Chapter[];
}

/** Very large files are refused, so a phone never runs out of memory or storage. */
export const MAX_IMPORT_BYTES = 30 * 1024 * 1024;
/** Spine documents with fewer words than this (cover, contents, copyright) are not chapters. */
const MIN_CHAPTER_WORDS = 40;

export class ImportError extends Error {}

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

function decodeEntities(text: string): string {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, code: string) => {
    if (code[0] === "#") {
      const n = code[1]?.toLowerCase() === "x" ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return Number.isFinite(n) ? String.fromCodePoint(n) : whole;
    }
    return ENTITIES[code.toLowerCase()] ?? whole;
  });
}

/** The readable text of an (X)HTML document, with a blank line between paragraphs. */
export function htmlToText(html: string): string {
  const body = html
    .replace(/<head[\s\S]*?<\/head>/gi, "")
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|h[1-6]|li|blockquote|section|tr)>/gi, "\n\n")
    .replace(/<[^>]+>/g, "");
  return decodeEntities(body)
    .split("\n")
    .map((line) => line.replace(/[ \t\u00a0]+/g, " ").trim())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function firstMatch(text: string, pattern: RegExp): string {
  const m = pattern.exec(text);
  return m?.[1] ? decodeEntities(m[1].replace(/<[^>]+>/g, "")).trim() : "";
}

/** Imports a plain-text book. The title comes from the file name unless the text begins with one. */
export function importText(fileName: string, text: string): ImportedBook {
  const chapters = parseChapters(text);
  if (chapters.length === 0 || chapters.every((c) => c.blocks.length === 0))
    throw new ImportError("This file has no readable text.");
  return { title: titleFromName(fileName), author: "", chapters };
}

/** Imports an EPUB: reads its package file for the title, author, and reading order. */
export function importEpub(bytes: Uint8Array): ImportedBook {
  let files: Record<string, Uint8Array>;
  try {
    files = unzipSync(bytes);
  } catch {
    throw new ImportError("This EPUB file could not be opened.");
  }
  const read = (path: string) => (files[path] ? strFromU8(files[path]!) : null);
  const container = read("META-INF/container.xml");
  const opfPath = container ? firstMatch(container, /full-path="([^"]+)"/i) : "";
  const opf = opfPath ? read(opfPath) : null;
  if (!opf) throw new ImportError("This EPUB file is missing its table of contents.");
  // Store-encrypted (DRM) books hold scrambled text that only the store's own app can read.
  if (files["META-INF/encryption.xml"])
    throw new ImportError(
      "This EPUB is encrypted by the store it came from, so its text cannot be read here. Use a DRM-free copy of your book.",
    );

  const base = opfPath.includes("/") ? opfPath.slice(0, opfPath.lastIndexOf("/") + 1) : "";
  const manifest = new Map<string, string>();
  for (const item of opf.matchAll(/<item\b[^>]*>/gi)) {
    const id = /\bid="([^"]+)"/i.exec(item[0])?.[1];
    const href = /\bhref="([^"]+)"/i.exec(item[0])?.[1];
    if (id && href) manifest.set(id, decodeURIComponent(href));
  }
  const spine = [...opf.matchAll(/<itemref\b[^>]*\bidref="([^"]+)"/gi)].map((m) => m[1]!);

  const chapters: Chapter[] = [];
  for (const idref of spine) {
    const href = manifest.get(idref);
    const html = href ? read(base + href) : null;
    if (!html) continue;
    const text = htmlToText(html);
    const blocks = splitBlocks(text);
    const words = blocks.reduce((n, b) => n + b.text.split(/\s+/).length, 0);
    if (words < MIN_CHAPTER_WORDS && spine.length > 1) continue;
    const heading =
      firstMatch(html, /<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/i) || firstMatch(html, /<title>([\s\S]*?)<\/title>/i);
    chapters.push({
      index: chapters.length,
      title: heading || `Part ${chapters.length + 1}`,
      // The document's own heading is a heading, even when it is not "Chapter 1".
      blocks: blocks.map((b, i) => ({
        index: i,
        kind: heading && b.text === heading ? "heading" : b.kind,
        text: b.text,
      })),
    });
  }
  if (chapters.length === 0) throw new ImportError("This EPUB has no readable text.");
  return {
    title: firstMatch(opf, /<dc:title[^>]*>([\s\S]*?)<\/dc:title>/i) || "Untitled",
    author: firstMatch(opf, /<dc:creator[^>]*>([\s\S]*?)<\/dc:creator>/i),
    chapters,
  };
}

const titleFromName = (fileName: string) =>
  fileName
    .replace(/\.[^.]+$/, "")
    .replace(/[_-]+/g, " ")
    .trim() || "Untitled";

/** Imports a Word document (.docx): its paragraphs, with Heading 1 and Title paragraphs starting chapters. */
export function importDocx(fileName: string, bytes: Uint8Array): ImportedBook {
  let files: Record<string, Uint8Array>;
  try {
    files = unzipSync(bytes);
  } catch {
    throw new ImportError("This Word document could not be opened.");
  }
  const xml = files["word/document.xml"] ? strFromU8(files["word/document.xml"]!) : "";
  if (!xml) throw new ImportError("This Word document has no readable text.");
  const core = files["docProps/core.xml"] ? strFromU8(files["docProps/core.xml"]!) : "";
  const paragraphs: Array<{ text: string; heading: boolean }> = [];
  for (const p of xml.matchAll(/<w:p[\s>][\s\S]*?<\/w:p>/g)) {
    const body = p[0].replace(/<w:tab\/>/g, " ").replace(/<w:br\/>/g, "\n");
    const text = decodeEntities(
      [...body.matchAll(/<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>/g)].map((t) => t[1]).join(""),
    ).trim();
    if (!text) continue;
    const style = /<w:pStyle w:val="([^"]+)"/.exec(p[0])?.[1] ?? "";
    paragraphs.push({ text, heading: /^(Heading1|Title|heading 1)$/i.test(style) });
  }
  if (paragraphs.length === 0) throw new ImportError("This Word document has no readable text.");
  // Headings get their own "Chapter" line, so the chapter parser starts a chapter there.
  const text = paragraphs.map((p) => p.text).join("\n\n");
  const book = importText(fileName, text);
  const headed = paragraphs.filter((p) => p.heading).length;
  if (headed >= 2) {
    const chapters: Chapter[] = [];
    let current: { title: string; texts: string[] } | null = null;
    const flush = () => {
      if (!current || current.texts.length === 0) return;
      const blocks = splitBlocks(current.texts.join("\n\n"));
      const heading = current.title === "Opening" ? [] : [{ kind: "heading" as const, text: current.title }];
      chapters.push({
        index: chapters.length,
        title: current.title,
        blocks: [...heading, ...blocks].map((b, i) => ({ index: i, kind: b.kind, text: b.text })),
      });
    };
    for (const p of paragraphs) {
      if (p.heading) {
        flush();
        current = { title: p.text, texts: [] };
      } else (current ??= { title: "Opening", texts: [] }).texts.push(p.text);
    }
    flush();
    if (chapters.length) book.chapters = chapters;
  }
  book.title = firstMatch(core, /<dc:title>([\s\S]*?)<\/dc:title>/) || book.title;
  book.author = firstMatch(core, /<dc:creator>([\s\S]*?)<\/dc:creator>/);
  return book;
}

/** The PDF reader, pdf.js (Apache-2.0), loaded from jsDelivr only when a PDF is opened. */
const PDFJS = "https://cdn.jsdelivr.net/npm/pdfjs-dist@6.5.438/build";

interface PdfTextItem {
  str: string;
  hasEOL?: boolean;
  transform: number[];
  height: number;
}

/**
 * Imports a PDF: the text of each page, with lines joined into paragraphs (a paragraph ends
 * where the gap to the next line is clearly larger than the line spacing). Page numbers and
 * running headers that repeat on most pages are left out. Scanned PDFs (pictures of pages)
 * have no text to read.
 */
export async function importPdf(fileName: string, bytes: Uint8Array): Promise<ImportedBook> {
  type PdfJs = {
    GlobalWorkerOptions: { workerSrc: string };
    getDocument(src: { data: Uint8Array }): {
      promise: Promise<{
        numPages: number;
        getPage(n: number): Promise<{ getTextContent(): Promise<{ items: PdfTextItem[] }> }>;
        getMetadata(): Promise<{ info?: { Title?: string; Author?: string } }>;
      }>;
    };
  };
  let pdfjs: PdfJs;
  try {
    pdfjs = (await import(/* webpackIgnore: true */ `${PDFJS}/pdf.min.mjs`)) as PdfJs;
  } catch {
    throw new ImportError("PDF files need a connection the first time. Check your connection and try again.");
  }
  pdfjs.GlobalWorkerOptions.workerSrc = `${PDFJS}/pdf.worker.min.mjs`;
  let doc;
  try {
    doc = await pdfjs.getDocument({ data: bytes }).promise;
  } catch {
    throw new ImportError("This PDF could not be opened. If it has a password, remove it and try again.");
  }
  const pages: string[][] = [];
  for (let n = 1; n <= doc.numPages; n++) {
    const { items } = await (await doc.getPage(n)).getTextContent();
    // Lines, top to bottom, with their height and position.
    const lines: Array<{ text: string; y: number; h: number }> = [];
    let line = { text: "", y: NaN, h: 0 };
    for (const item of items) {
      const y = item.transform[5] ?? 0;
      if (line.text && Math.abs(y - line.y) > Math.max(2, item.height * 0.5)) {
        lines.push(line);
        line = { text: "", y, h: 0 };
      }
      if (Number.isNaN(line.y)) line.y = y;
      line.text += item.str;
      line.h = Math.max(line.h, item.height);
      if (item.hasEOL) {
        lines.push(line);
        line = { text: "", y: NaN, h: 0 };
      }
    }
    if (line.text) lines.push(line);
    const kept = lines.map((l) => ({ ...l, text: l.text.replace(/\s+/g, " ").trim() })).filter((l) => l.text);
    const paragraphs: string[] = [];
    let current = "";
    kept.forEach((l, i) => {
      const prev = kept[i - 1];
      const gap = prev ? prev.y - l.y : 0;
      // A new paragraph: a wider gap, a new column or page part, or a change of size (a heading).
      const resized = prev ? Math.abs(l.h - prev.h) > Math.min(l.h, prev.h) * 0.2 : false;
      const breakHere = prev && (gap > Math.max(prev.h, l.h) * 1.7 || gap < 0 || resized);
      if (breakHere && current) {
        paragraphs.push(current);
        current = "";
      }
      // A word broken across lines with a hyphen joins up again.
      current = current.endsWith("-") ? current.slice(0, -1) + l.text : current ? `${current} ${l.text}` : l.text;
    });
    if (current) paragraphs.push(current);
    pages.push(paragraphs);
  }
  // Lines that repeat at the top or bottom of most pages (page numbers, running titles).
  const edgeCount = new Map<string, number>();
  const edgeKey = (t: string) => t.replace(/\d+/g, "#").toLowerCase();
  for (const page of pages)
    for (const t of new Set([page[0], page.at(-1)].filter(Boolean) as string[]))
      edgeCount.set(edgeKey(t), (edgeCount.get(edgeKey(t)) ?? 0) + 1);
  const repeated = (t: string) =>
    t.length < 80 && ((edgeCount.get(edgeKey(t)) ?? 0) > Math.max(2, pages.length * 0.4) || /^\d{1,4}$/.test(t));
  const text = pages
    .map((page) => page.filter((t, i) => !((i === 0 || i === page.length - 1) && repeated(t))).join("\n\n"))
    .join("\n\n");
  if (text.replace(/\s/g, "").length < 40)
    throw new ImportError(
      "This PDF is made of pictures of pages, so it has no text to read. Try a PDF with selectable text, or an EPUB.",
    );
  const book = importText(fileName, text);
  const meta = await doc.getMetadata().catch(() => ({ info: undefined }));
  const info = meta.info ?? {};
  if (info.Title?.trim()) book.title = info.Title.trim();
  if (info.Author?.trim()) book.author = info.Author.trim();
  return book;
}

/** The kinds of files that can be opened, for the reader. */
export const IMPORT_KINDS = "PDF, EPUB, Word (.docx), plain text, Markdown, or HTML";

/** Imports a file the reader picked, by its type. */
export async function importFile(file: File): Promise<ImportedBook> {
  if (file.size > MAX_IMPORT_BYTES) throw new ImportError("This file is larger than 30 MB.");
  const name = file.name.toLowerCase();
  const ext = name.includes(".") ? name.slice(name.lastIndexOf(".")) : "";
  const bytes = async () => new Uint8Array(await file.arrayBuffer());
  if (ext === ".epub" || file.type === "application/epub+zip") return importEpub(await bytes());
  if (ext === ".pdf" || file.type === "application/pdf") return importPdf(file.name, await bytes());
  if (ext === ".docx" || file.type.includes("wordprocessingml")) return importDocx(file.name, await bytes());
  if (ext === ".html" || ext === ".htm" || ext === ".xhtml" || file.type === "text/html")
    return importText(file.name, htmlToText(await file.text()));
  if (ext === ".md" || ext === ".markdown")
    return importText(
      file.name,
      (await file.text())
        .replace(/^#{1,6}\s+/gm, "")
        .replace(/[*_`]{1,3}([^*_`]+)[*_`]{1,3}/g, "$1")
        .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1"),
    );
  if (ext === ".doc")
    throw new ImportError("Older Word files (.doc) cannot be opened. Save it as .docx or PDF and try again.");
  if ([".txt", ".text", ""].includes(ext) || file.type.startsWith("text/")) {
    const text = await file.text();
    // A file that is not text at all shows up as many replacement characters.
    if ((text.slice(0, 5000).match(/\uFFFD/g) ?? []).length > 20)
      throw new ImportError(`This file cannot be read as a book. Choose a ${IMPORT_KINDS} file.`);
    return importText(file.name, text);
  }
  throw new ImportError(`This kind of file cannot be read as a book. Choose a ${IMPORT_KINDS} file.`);
}
