# BrainCandy

**Make books feel like a treat again.** BrainCandy brings together literature, animation, theatre, streaming entertainment and digital reading for an entirely different way to experience books. It is a free, open-source reading app built for Kiroween 2026 in the Frankenstein category: _brain candy, not brain rot._

It was inspired by Books for Treats and the idea that a book can be a better Halloween treat than candy: a treat that doesn't give you cavities but feeds the mind.

- **Live app:** https://braincandy-nine.vercel.app
- **Landing page:** https://braincandy-nine.vercel.app/welcome

## What it does

BrainCandy stitches together the parts of apps people already love, and points them all at reading:

| Inspiration              | In BrainCandy                                                                          |
| ------------------------ | -------------------------------------------------------------------------------------- |
| TikTok                   | A vertical swipe feed of book trailers on phones, with autoplay and auto-advance       |
| Netflix                  | A desktop home with a featured trailer, sideways shelf rows, and an endless grid       |
| Threads                  | Comment threads on every book: one reply level, spoilers hidden until you ask          |
| Goodreads                | Saves, Continue reading, Completed, and your own books in a Library                    |
| Kindle                   | Scroll and page reading that share one reading position                                |
| Audible / Spotify        | Narration with the sentence highlighted, scene sound and a score that follow the story |
| Theatre and old cartoons | **Candy**, the theatrical page: the book on a stage, performed                         |

### Discover

- A generated trailer for every book, cut from its own sentences: an illustrated scene, stick figures acting out the opening, then the title, author, and what readers say. It plays on a phone swipe feed or a desktop home with shelf rows and a kids' shelf.
- AI-painted covers matched to each book's genre, painted a few each day within free budgets and labelled as AI on each book's page. Every book also has a designed cover.
- Search by title or author, likes, threaded comments, sharing, and saving.
- Holiday themes from many cultures, each in its own season: Kiroween (Halloween to the end of February), Christmas, Hanukkah, Genna and Timkat, Lunar New Year, Diwali, Ramadan and Eid, Nowruz, and Enkutatash and Meskel. The theme menu shows each one's dates.

### Read

- **Scroll**, **Pages** and **Candy** modes, with one shared reading position, bookmarks, contents, themes, and text settings. A round switch shows the mode you're in: swipe it, or tap it for the list.
- **Narration:** a studio narrator reads the opening chapters of Frankenstein, Dracula, Middlemarch and The Red Fairy Book, recorded ahead of time. Natural voices on your device (one 65 MB download, after asking) read everything else. The sentence being read is highlighted. Narration is ready when you press play, prepares pages ahead, keeps your place when you pause, and follows you to a new chapter.
- **Sound:** scene ambience (rain that builds, wind, a fire, a night), sound effects for what the passage names (a knock, a bell, an owl), music that follows the mood, and a separate kids' set. Music, sounds and narration each have their own volume, and nothing plays until you turn sound on.
- **Your own books:** open a PDF, EPUB, Word, Markdown, HTML or text file and read it in every mode. It stays on your device. You can also link your own audiobook or playlist to any book.
- **Offline and installable:** install BrainCandy as an app and download books to read without a connection.
- **Translation on your device:** one tap shows each paragraph in your language under the original.
- **Treats:** treats for reading, levels up to the Candy Crown, and a shareable profile. There are no streaks and nothing is ever taken away.

### Candy, the theatrical page

- Red velvet curtains, with the comedy and tragedy masks where they meet, part as the show begins. A title card holds, then the book appears one passage at a time, with the stage following the narrator's voice.
- A **scene engine** reads every passage and a **stage director** decides how to shoot it: places (a church, a castle hall, a street, a market, the sea, the woods), weather, time of day, moods, and jointed stick figures with dozens of actions. It also adds props, pets, cartoon marks, and creatures chosen by the scene, such as ghosts in a graveyard and bats at night.
- Kids' books play on a bright picture-book stage. Business and self-help books play in their own sets, an office with a rising chart and a sunrise path.
- Tap to pause, swipe for the next passage, and use the sliders while paused (or drag the sides on a phone) for brightness, speed, music, sounds and narration.

The words of a book are never changed, restyled, animated, or covered. Candy only chooses which passage is on screen and when.

## How it works

```
Public-domain libraries ──► Ingestion (rights, readability, encoding, page furniture) ──► Book model
                                                                                            │
                                            Scene engine (deterministic, explainable) ◄─────┘
                                            lexicon → block scores → timeline with hysteresis
                                                        │
            ┌───────────────────────────────────────────┼──────────────────────────────────┐
            ▼                                           ▼                                  ▼
   Trailers (hook, backdrop, cast)        Reader: scroll · pages · Candy         Sound (Web Audio)
                                          one reading position for all           ambience, spots, score
                                                        │
                                Narration: studio clips by sentence key, or device voices,
                                one reading that runs ahead; the stage follows the voice
```

- **Content** (`src/lib/sources/`, `src/lib/content/`): books come live from Project Gutenberg and the Internet Archive. Each is checked once for rights, readable text, broken encoding and a title match, then cached in a size-limited cache. Scan page furniture, such as running headers and page numbers, is left out.
- **Scene engine** (`src/lib/scene/`): a weighted lexicon maps words to signals. A timeline with hysteresis keeps the setting stable, and every choice records the words it came from. It runs on any text, with no per-book rules.
- **Stage** (`src/lib/perform/`, `src/lib/stage/`, `src/components/stage/`): pure functions turn each passage into a shot, plan where the text and cast go so they never overlap, and pick the creatures and sets with a reason for each.
- **Narration** (`src/lib/audio/`): `studio.ts` plays recorded clips found by a hash of the sentence text (`narration-key.ts`). `natural.ts` runs Piper voices in a Web Worker through ONNX Runtime Web, with our own pronunciation engine (`public/voice/g2p.js`).
- **AI media** (`src/lib/ai/`): cover paintings from Cloudflare Workers AI first, then Agnes AI, each within its own daily budget. Trailer voice lines are recorded ahead of time.
- **Free forever:** Vercel Hobby and the Turso free plan, with daily budgets, rate limits, indexed queries, and caching (`src/lib/usage/`, `.kiro/steering/free-tier-guardrails.md`). When an allowance runs out, the app keeps serving what already exists.

## Run it locally

You need Node.js 22.

```bash
npm install
npm run dev          # http://localhost:3000
```

With no configuration, it uses a local SQLite file at `data/braincandy.db`. These environment variables are optional, and the app works without each of them:

| Variable                                       | Purpose                                                                       |
| ---------------------------------------------- | ----------------------------------------------------------------------------- |
| `DATABASE_URL`, `DATABASE_AUTH_TOKEN`          | A hosted libSQL (Turso) database instead of the local file                    |
| `CRON_SECRET`                                  | Protects the daily jobs at `/api/cron/daily` and `/api/cron/covers`           |
| `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_AI_TOKEN` | Cloudflare Workers AI (free plan) for cover paintings and trailer voice lines |
| `AGNES_API_KEY`                                | Agnes AI for cover paintings when Workers AI cannot paint                     |
| `THEME_PREVIEW_DATE`                           | Shows the themes as if it were this date (switches itself off once it passes) |

Useful scripts:

```bash
npm run warm           # check books into each theme's pool (THEME=kiroween|everyday, WARM_TARGET=n)
npm run starter-shelf  # rebuild the starter shelf shown before the pool is warm
```

## Testing

```bash
npm run check   # formatting, lint, type check, and all unit and property tests
```

The checks include 219 Vitest tests, including property-based tests with fast-check. Among them:

- the parser never changes a character of a book, and sentence splitting rebuilds the original
- the scene engine and the stage's creature choices always give a reason
- passages show every sentence exactly once, and the stage planner never overlaps text
- holiday windows, narration keys, unreadable-text filtering, and the free-tier guardrails

GitHub Actions runs the checks and a production build on every push. Screens were also checked in a headless browser at phone (390×844) and desktop (1440×900) sizes.

## Built with Kiro, on a phone

BrainCandy was built entirely with **Kiro Web**, in a phone browser. In the owner's words:

> I enjoyed Kiro to the point that I don't have a single complaint; it's just perfect. Unfortunately, I was only able to work with Kiro Web on my phone. This whole project was built on my phone alone, because I couldn't afford a laptop or desktop that can run the Kiro app or CLI. The only computer I have is my dad's old laptop, which can't even run Chrome. That is the only reason I haven't tried the other Kiro clients; I'm sure I'd love them too, as I loved Kiro Web.

Every spec, review, and pull request went through Kiro Web. Kiro ran the builds, tests, and headless-browser checks in its sandbox, and the owner reviewed screenshots and the live site on the same phone. The `.kiro/` directory holds the build history:

- **Specs:** `.kiro/specs/braincandy-core/` has the requirements, design, and tasks, written before each feature. `DECISION_LOG.md` records each decision, its reason, and its cost.
- **Steering:** `.kiro/steering/` has the product vision and its 19 principles, the main rules, engineering standards, the permanent free-tier guardrails, and a session handoff so any session can resume.
- **Hooks:** they reload the main rules at session start and after a long conversation is summarized, and a quality gate runs `npm run check` whenever the agent finishes a turn.
- **Custom agents:** `spec-reviewer` reviewed changes against the requirements, and `license-auditor` audited every asset and dependency.
- **Skills:** asset licensing, scene rules, and public-repo safety.
- **Property-based tests:** fast-check properties turn the product's rules into tests.

The full write-up, with a build timeline of what was built, what went wrong, and how it was checked, is in `.kiro/specs/KIRO_FEATURES_USAGE.md`.

## Licenses

BrainCandy is released under the [MIT License](LICENSE). Every dependency, font, sound, model, and source, with its license, is listed in [ASSETS.md](ASSETS.md).

- The mascot, stage, creatures, and holiday art are original drawings in code.
- Sounds are CC0 recordings, and the music is by Kevin MacLeod (CC BY 4.0), credited in ASSETS.md and in the app.
- Cover paintings are AI-generated and labelled as such.
- Books are public domain in the US and are fetched live, never stored in this repository.

## Known limits

- The scene engine matches words; it doesn't understand meaning ("snow and frost are banished" still reads as snow).
- Studio narration covers the opening chapters of four books. Other books use the voices on your device.
- Cover paintings arrive a few at a time each day, within the free budgets. Until then, books show their designed covers.
- On-device translation needs a browser with a built-in translator or a one-time model download.
