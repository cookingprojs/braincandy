# BrainCandy

**Brain candy, not brain rot.** A go-to candy for low attention spans to read books: BrainCandy. BrainCandy uses the habits people already have with feeds (trailers that autoplay, endless discovery, sound and motion) to pull them into books instead. It is a free, open-source reading platform built for Kiroween 2026 in the Frankenstein category.

Inspired by [Books for Treats](https://booksfortreats.org/), who give children books instead of candy at Halloween: "Feed kids' minds, not their cavities. Give them brain candy."

Live demo: **https://braincandy-nine.vercel.app**

## What it does

BrainCandy stitches together the parts of apps people love into one place for reading:

| Inspiration              | In BrainCandy                                                                    |
| ------------------------ | -------------------------------------------------------------------------------- |
| TikTok                   | A vertical swipe feed of book trailers on phones, with autoplay and auto-advance |
| Netflix                  | A desktop home with a featured hero, sideways shelf rows, and an endless grid    |
| Threads                  | Comment threads on every trailer: one reply level, spoiler labels, reports       |
| Goodreads                | Saves, a Library with "Continue reading", bookmarks                              |
| Kindle                   | Scroll and page reading modes that share one reading position                    |
| Audible / Spotify        | Follow-along highlighting and scene sound that follows the story                 |
| Theatre and old cartoons | **Candy**, the theatrical page: the book on a stage, performed                   |

### Discover

- Generated trailers for every public-domain book: an illustrated scene for the opening setting, stick figures acting out what the opening describes, and the book's own opening lines cut like a film trailer (an intriguing first line, the world, who we follow, the trouble, short tense lines, an open question), then the title and author, a Popular mark for widely read books, and what readers say. Tap to pause; no visible play button. A speaker button adds the scene's sound and music in the trailer's genre, with the BrainCandy sting on the title card.
- Kiroween look: every icon carries a small Halloween detail (eyes in the search lens, a stitched heart, pumpkins, bats, slime drips). Everyday keeps plain icons.
- A kids' shelf in both looks ("Spooky stories for kids" at Kiroween, "For kids" otherwise), from books written for children.
- Phone: vertical swipe feed, with a header switch to the Netflix-style home and back. Desktop: Netflix-style home. Search by title or author across the catalog.
- Likes, threaded comments with spoiler blur, sharing, saving.

### Read

- **Scroll** and **Pages** modes (two-page spread on wide screens), with one shared reading position, bookmarks, a Contents panel, reading themes, text and spacing settings, and full screen.
- **Follow along**: the current sentence is highlighted and moves on at your words-per-minute pace while the page scrolls or turns by itself.
- **Scene sound and music** in every mode: real recordings of rain on glass, a storm, wind, forest birds, ocean waves, night crickets, a crackling fire, chosen by the scene engine, plus a score: an original "ta-dum" sting as the Candy curtains part, music that follows the mood of each passage (Kevin MacLeod, CC BY 4.0) with silences at scene breaks, rare cues where the story turns, a closing score at the end of the book, and music that steps back under narration. Music, sounds, and narration have separate volumes, and nothing plays until you turn sound on.
- **Your own books**: add a plain-text or EPUB file you own and read it in every mode, including Candy. It stays on your device. Add one from the button under the featured trailer or the card in the phone feed. You can attach the audiobook you own to it, and link a playlist to any book (Spotify, Apple Music, YouTube, SoundCloud, or any link) to play while you read.
- **Offline and installable**: install BrainCandy as an app, download books from their Contents panel, and read (or listen) without a connection.
- **Translation** on your device: one tap shows each paragraph in your language under the original. Chrome and Edge on computers use their built-in translator; phones download a translation model once (about 110 MB per language, after asking) that then works offline. The paragraph on screen is translated first and the next ones are ready before you reach them.
- **Trick or Treat**: treats for reading that start easy and grow, eight levels up to the Candy Crown (a crown next to your name in comments), and a shareable profile. Treats are never taken away.
- **Narration** with the device's own voices: Listen reads aloud while the highlight follows the voice.

### Candy, the theatrical page

- Red velvet curtains part, a title card holds, and the book appears one passage at a time at your reading speed. Passages are sized so none ever needs scrolling.
- A **scene engine** reads every passage and a **stage director** decides how to shoot it, using the whole screen. A fall from a precipice drops from the top of the stage. Riders cross by carriage, horse, sledge, ship, train, or balloon, entering at one corner and fading out at the other. A giant towers over an ordinary figure.
- Jointed stick figures with 23 actions (writing, reading, kneeling, embracing, sailing, sleeping, dancing, and more) and 8 emotions shown in face and posture. Cartoon marks make it readable at a glance: speech bubbles, hearts, sweat drops, steam, sparkles, "!" and "?", dust, smoke, speed lines.
- A living atmosphere emerges gradually: stars come out one by one, the moon rises, rain builds, mist drifts in.
- No buttons on stage: tap to pause, swipe for the next passage, drag up or down on the left (brightness or speed) or right (volume).

The words of the book are never changed, restyled, or animated by meaning. Candy only chooses which passage is on screen and when.

## How it works

```
Public-domain libraries ──► Ingestion (rights check, readability, title match) ──► Book model
                                                                                     │
                                         Scene engine (deterministic, explainable) ◄─┘
                                         lexicon → block scores → timeline with hysteresis
                                                     │
            ┌────────────────────────────────────────┼────────────────────────────────┐
            ▼                                        ▼                                ▼
   Trailers (hook, backdrop, cast)      Reader: scroll · pages · Candy       Scene sound (Web Audio)
                                        one reading position for all         textures + foley
                                                     │
                                        Candy: passages → stage director → stage planner
                                        → jointed figures, vehicles, cartoon cues, atmosphere
```

- **Content.** Books come live from Project Gutenberg (PGLAF mirror) and the Internet Archive. Every book is checked once for rights (from the source's own record), readable English text, and a title match, then cached in a size-limited text cache. Nothing is bulk-downloaded.
- **Scene engine** (`src/lib/scene/`). A weighted lexicon maps words to signals (place, weather, time, mood, action, vehicle, size, height, cues). A timeline with hysteresis keeps the setting stable, and every choice records the words it came from. The same code runs on any text, with no per-book rules.
- **Stage director** (`src/lib/perform/`). Pure functions turn each passage into a shot (blocking, vehicle, cast sizes, cues, sound). The stage planner places text and cast so they never overlap. Both are property-tested.
- **Reader** (`src/components/reader/`). Scroll, page, and Candy views implement one small interface (`readerView.ts`), so the shell, saved position, bookmarks, and settings work unchanged across modes.
- **Free forever.** Vercel Hobby and the Turso free plan, with daily budgets, rate limits, full-text indexes instead of table scans, and caching (`src/lib/usage/`, `.kiro/steering/free-tier-guardrails.md`).

## Run it locally

Requirements: Node.js 22.

```bash
npm install
npm run dev          # http://localhost:3000
```

Without configuration, it uses a local SQLite file at `data/braincandy.db`. Optional environment variables:

| Variable                              | Purpose                                                    |
| ------------------------------------- | ---------------------------------------------------------- |
| `DATABASE_URL`, `DATABASE_AUTH_TOKEN` | A hosted libSQL (Turso) database instead of the local file |
| `CRON_SECRET`                         | Protects the daily background job at `/api/cron/daily`     |

Useful scripts:

```bash
npm run warm           # check books into each theme's pool (THEME=kiroween|everyday, WARM_TARGET=n)
npm run starter-shelf  # rebuild the starter shelf shown before the pool is warm
```

## Testing

```bash
npm run check   # formatting, lint, type check, and all unit and property tests
```

Unit and property tests (Vitest and fast-check) cover the parser, which never changes a character, the scene engine, which always gives a reason, the passage builder, which shows every sentence exactly once, the stage planner, which never overlaps text, the director, trailer hooks, reading position, settings, and the free-tier guardrails. GitHub Actions runs the checks and a production build on every push. Screens were also verified in a headless browser at phone (390×844) and desktop (1440×900) sizes.

## Built with Kiro

The `.kiro/` directory holds the whole build history:

- **Specs:** `.kiro/specs/braincandy-core/` holds the requirements, design, and tasks, written before each feature. `.kiro/specs/DECISION_LOG.md` records each decision and its reason.
- **Steering:** `.kiro/steering/` holds the product vision, main rules, engineering standards, the permanent free-tier guardrails, and a session handoff so any session can resume.
- **Hooks:** they reload the main rules at session start and after context compaction, and run a quality gate (`npm run check`) when a turn ends.
- **Agents:** `spec-reviewer` (architecture review), `license-auditor`, and `a11y-ux-reviewer`.
- **Skills:** asset licensing, scene rules, and public-repo safety.

The full write-up, with a build timeline of what was built, what went wrong, and how it was verified, is in `.kiro/specs/KIRO_FEATURES_USAGE.md`.

## Licenses

BrainCandy is released under the [MIT License](LICENSE). Every dependency, font, and source, with its license, is listed in [ASSETS.md](ASSETS.md). Illustrations are original SVG drawn in code. Sounds are CC0 recordings and the music is CC BY 4.0, all credited in ASSETS.md and in the app. Books are public domain in the US and are fetched live, never stored in this repository.

## Known limits

- The scene engine matches words; it does not understand meaning ("snow and frost are banished" still reads as snow).
- Covers are designed typographic covers; AI artwork is planned within the free daily image budget.
- Author publishing and print-on-demand are planned after the hackathon.
