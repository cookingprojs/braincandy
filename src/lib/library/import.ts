import { strFromU8, unzipSync } from "fflate";
import { splitBlocks } from "@/lib/content/parse/blocks";
import { parseChapters } from "@/lib/content/parse/chapters";
import type { Chapter } from "@/lib/content/types";

/**
 * Importing a book the reader already owns: plain text or EPUB. Everything happens on the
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
  return {
    title:
      fileName
        .replace(/\.[^.]+$/, "")
        .replace(/[_-]+/g, " ")
        .trim() || "Untitled",
    author: "",
    chapters,
  };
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

/** Imports a file the reader picked, by its type. */
export async function importFile(file: File): Promise<ImportedBook> {
  if (file.size > MAX_IMPORT_BYTES) throw new ImportError("This file is larger than 30 MB.");
  const name = file.name.toLowerCase();
  if (name.endsWith(".epub")) return importEpub(new Uint8Array(await file.arrayBuffer()));
  if (name.endsWith(".txt") || file.type.startsWith("text/")) return importText(file.name, await file.text());
  throw new ImportError("Choose a plain text (.txt) or EPUB (.epub) file.");
}
