# Design: BrainCandy Core

Requirements: `requirements.md`. Rules: `.kiro/steering/main-rules.md`.

## Overview

One Next.js (App Router, TypeScript) application. Server code handles content ingestion, the database, and APIs. Client code handles reading, the stage, and audio. Each media layer is a separate module behind a small interface. Every layer can be switched off without affecting reading.

```
Content sources ──► Ingestion ──► Book model (chapters, blocks)
                                        │
                                        ▼
                     Scene engine (deterministic, explainable)
                                        │  SceneTimeline: scene per block + reasons
                                        ▼
 Reader (page | scroll) ◄── ReadingPosition (highlight index) ──► Narration, AutoScroll
        │                                     │
        ▼                                     ▼
   Stage layout ◄────── Atmosphere layer, Performance layer, Ambient/ASMR player
```

## Modules

| Path | Responsibility |
|------|----------------|
| `src/lib/content/` | Book model, parser (blocks, chapters, sentences), quality check, spoiler-safe descriptions. Content-agnostic: any plain text works. |
| `src/lib/sources/` | One adapter per library behind `SourceAdapter` (discover, verify rights, fetch text), plus the polite HTTP client. `gutenberg/` and `archive/` today. |
| `src/lib/catalog/` | Catalog records and check results (`store`), the size-limited text cache, and the service that prepares books live and keeps a verified pool ahead of readers. |
| `src/lib/scene/` | Lexicon, block scoring, timeline with hysteresis and reasons, mapping to atmosphere, sound texture, performance, and format. Pure functions. |
| `src/lib/reading/` | Reading position, shared speed model for highlight, auto-scroll, and narration, progress storage. |
| `src/lib/recommend/` | Ranking by theme, genre, mood, likes, saves; diversity and duplicate collapsing. |
| `src/lib/themes/` | Holiday theme registry with four-month windows. |
| `src/lib/db/` | libSQL client and schema. |
| `src/lib/commerce/` | Price breakdown, print-run aggregation and cost split, payment provider interface with the demo provider. |
| `src/lib/covers/` | Cover style guide, prompt builder, provider interface, cover library and matching, daily job. |
| `src/components/reader/` | Reader shell, page mode, scroll mode, toolbar, settings, presets. |
| `src/components/stage/` | Atmosphere canvas, SVG performance theatre, signature accents. |
| `src/components/audio/` | Ambient engine (Web Audio), narration (Web Speech API). |
| `src/components/discover/` | Trailer feed, trailer player, comment threads. |

## Key decisions

- **Catalog and live fetching.** Each library is an adapter. Discovery finds candidates; each candidate is checked once (rights from the source's own record, readable English text, title match for scans) and the result is stored. Text is fetched live on first use, parsed, and kept in a size-limited cache; nothing is bulk-downloaded. A small pool of verified books is kept ahead of readers and topped up in the background, so no reader waits on a check. The client prefetches the first chapter of the next book in the feed so opening it is instant.
- **Scene engine.** A weighted lexicon maps words and phrases to signals (environment, weather, time, mood, action). Each block gets scores. A sliding window and hysteresis pick the current scene, so the stage does not flicker. Every decision records matched terms. The same code runs for every text, with no per-book configuration.
- **Reading position.** A single `blockIndex` plus `sentenceIndex` drives highlight, scene lookup, auto-scroll, and narration. The speed setting is words per minute. Silent reading advances the highlight at that speed, narration advances it from speech boundary events, and manual scrolling sets it.
- **Sound.** Ambient and ASMR textures are synthesized in the browser with the Web Audio API: filtered noise for rain, wind, and ocean, crackle bursts for fire, and synthesized crickets and birds. This is original, MIT-licensed, and has nothing to download. The texture follows the scene with slow crossfades. Nothing plays until the user turns sound on.
- **Visuals.** Atmospheres are drawn on a canvas behind and around the text column with gradual emergence (opacity and density ramp over about 8 seconds). Performances are original SVG stick figures. Placement uses reserved stage regions: the text column narrows or a stage gap opens between blocks, so figures never overlap text. Format (still, loop, short) comes from the scene mapping. The signature is one small colored accent per performance.
- **Trailers.** The trailer model accepts an author or community video URL. For public-domain books the project generates a motion trailer: title cards, the book's own detected opening atmosphere, and a short opening excerpt. It is labeled "Trailer by BrainCandy".
- **Users.** No accounts. An anonymous ID in a cookie identifies likes, comments, interest, and demo orders. Reading progress and preferences live in localStorage.
- **Database.** libSQL. Local development uses a file. Production uses a hosted libSQL database set by environment variables.
- **Commerce.** Authors keep 100% of their price. Buyer price = author price + print cost share + shipping share. The demo provider records orders without taking money and is labeled on screen.

## Trailers (R20)

```
opening (first story chapters, about 4,000 words) ──► whole sentences ──► role scores
  hook: strangeness, contrast, stakes; a specific subject; 40 to 150 characters
  world: scene-engine atmosphere score
  who: the most named character (or the narrator's "I") in a describing sentence
  complication: conflict and danger words, after the hook
  tension: short sentences (under about 80 characters) with tension words
  question: a question the text itself asks
beats in guide order (at most 7, each sentence once) ──► stored trailer (version 3)
trailer API adds, per request: "Readers say" (most-liked spoiler-free comment) and Popular
```

- **Pure and explainable.** `src/lib/trailers/beats.ts` is a pure function from blocks to beats. Each role is a small weighted word list plus length rules, the same for every book. Tests check order, exact quoting, and that nothing past the opening is used.
- **Timing.** Each beat stays on screen for a reading time from its length (short tension lines cut faster). A trailer runs about 25 to 35 seconds.
- **Readers say and Popular.** Read at request time with one indexed query on `comments(book_id)` and the book row, so they stay current; the trailer response is cached for an hour at the edge. Popular uses the library's own numbers: Project Gutenberg downloads in the last 30 days (20,000 or more), or Internet Archive downloads in total (50,000 or more).
- **Later.** When the Workers AI token is set, an AI writer may add framing lines from the opening only, within a daily budget, cached per book.

## Perform mode (R4b)

Perform is a third reading view behind the same `ReaderViewHandle` as scroll and page mode, so the reader shell, saved position, bookmarks, and settings work unchanged.

```
chapters ──► passages (pure: paragraph or run of whole sentences, keeps sentence ids)
         └─► scene timeline per chapter (buildTimeline with the previous chapter's end as lead)
reading position + pace ──► current passage ──► scene for its block ──► stage plan
stage plan (pure: screen size, passage length, performance) ──► text box, figure box, accent spot (never overlapping)
Stage = SceneBackdrop + Atmosphere + StickFigures + passage text + curtains
Sound = ambient engine following the scene texture, off until turned on
```

- **Passages.** `src/lib/perform/passages.ts` splits a chapter into passages: a paragraph, or consecutive whole sentences up to about 60 words. Joining a chapter's passages gives back its paragraphs exactly (property test). Headings become title cards.
- **Position and pace.** The view-free reading position (chapter, block, sentence) and pace are shared with follow-along. Perform advances by passage; the position is the passage's first sentence, so switching to scroll or pages lands on the same paragraph.
- **Scene lookup.** `sceneAt(chapter, block)` reads a timeline built once per loaded chapter. The previous chapter's final blocks are the lead, so the scene carries across chapter breaks.
- **Stage planner.** `src/lib/perform/plan.ts` is a pure function that returns boxes for the text and for the figures from the screen size, the passage length, and the scene's performance. Phones stack text above the stage floor; wide screens place text beside or above the figures. A property test checks the boxes never overlap and stay on screen.
- **Opening.** Curtains are CSS layers that slide apart (fade with reduced motion). The title card holds for a few seconds, then the first passage appears after the passage pause. Skip intro opens the book's story start (`startIndex` from the chapter API).
- **Layers.** Figures, atmosphere, and sound each have a switch, stored with the reader settings. The atmosphere layer and sound engine are shared with scroll and page mode, where they stay behind the text.
- **Cost.** Runs in the browser. It uses the same cached chapter requests as the other modes and no database reads or writes.

## Testing

- Vitest unit tests: parser, cleaner, scene engine, recommender, theme windows, cost split.
- fast-check property tests: parser never alters words (concatenated blocks equal normalized input), the scene engine always returns reasons, the cost split always sums to the total.
- Playwright smoke test: open feed, open a book, read in both modes, toggle layers.
