# Decision Log

Reversible engineering and product decisions, with the reason and how to undo each.

| Date | Decision | Reason | How to undo |
|------|----------|--------|-------------|
| 2026-11-20 | Project and repo name: BrainCandy (`braincandy`) | Product owner's choice, fits the Halloween trick-or-treat theme | Rename repo and package name |
| 2026-11-20 | Kiroween (Halloween) theme window: Dec 1 to Mar 31 (four months) | Product owner's rule: four months per holiday, starting Dec 1 for this one | Change dates in theme config |
| 2026-11-20 | Stack: Next.js, TypeScript, SQLite, Canvas/SVG stage | Free and MIT licensed, one codebase for web and API, simple to run locally | Swap persistence behind the repository layer |
| 2026-11-20 | First-run guide: bat drops brain candy, then a skeleton finger points "tap here" until tapped, with a small dismiss | No audio; dismiss avoids trapping users | Remove the dismiss or add opt-in audio |
| 2026-11-20 | Checkout is a labeled demo | No payment provider available, saves build time | Add a provider behind the payment interface |
| 2026-11-20 | Develop in a private GitHub repo with no license file. Add the MIT LICENSE and make the repo public before submission (target: at least 3 days before December 4) | Keeps the option to change course before release. Submission requires a public repo with an OSI license clearly visible | Make the repo public earlier, or add the license earlier |
| 2026-11-27 | Kiro setup: steering inclusion modes, three custom agents, three skills | Keeps rules enforced and review repeatable | Edit or delete files in `.kiro/agents` and `.kiro/skills` |
| 2026-11-27 | Browser checks use the project's Playwright tests, not a committed MCP config | Workspace `mcp.json` is write-protected in this environment; tests are reproducible for judges too | Add `.kiro/settings/mcp.json` with `@playwright/mcp` (Apache-2.0) |
| 2026-11-27 | AI covers use FLUX.1 schnell (Apache-2.0) through the Cloudflare Workers AI free tier, about 170 images per day, generated once per book and cached. A designed typographic cover shows until then | Free, commercial use allowed, enough daily quota for the catalog as it grows | Swap the provider behind the cover interface |
| 2026-11-27 | Covers: a daily job generates up to 160 text-free artworks per day for the whole catalog into a tagged, reusable cover library. Books reuse a relevant artwork or queue for their own. The cap leaves quota for urgent requests | Millions of books cannot each get a cover quickly. Reuse fills the catalog fast while new art keeps arriving | Change the cap, matching threshold, or queue order in config |
| 2026-11-27 | Book text is fetched live per book, never bulk-downloaded. Parsed text sits in a size-limited cache (300 books, least recently read dropped) | The catalog is millions of books; a copy would not scale and is not needed | Change `TEXT_CACHE_MAX_BOOKS` |
| 2026-11-27 | Every book passes three checks before it is shown: rights confirmed by the source, real readable English text, and (for scans) the opening mentions the title. Failures are recorded with the reason and never shown | Users must only see lawful, readable books that are what they say | Tune thresholds in `src/lib/content/quality.ts` |
| 2026-11-27 | Sources: Project Gutenberg (official PGLAF mirror) and the Internet Archive (library scans). Open Library is reached through the Internet Archive, which holds its books | Both allow automated access with polite rates; together they cover hundreds of thousands of books | Add or remove adapters in `src/lib/sources/registry.ts` |
| 2026-11-27 | Internet Archive books require the Archive's own NOT_IN_COPYRIGHT status and publication before the US cutoff (1930 in 2026). Uploader licence fields are ignored | Uploader fields are self-declared; a modern comic was marked public domain | Change the query in `src/lib/sources/archive/adapter.ts` |
| 2026-11-27 | Standard Ebooks is not used as a live source | Their book feeds are reserved for paying supporters; scraping around that goes against their stated wishes | Add an adapter if the project becomes a supporter |
| 2026-11-27 | Wikisource deferred until after the core reading experience | Each text needs its own licence check; deadline is December 4 | Add an adapter later |
| 2026-11-27 | The Gutenberg catalog index (metadata only, about 78,500 books) is stored in the database and refreshed daily, instead of downloaded on every server start | The compressed file is 5.6 MB and slow from some networks | Query the CSV directly |
| 2026-11-27 | A small pool of verified books is kept ready ahead of readers and topped up in the background, drawing from every source in turn | Readers never wait for a check, and the feed mixes libraries | Change the target in the warm script and feed |
| 2026-11-27 | TypeScript pinned to 6.0.3 instead of 7.0 | 7.0 is a new native rewrite; Next.js tooling expects the JavaScript API | Upgrade when Next.js supports 7 |
| 2026-11-27 | Added `tsx` (MIT) to run TypeScript scripts, Prettier (MIT) for formatting | Node's built-in TypeScript runner does not resolve the `@/` import paths | Remove if Node adds path support |
| 2026-11-27 | Quality gate runs on the agent Stop event, not on file save | Kiro Web runs only five hook events and file save is not one of them | Add a file-save hook in the IDE |
