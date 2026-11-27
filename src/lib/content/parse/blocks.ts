import type { BlockKind } from "../types";

export interface RawBlock {
  kind: BlockKind;
  text: string;
}

const HEADING_PATTERN =
  /^(?:(?:chapter|book|part|letter|stave|volume|canto|section)\s+(?:[ivxlcdm]+|\d+|[a-z-]+)\b.*|[ivxlcdm]{1,7}\.?|\d{1,3}\.?)$/i;
const SCENE_BREAK_PATTERN = /^(?:[*\u2022·~\-_=#]\s*){3,}$/;
const MAX_HEADING_LENGTH = 80;

/** Normalizes line endings, tabs, and non-breaking spaces. Words are not changed. */
export function normalizeText(raw: string): string {
  return raw
    .replace(/\r\n?/g, "\n")
    .replace(/\u00a0/g, " ")
    .replace(/\t/g, " ");
}

/** Joins the hard-wrapped lines of one paragraph into a single line. */
function joinLines(lines: string[]): string {
  return lines
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .join(" ")
    .replace(/ {2,}/g, " ");
}

function classify(text: string, lineCount: number): BlockKind {
  if (SCENE_BREAK_PATTERN.test(text)) return "break";
  const shortEnough = lineCount <= 2 && text.length <= MAX_HEADING_LENGTH;
  return shortEnough && HEADING_PATTERN.test(text) ? "heading" : "paragraph";
}

/** Splits plain text into paragraph, heading, and scene-break blocks. */
export function splitBlocks(raw: string): RawBlock[] {
  const blocks: RawBlock[] = [];
  for (const paragraph of normalizeText(raw).split(/\n\s*\n/)) {
    const lines = paragraph.split("\n").filter((line) => line.trim().length > 0);
    if (lines.length === 0) continue;
    const text = joinLines(lines);
    blocks.push({ kind: classify(text, lines.length), text });
  }
  return blocks;
}

export function countWords(items: ReadonlyArray<{ text: string }>): number {
  return items.reduce((sum, item) => sum + (item.text.match(/\S+/g)?.length ?? 0), 0);
}
