/**
 * Fills the pool of verified books for the active theme, so the first visitors see a full
 * feed. It checks rights and text quality for each book; it does not store a library copy.
 *
 * Run with: npm run warm
 * Environment: WARM_TARGET (default 40) verified books per theme; THEME to warm one theme
 * (default: every theme).
 */
import { topUpPool } from "@/lib/catalog/service";
import { listReady } from "@/lib/catalog/store";
import { refreshGutenbergIndex } from "@/lib/sources/gutenberg/adapter";
import { indexIsStale } from "@/lib/sources/gutenberg/index-store";
import { ALL_THEMES, themeById } from "@/lib/themes/themes";

const TARGET = Number(process.env.WARM_TARGET ?? 40);

async function main(): Promise<void> {
  if (await indexIsStale()) {
    console.log("Refreshing the Project Gutenberg catalog index...");
    console.log(`  ${await refreshGutenbergIndex()} entries`);
  }
  const one = process.env.THEME ? themeById(process.env.THEME) : null;
  if (process.env.THEME && !one) throw new Error(`Unknown theme ${process.env.THEME}`);
  for (const theme of one ? [one] : ALL_THEMES) {
    console.log(`Warming the ${theme.name} pool to ${TARGET} verified books...`);
    const ready = await topUpPool(theme.id, theme.recommendationTags, TARGET, TARGET * 3, { allowSlowSetup: true });
    const books = await listReady({ themeId: theme.id, limit: TARGET });
    for (const book of books) console.log(`  ${book.source.padEnd(9)} ${book.title} by ${book.author}`);
    console.log(`${ready} books ready for ${theme.name}.`);
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
