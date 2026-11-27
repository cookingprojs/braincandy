import { archiveAdapter } from "./archive/adapter";
import { gutenbergAdapter } from "./gutenberg/adapter";
import type { SourceAdapter } from "./types";

/** Every content source. Discovery draws from them in turn. */
export const SOURCES: SourceAdapter[] = [gutenbergAdapter, archiveAdapter];

export function sourceFor(sourceId: string): SourceAdapter | null {
  return SOURCES.find((s) => s.id === sourceId) ?? null;
}
