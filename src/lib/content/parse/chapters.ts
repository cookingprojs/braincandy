import type { Chapter } from "../types";
import { countWords, splitBlocks, type RawBlock } from "./blocks";
import { isPageFurniture } from "./furniture";

/** Text without headings is split into parts of this many blocks. */
const SECTION_SIZE = 40;
/** Chapters shorter than this are treated as contents entries and folded forward. */
const MIN_CHAPTER_WORDS = 60;

interface Group {
  title: string;
  items: RawBlock[];
}

function groupByHeadings(blocks: RawBlock[]): Group[] {
  const groups: Group[] = [];
  let current: Group = { title: "Opening", items: [] };
  for (const block of blocks) {
    if (block.kind === "heading") {
      if (current.items.length > 0) groups.push(current);
      current = { title: block.text, items: [block] };
    } else {
      current.items.push(block);
    }
  }
  if (current.items.length > 0) groups.push(current);
  return groups;
}

/** Folds groups too small to be chapters into the next one, so no text is lost. */
function foldSmallGroups(groups: Group[]): Group[] {
  const merged: Group[] = [];
  let carry: RawBlock[] = [];
  for (const group of groups) {
    const items = [...carry, ...group.items];
    if (countWords(group.items) < MIN_CHAPTER_WORDS) {
      carry = items;
      continue;
    }
    merged.push({ title: group.title, items });
    carry = [];
  }
  if (carry.length > 0) {
    const last = merged.at(-1);
    if (last) last.items.push(...carry);
    else merged.push({ title: "Opening", items: carry });
  }
  return merged;
}

function splitIntoParts(items: RawBlock[]): Group[] {
  const parts: Group[] = [];
  for (let start = 0; start < items.length; start += SECTION_SIZE) {
    parts.push({ title: `Part ${parts.length + 1}`, items: items.slice(start, start + SECTION_SIZE) });
  }
  return parts;
}

function toChapter(group: Group, index: number): Chapter {
  return {
    index,
    title: group.title,
    blocks: group.items.map((item, i) => ({ index: i, kind: item.kind, text: item.text })),
  };
}

/**
 * Parses any plain text into chapters. Works for every book and every kind of written
 * content: headings start chapters, and text without headings is split into parts.
 */
export function parseChapters(raw: string): Chapter[] {
  // Scan page furniture (running headers, page numbers, specks) is not the book's words.
  const blocks = splitBlocks(raw).filter((b) => b.kind !== "paragraph" || !isPageFurniture(b.text));
  const groups = foldSmallGroups(groupByHeadings(blocks));
  const only = groups[0];
  if (groups.length === 1 && only && only.items.length > SECTION_SIZE * 1.5) {
    return splitIntoParts(only.items).map(toChapter);
  }
  return groups.map(toChapter);
}
