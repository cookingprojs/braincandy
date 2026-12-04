# Kiro Features Usage Tracker

## How This Works

When we submit to Kiroween, the public GitHub repository is the proof that BrainCandy was built during the hackathon. The repository's creation date and commit history show the work happened during the submission period (October 30 to December 4, 2026).

The `.kiro/` directory documents how we used Kiro. This file tracks every Kiro feature we used, with dates and the effect it had. It is the source for the submission write-up. Only things that actually happened are recorded here.

---

## 1. Specs (Spec-Driven Development)

### What We Used

| Spec File                                       | Purpose                                                                                                  | Created Date | Last Updated |
| ----------------------------------------------- | -------------------------------------------------------------------------------------------------------- | ------------ | ------------ |
| `.kiro/specs/PROJECT_IDEA.md`                   | BrainCandy concept, Frankenstein category justification                                                  | 2026-11-20   | 2026-11-20   |
| `.kiro/specs/TEMPLATE.md`                       | Template for future specs                                                                                | 2026-11-20   | 2026-11-20   |
| `.kiro/specs/RESEARCH_AND_DOPAMINE_DESIGN.md`   | Dopamine psychology and UX research                                                                      | 2026-11-20   | 2026-11-20   |
| `.kiro/specs/braincandy-core/requirements.md`   | Numbered requirements R1 to R12 with acceptance statements, from the 53-page product spec and amendments | 2026-11-20   | 2026-11-27   |
| `.kiro/specs/braincandy-core/design.md`         | Architecture, module map, key technical decisions                                                        | 2026-11-27   | 2026-11-27   |
| `.kiro/specs/braincandy-core/tasks.md`          | Task plan; every task references requirement IDs and is ticked off as it ships                           | 2026-11-27   | 2026-11-27   |
| `.kiro/specs/DECISION_LOG.md`                   | Every reversible decision, with the reason and how to undo it                                            | 2026-11-20   | 2026-11-27   |
| `.kiro/specs/KIRO_FEATURES_USAGE.md`            | This file                                                                                                | 2026-11-20   | 2026-11-27   |

### How It Helped

- Requirements were written and agreed before any code. Each task in `tasks.md` names the requirements it implements, so progress maps back to the product spec.
- When the owner changed direction (autoplay and retention, author sales, holiday theme windows, AI covers), the requirements were updated first and the code followed.
- The decision log lets any new session, or a judge, see why each choice was made.

---

## 2. Steering (Custom Rules & Conventions)

### What We Used

| Steering File                              | Purpose                                                                                       | Inclusion | Created Date | Last Updated |
| ------------------------------------------ | --------------------------------------------------------------------------------------------- | --------- | ------------ | ------------ |
| `.kiro/steering/main-rules.md`             | One-page summary of every major rule, read first after any context reset                      | always    | 2026-11-20   | 2026-11-27   |
| `.kiro/steering/product-vision.md`         | Product vision, living-page rules, audio rules, the 19 non-negotiable principles              | always    | 2026-11-20   | 2026-11-27   |
| `.kiro/steering/hackathon-standards.md`    | Judging criteria, engineering, accessibility, licensing, submission standards                 | always    | 2026-11-20   | 2026-11-27   |
| `.kiro/steering/free-tier-guardrails.md`   | Permanent rules that keep every service inside its free plan: budgets, rate limits, no table scans, add-only writes, caching | always    | 2026-11-27   | 2026-11-27   |
| `.kiro/steering/COMMON_RULES.md`           | Coding standards, git conventions, testing requirements                                       | always    | 2026-11-20   | 2026-11-20   |
| `.kiro/steering/PROJECT_PLAN.md`           | Early tech stack options and requirements                                                     | manual    | 2026-11-20   | 2026-11-20   |
| `.kiro/steering/TASK_LIST.md`              | Phase-by-phase hackathon checklist                                                            | manual    | 2026-11-20   | 2026-11-20   |
| `.kiro/steering/SESSION_HISTORY.md`        | Early session progress notes                                                                  | manual    | 2026-11-20   | 2026-11-20   |
| `.kiro/steering/PROTECTION_STRATEGY.md`    | Open source compliance, copyright rules, web scraping policy                                  | manual    | 2026-11-20   | 2026-11-20   |

### How It Helped

- The rules that matter most are loaded into every conversation: never change a word of a book, never show a control that does nothing, sound never starts without consent, everything shipped must be free for commercial use.
- Inclusion modes keep context focused: core rules are always loaded, older planning notes only on request.
- `main-rules.md` restores the project's key decisions after a long session is summarized, so work continues without re-explaining the project.

---

## 3. Hooks (Automated Workflows)

### What We Used

| Hook Name                              | Trigger     | Action                                                                                                              | Created Date |
| -------------------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------- | ------------ |
| Reload main rules at session start     | SessionStart | Prints `main-rules.md` into the new session                                                                         | 2026-11-27   |
| Reload main rules after compaction     | PostCompact | Prints `main-rules.md` again after a long conversation is summarized                                                | 2026-11-27   |
| Quality gate before finishing          | Stop        | Runs formatting check, lint, type check, and all tests. If anything fails, the agent must keep working and fix it. | 2026-11-27   |

### How It Helped

- The quality gate means the agent cannot end a turn with broken formatting, lint errors, type errors, or failing tests.
- Kiro Web runs five hook events and file save is not one of them, so the gate runs when the agent finishes a turn instead of on every save.
- The same checks also run on GitHub Actions for every push, together with a production build.

---

## 4. Custom Agents

### What We Used

| Agent Name           | Purpose                                                                                                 | When Used                                                                                                                                                       |
| -------------------- | ------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `spec-reviewer`      | Read-only review of changes against requirement IDs, the principles, and architecture rules             | 2026-11-27, on the content pipeline and scene engine before any UI was built. Reported 4 blocking and 17 should-fix findings.                                    |
| `license-auditor`    | Checks dependencies, assets, and book sources for commercial-use licenses and a complete `ASSETS.md`    | Planned before the repository is made public                                                                                                                    |
| `a11y-ux-reviewer`   | Checks the running app for accessibility, responsive layout, reduced motion, and text overlap           | Planned once the reader settings and living pages exist                                                                                                         |
| `introspect` (built in) | Answers questions from the official Kiro documentation                                               | 2026-11-27, to get the exact formats for agents, skills, steering inclusion modes, hooks, and MCP before creating them                                         |

Skills (`.kiro/skills/`), created 2026-11-27: `asset-licensing` (procedure for adding any asset, book source, or dependency), `scene-rules` (how to extend the scene engine without per-book triggers), `public-repo-safety` (pre-commit check that nothing private or inaccurate is published).

### How It Helped

The spec-reviewer found real defects that tests had not caught. Three broke our own principles:

- The scan cleaner deleted short lines such as "I" or "mix" that looked like numerals. It now only touches the first and last line of each scanned page.
- Hyphen joining changed words ("well-known" to "wellknown") and could merge paragraphs. The hyphen is now kept as printed and blank lines are never crossed.
- Open-ended word stems matched unrelated words ("window" as wind, "mistress" as mist, "gravely" as graveyard). The lexicon now lists exact word forms, with regression tests.

It also found that an incomplete catalog download could switch a library off permanently, that permanent errors were retried forever, that the readability check only looked at the start of a book, and that scene explanations could cite old text. All were fixed.

---

## 5. PBT (Property-Based Testing)

### What We Used

| PBT File                                         | Purpose                                                                                                                 | Created Date |
| ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- | ------------ |
| `src/lib/content/parse/parse.test.ts`            | The parser never changes, drops, or reorders any character of a book. Sentence splitting always rebuilds the original. | 2026-11-27   |
| `src/lib/scene/timeline.test.ts`                 | The scene engine is deterministic and every scene decision carries a reason                                            | 2026-11-27   |
| `src/lib/sources/gutenberg/gutenberg.test.ts`    | The catalog CSV reader round-trips any field values                                                                     | 2026-11-27   |

Tool: fast-check (MIT), run by Vitest. 70 tests in total, including the property tests.

### How It Helped

- The "never change a word" principle from the product spec is a test, not a promise. It runs on random text on every check.
- The CSV round-trip property found that a row with one empty quoted field was dropped.
- Writing the properties made the rules precise. The parser test first counted space-separated words, which failed on a correctly joined hyphenated word. The real rule is that no character changes and only spacing may, and the test now checks exactly that.

---

## 6. MCP (Model Context Protocol)

### What We Used

| MCP Tool          | Purpose                                                                | Configuration                                                       |
| ----------------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------- |
| Playwright MCP    | Lets the `a11y-ux-reviewer` agent drive a real browser                 | Declared inside `.kiro/agents/a11y-ux-reviewer.json` (not yet run)  |

The workspace `.kiro/settings/mcp.json` is write-protected in Kiro Web, so the server is declared in the agent's own configuration, which Kiro supports.

### How It Helped

- (pending: record here once the accessibility review runs through MCP)

---

## 7. Kiro Powers

### What We Used

| Power       | Purpose | When Used |
| ----------- | ------- | --------- |
| (pending)   |         |           |

Powers install globally, not per repository, so there is nothing to commit for them.

---

## 8. Vibe Coding

### What We Used

| Conversation Topic             | Kiro Help                                                                                                                                                        | Result                                                       |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| Project concept                | Helped define the Frankenstein category fit                                                                                                                      | `PROJECT_IDEA.md`                                            |
| Product spec                   | Turned a 53-page product specification and its amendment memos into steering files and numbered requirements                                                     | `product-vision.md`, `requirements.md`                       |
| Tech stack                     | Checked every dependency's license before adding it                                                                                                              | `ASSETS.md`, decision log                                    |
| Dopamine design                | Research on psychology and UX                                                                                                                                    | `RESEARCH_AND_DOPAMINE_DESIGN.md`                            |
| Open source rules              | Documented compliance strategy                                                                                                                                   | `PROTECTION_STRATEGY.md`                                     |
| Book sources                   | Researched which libraries allow automated access and how they mark public domain. Rejected uploader-set licence labels after finding a modern comic marked public domain. | Gutenberg and Internet Archive adapters                      |
| Cover artwork                  | Compared free image models by license and free quota                                                                                                             | FLUX.1 schnell (Apache-2.0) chosen, requirement R12          |
| Payments                       | Checked which payment providers are available across countries                                                                                                   | Demo checkout for the hackathon, provider interface for later |

### Built entirely on a phone with Kiro Web

In the owner's words: I enjoyed Kiro to the point that I don't have a single complaint; it's just perfect. Unfortunately, I was only able to work with Kiro Web on my phone. This whole project was built on my phone alone, because I couldn't afford a laptop or desktop that can run the Kiro app or CLI. The only computer I have is my dad's old laptop, which can't even run Chrome. That is the only reason I haven't tried the other Kiro clients; I'm sure I'd love them too, as I loved Kiro Web.

Every spec, review, and pull request in this repository went through Kiro Web in a phone browser: Kiro ran the builds, tests, and headless-browser checks in its sandbox, and the owner reviewed screenshots and the live site on the same phone.

### Most Impressive Code Generation

| Task                       | Kiro's Work                                                                                                                                                   | Why It's Impressive                                                                                                                                                                  |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Scene engine               | A deterministic engine that reads any book and decides setting, weather, time, mood, action, and cast size, with smoothing so scenes do not flicker            | Works on every book with no per-book setup. In _Frankenstein_ chapter 5 it found the "dreary night of November", Victor rushing out, and his walk through the rainy streets.            |
| Live library pipeline      | Live fetching with rights checks, readability checks, title matching, a size-limited cache, and a verified pool kept ahead of readers                           | Hundreds of thousands of books available without storing a library copy. Scans with broken text are rejected automatically.                                                        |

### Build Timeline

**2026-11-20 to 2026-11-27, planning.** Steering, requirements, decision log, custom agents, skills, and hooks were set up before code.

**2026-11-27, content pipeline and scene engine.** Parser, scene engine, Gutenberg and Internet Archive adapters, quality checks.

- Challenge: the Gutendex catalog service blocked or rate-limited requests. We moved to Project Gutenberg's own catalog files on its official mirror and stored only the index (titles, authors, subjects).
- Challenge: one library's larger download counts crowded out the other. Books are now ranked within each library and the libraries are interleaved.
- Challenge: in its first run, the scene engine read "rain still fell" as a character falling. An exclusion list fixed it.
- Result: 26 verified books on the first live run, including _Frankenstein_, _Dracula_, Poe, _The Turn of the Screw_, _Jekyll and Hyde_, _The Phantom of the Opera_, and Blackwood's _John Silence_.

**2026-11-27, first screens and deployment.** Discovery feed, book page, scroll reader with saved position, GitHub Actions, Vercel deployment.

- Challenge: library catalog notes ("307 pages, 20 cm") were showing as descriptions. They are now detected and hidden.
- Challenge: new readers landed on a title page and contents list. The reader now opens at the first story chapter.
- Challenge: the Vercel project was created before the app existed and was set up as a static site. A `vercel.json` now sets the framework.
- Verified: in a headless-browser run at phone and desktop sizes, the reader returned to the same paragraph after a reload.

**2026-11-27, instant first visit.**

- Challenge: on Vercel's free servers each new server started empty and had to download the 5.6 MB Gutenberg index before showing anything. The feed stayed empty, then took 27 seconds after a first fix. Neither was acceptable.
- Fix: the app ships a starter shelf of about 60 books that passed every check (metadata only, no book text). Slow setup runs only in background jobs. A fresh server now shows the first page in 0.27 seconds.
- Challenge: book descriptions were cut at initials ("by M. R.") and library catalog notes ("3 p. L., 273 p.") appeared as descriptions. The sentence splitter now understands initials and abbreviations, and catalog notes are filtered.

---

**2026-11-27, themes, continuous feed, and search.**

- Built: Everyday and Kiroween themes, each with its own look and its own feed, switched by one icon with a hover label. Search by title or author with live library results.
- Challenge: the feed stopped at 8 books. It was set up to watch for the end of the list before any cards existed, so it never saw the reader scroll. It now watches every card, and a browser test loaded 24 cards while scrolling.
- Challenge: switching themes changed the colours but kept the old books. The feed now reloads with the new theme's books.
- Verified with a headless browser at phone size: theme switch, hover labels, continuous loading, search results.

- Owner feedback applied: the everyday look became a dark midnight library so trailers feel immersive, and the Kiroween look gained small original pumpkins, bats, cobweb, and candy corn at the screen edges, kept out of the reader.

**2026-11-27, permanent database and daily job.**

- Moved production data to a free Turso database, so the catalog, likes, and comments survive server restarts. Loaded the 78,518-entry Gutenberg index and both theme pools into it.
- Added a daily Vercel Cron job that refreshes the index and checks more books for each theme.
- Challenge: GitHub would not accept repository secrets from this environment, so the daily job runs on Vercel, which already holds the database credentials.

**2026-11-27, staying inside the free plans.**

- Challenge: Turso charges for every row a query scans, not only the rows it returns. Each search scanned all 78,518 index rows, so about 6,000 searches would have used the month's read allowance, and the daily refresh rewrote every row.
- Fix: searches and theme discovery use a full-text index (a search for "dracula" now reads a handful of rows); the refresh is weekly and adds only new books; daily budgets cap new-book checks and live library searches; per-visitor rate limits stop one visitor or bot from using the budgets; feed results are cached for a minute.

**2026-11-27, interactive Halloween creatures.**

- Built: eight original creatures that take turns appearing beside each Kiroween feed card and react when tapped (the ghost says boo, the spider climbs its thread, the bat flutters away). The bottom pumpkins wiggle and glow when tapped.
- Verified: a browser check measured every creature against the cover, title, description, and buttons on phone, laptop, and desktop sizes. It first caught overlaps on desktop; the creatures were moved and the check now reports none. A property test confirms neighbouring cards never repeat a creature.
- Challenge: a branch was started from an out-of-date copy of main, which made already-merged work look deleted. It was restored from main, and the main rules now require fetching before every new branch.

**2026-11-27, desktop home and permanent guardrails.**

- Built: on desktop, a Netflix-style home with a rotating featured book, shelf rows built from book data (for example "Ghost stories", "Vampires", "Short reads"), and an endless grid. Phones keep the vertical swipe feed. Cover titles are shortened to the main title.
- Steering: the free-tier guardrails became an always-loaded steering file. Applying it to existing code immediately found one violation (search over checked books scanned the table), which now uses a full-text index.
- Verified in a headless browser at desktop size: 8 Kiroween rows and 7 Everyday rows, row arrows, the endless grid loading more books, no creature overlapping text, and phones still showing the swipe feed.

**2026-11-27, trailers.**

- Built: a trailer for every book, generated from the book itself and played live in the browser, with no video files. Each trailer shows an illustrated scene for the opening setting (snowy mountains for _Frankenstein_, a fireside for Sherlock Holmes), the opening's most atmospheric lines, the stick-figure theatre acting out what the scene engine detected, and a title card. Its pace and text motion follow the genre. Trailers autoplay muted, move to the next book when they end, and can be paused or have autoplay turned off.
- Challenge: the first line picker chose lines full of map coordinates and half-sentences split at "Mrs.". It now uses the abbreviation-aware sentence splitter, requires whole sentences, and skips numbers. A test caught it picking "Breakfast was served … in the small dining room" only because it mentioned a room; lines now need a stronger scene signal.
- Verified in a headless browser: the phone feed played a trailer and moved to the next book when it ended; pause and the autoplay switch worked and the choice was remembered; the desktop hero played the featured trailer.

**2026-11-27, cleaner trailers and community.**

- Trailer controls are hidden while playing, as on social apps: tap to pause, and the autoplay switch appears only while paused. The next three trailers load ahead.
- Built: like, Threads-style comment threads, spoiler blur, reporting, share, and save, plus a Library page with Continue reading. No accounts: an anonymous visitor ID and a chosen display name.
- Steering in action: the free-tier guardrails shaped the design. Counts are stored instead of recounted, posting and liking have rate limits and daily caps, and a small migration system adds columns to the deployed database safely.
- Verified with a browser run and API checks: likes count once per visitor, comments and replies nest correctly, spoilers stay blurred until tapped, script tags in a comment are stored and shown as plain text, share copies the link, and saved books appear in the Library.

**2026-11-27, follow-along reading.**

- Built: a Follow along button in the reader. The current sentence is highlighted and moves on at the reader's pace (words per minute, adjustable from a small bar at the bottom), and the page scrolls by itself to keep it in view. Scrolling by hand pauses it; play picks up from where the reader scrolled. The same position and pace will drive narration.
- Challenge: the first browser run highlighted "To Mrs." as a whole sentence. The sentence splitter now ignores titles and initials, and the book-description splitter uses the same rule instead of its own copy. React's lint rules also flagged a ref written during render and a state update inside an effect; both were moved into event callbacks.
- Verified in a headless browser at phone and desktop sizes: every paragraph's sentence pieces join back to its exact text, the highlight advanced through four paragraphs in 20 seconds at 450 words a minute while staying near the same screen height, pause held the place, a manual scroll paused and play resumed from the new place, and stop removed the highlight and the bar.

**2026-11-27, page mode.**

- Built: a Pages option in Reading settings. Text flows into pages like a printed book, with two pages side by side on wide screens. Readers turn pages by tapping the edges, swiping, using the arrow keys or the wheel, or with the page buttons, which show "Page 5 of 11". Scroll and page mode share one reading position, and follow-along turns pages by itself.
- Challenge: the reader was split into a shell and two views behind one small interface, so both modes report and restore the same place. The browser test then found that scroll mode sometimes saved the wrong paragraph. The visibility observer only reports the paragraphs that changed, not all visible ones, so the reader now keeps the full set itself. A second fix covers the end of a chapter, where the page was too short to bring a paragraph to the top; the reader now tries again once the next chapter loads.
- Verified in a headless browser at phone and desktop sizes: switching from scroll to pages and back kept the same paragraph; arrow keys and edge taps turned pages; turning past the last page opened the next chapter and turning back opened the previous chapter's last page; larger text kept the place; a reload kept the mode and the place; no line was cut at the bottom of a page; follow-along at 450 words a minute turned pages into the next chapter.

**2026-11-27, bookmarks and contents.**

- Built: a bookmark button in the reader toolbar, and a Contents panel with the book's bookmarks (opening words and chapter) and its chapter list. Choosing one opens the book there, in either reading mode. Reading settings gained a full-screen switch, shown only where the browser supports it.
- Refactor: the settings panel's sheet became a shared `ReaderSheet`, so both panels look and behave the same. Clicks inside a sheet no longer reach the page behind it.
- Verified in a headless browser at phone and desktop sizes: a bookmark saved the current paragraph and appeared in the list; choosing chapter 5 and then the bookmark returned to the same paragraph; bookmarks survived a reload and could be removed; bookmarking worked in page mode; full screen turned on and off.

**2026-11-27, Perform mode.**

- Spec first: the owner proposed a third reading mode. Before any code, the request was turned into requirement R4b, a design section, and tasks 4b.1 to 4b.8. A question about the rule "words are never animated" was settled with the owner first: Perform only chooses which passage is on screen, like the trailers.
- Agent review: the `spec-reviewer` agent reviewed the reader architecture and listed what would block Perform. A cleanup pull request fixed these first: pure reading-position functions, one id helper, a shared timer, pace as a setting, and a scene-driven figure count.
- Built: red curtains that part, a title card, then the book one passage at a time on an illustrated stage, with figures acting out the scene from the scene engine. There are controls for previous, play or pause, next, and speed, plus Skip intro. Reading settings gained a passage pause and Scenery and Figures switches.
- Challenge: the first stage drew the figures at full height, and a walking figure could pass behind the text. The planner now sizes the cast to the drawing's shape and caps its height, and the cast area clips its figures and fades them in from the edges.
- Verified in a headless browser at phone and desktop sizes: the curtains, then the title card, then the first passage; the shown words matched the book's text; the text and cast areas never overlapped and stayed on screen; pause held; previous and next worked; a reload with Skip intro returned to the saved place; switching to scroll mode opened the same paragraph.

**2026-11-27, a stage that performs.**

- Owner review: after a first look, the owner reported three problems. The curtains looked like a rigid surface, the figures were often missing and never acted out the text, and the background was the static trailer scenery.
- Built: stick figures with real joints and faces. Each action is a set of joint keyframes, and each emotion is a separate posture layer, which gives 22 actions and 8 emotions. Staging now reads every passage, so the figures act out what is on screen: writing a letter, sailing with a look of wonder, two speakers for quoted dialogue. A canvas atmosphere layer makes scenes emerge: stars appear one by one, the moon rises, rain builds, mist drifts in. The curtains are now gathered velvet with tie-backs, a swagged valance, and a spotlight.
- Challenges: a temporary gallery page with every action and emotion caught embracing and fighting figures passing through each other, and a pillow in the wrong place. Leaving the curtains as a frame meant the stage planner had to keep text clear of them. A property test found that this left too little room on 320-pixel screens until the minimum text width was adjusted.
- Verified: unit and property tests for staging (every chosen mood has a reason, and someone is always on stage), for the planner with the curtain frame, and for gradual emergence. Headless-browser screenshots at phone and desktop sizes showed the curtains mid-opening, the title card, snow emerging over the mountains, a walking figure smiling at "delight", and a figure sailing with a look of wonder. The Perform, page, and trailer regression runs gave the same results as before.

**2026-11-27, scene sound.**

- Built: a sound button in the reader toolbar for every reading mode. The scene engine chooses a texture, and the browser synthesizes it with no audio files: rain on glass, a storm with distant thunder, gusting wind, birds in a forest, ocean swell, crickets at night, a crackling fire, or a quiet room. Textures crossfade slowly when the scene changes, and volume is in Reading settings.
- Challenge: the first browser check measured silence. The test place was a short letter where the scene had no sound and the page could not scroll to the stormy paragraph. Testing in Perform at the storm passage measured a real signal. That also showed that a scene with no particular sound would leave the button doing nothing, so it now plays a soft room tone.
- Verified in a headless browser: no audio context exists before the reader taps; after the tap the context runs and the storm passage measures an RMS level of 0.065; turning sound off suspends audio; after a reload sound is off again.

**2026-11-27, the stage director.**

- Owner direction: the figures looked like they were hanging out. The owner asked for a director who uses the whole page and the signatures of classic animation.
- Built: a pure, tested director that turns each passage into a shot. A fall from a precipice now starts at the cliff edge at the top of the stage and tumbles down to land in a puff of dust, with an "!". Birds and aeroplanes cross the sky. Riders travel by carriage, horse, sledge with dogs, ship, train with smoke, or balloon, entering at one corner and fading out at the other. A giant towers over an ordinary figure. Speakers take turns with speech bubbles. Love shows floating hearts, fear sweat drops, anger steam, and joy or wonder sparkles.
- Challenges: a gallery page with twenty sample sentences showed speech bubbles drawn at the speakers' feet. A CSS animation was replacing the SVG placement transform, so the animated group now sits inside the placed one. Riders in a train or plane looked like they were standing on the roof, so enclosed vehicles now draw their body over the riders' legs.
- Verified: unit and property tests for the director (a descent always has a height reason, vehicles carry at most three riders, every choice is explained) and for the planner's tall shots. The gallery was checked shot by shot, and Perform was checked at phone and desktop sizes: a smiling walker, then a sailboat crossing with a face full of wonder and sparkles. The Perform regression gave the same results.

**2026-11-27, foley.**

- Built: sound effects that follow the shot on stage, layered softly over the scene's ambience: hooves, a train's chug and whistle, sleigh bells, a ship's creak, footsteps, wings, and a heartbeat when a figure is afraid. All are made in the browser.
- Verified: a unit test maps shots to sounds. In the browser, a walking shot in Frankenstein's first letter started 6 sound sources in 3 seconds, matching footsteps every half second over the wind texture, and nothing played before the reader turned sound on.

**2026-11-27, Candy.**

- Spec first: the owner's brainstorm became requirements R4c, R4d, and R13 to R20, plus tasks 10.1 to 10.10, before any code. Author publishing moved after the hackathon.
- Built: Perform was renamed Candy, with an original candy icon, and has no playback buttons. A tap pauses or plays, a swipe changes passage, and slow drags on the left and right adjust brightness, speed, or volume, with a level shown while dragging. The curtains draw fully away after the opening, text is larger, and every passage fits the screen.
- Challenge: dragging in small steps did nothing at first. Settings round to steps, so each tiny move rounded back to the old value; the drag now adds up an unrounded value while the finger moves. The first desktop screenshot also showed the rising moon glowing behind the text, so the atmosphere now puts the moon on the side without text.
- Verified in a headless browser at phone, desktop, and phone with large text sizes: no buttons on the stage while playing, the toolbar hidden while playing and shown when paused, curtains gone, text at 1.3 times the size, zero overflow across 8 passages per size, swipes moving to the next passage, pause holding, and left and right drags changing brightness and volume.

**2026-11-27, trailer hooks.**

- Built: every trailer opens with a hook about what the book is about, then the title and author. There is no play button; a tap pauses and the trailer dims.
- Challenge: checking real catalog descriptions in the database showed they were rarely usable. They were contents lists ("The happy prince.--The nightingale and the rose"), rights notes, summaries repeated twice, sentences about the book rather than the story, or fields cut off mid-sentence ("Dr. Jekyll and Mr."). Each case became a test. When the catalog has nothing usable, the hook is written from the genre and the opening's setting and moods, with dark genres leading with dark moods.
- Verified in a headless browser on the phone feed: "It begins in the frozen north." and "A dark tale of …" were shown, then the title card, and pausing showed no icon.

**2026-12-03, narration.**

- Built: Listen reads the book aloud with the device's voices while the sentence highlight follows the voice, in scroll, pages, and Candy. Voice and volume are in Reading settings.
- Verified: unit tests for voice choice and speaking rate. The browser test replaced the speech engine with a stub that records what is spoken: in scroll mode the last spoken sentence was the highlighted one after 8 sentences, and in Candy the passage moved on once its sentences were spoken.

**2026-12-03, a real sound library and music.**

- Skill in action: the `asset-licensing` skill set the method. Every candidate's own OpenGameArt page was read for its license, and anything that was CC BY-SA, GPL, or unclear was rejected; three items were dropped this way. Each kept file is in ASSETS.md with its author, source, and license.
- Built: recorded atmospheres and foley replace the synthesized sounds, and background music is chosen per chapter by mood (ghost stories, mystery, sorrow, wonder, snow, night). Music, sounds, and narration have separate volumes, and the Candy right-side drag can choose any of them. CC BY credits are shown in Reading settings.
- Verified: a test checks that every listed file exists at a gentle level, that music follows the chapter mood, and that chapters with the same mood take turns between tracks. In the browser, turning sound on in a stormy passage loaded `storm.mp3` and a music track and measured a soft signal (RMS 0.02). No audio context existed before the tap.

**2026-12-03, Trick or Treat.**

- Built: readers earn a treat for every 500 words they read, in any mode. Milestones appear as a quiet note, Candy shows treats and pages when paused, and a profile page lists treats, milestones, and books, with sharing.
- Challenge: the milestone note never appeared in the browser test, for two reasons. The test looked for a CSS class name that the production build renames, so it now finds the note by its live region. The note's fade timer was also cancelled on every scroll, so the timer now lives outside the effect.
- Verified: unit and property tests (treats only ever grow, rereading and big jumps are not counted). In the browser, scrolling Frankenstein credited 2,523 words, the "First treat" note appeared, and the profile showed 5 treats and 9 pages.

**2026-12-03, your own books.**

- Built: "Add a book" in the Library imports a plain-text or EPUB file the reader owns, on their device, and opens it in every mode, including Candy. Nothing is uploaded.
- Challenge: the first Candy screenshot of an imported EPUB showed its chapter title twice, as a heading and again inside the passage. EPUB headings like "The Storm" are not "Chapter 1", so the parser saw a paragraph. Each document's own heading is now marked as a heading. The Kiroween decorations also showed over own books, because only `/read` pages hid them; `/mine` now does too.
- Verified: unit tests build a real EPUB in memory (reading order, the cover skipped, DRM refused, entities decoded). In the browser, an EPUB and a text file were added with 0 requests sending data to a server, read in scroll mode, and performed in Candy with the rain and a laughing pair of figures.

**2026-12-03, offline and installable.**

- Built: BrainCandy installs as an app, and "Download for offline reading" in a book's Contents stores all its chapters. Downloaded books, their chapter menus, narration with device voices, and the Library all work without a connection.
- Challenge: the first offline test opened the book, but the Library loaded empty. Its script files had never been fetched, so the page could not start. The service worker now caches the Library when it installs, and downloading a book also loads the Library's files once.
- Verified in a headless browser: the manifest was served, the page was controlled by the service worker, and The Turn of the Screw downloaded in 14 seconds (279 KB). With the network switched off, it opened, jumped to another chapter, and the Library listed it.

**2026-12-03, translation.**

- Built: a Translate button shows a translation under every paragraph, in scroll, pages, and Candy. It uses the browser's own on-device translator, so the text never leaves the device.
- Challenge: headless Chromium has the Translator interface but no language models, so the button first appeared there and would have done nothing. The app now asks the browser whether it can translate before showing the button, which keeps the rule against dead controls.
- Verified: unit tests with a stand-in translator (results are reused, and unavailable languages give no result). In the browser with the same stand-in, 13 paragraphs were translated in scroll and pages and the Candy passage kept 0 overflow with its translation. Without a working translator, no button was shown.

**2026-12-03, home layout on phones and adding your own book.**

- Built: a header switch lets phone readers move between the swipe feed and the shelf home, and back. "Add your own book" sits under the featured trailer, as a card in the phone feed, and in the header on wide screens. Picking a file opens it straight in the reader.
- Challenge: with the new buttons, the phone header ran past the right edge, and the shelf hero squeezed its two columns into 390 pixels. The header uses smaller buttons on phones (its add icon moved into the feed), and the hero stacks the trailer above the details on narrow screens.
- Verified in a headless browser at 390x844 and 1440x900: the switch changed the layout, survived a reload, and switched back; the last header button ended at 378 of 390 pixels; a text file added from the button under the trailer opened at its `/mine/` page; wide screens show no switch.

**2026-12-03, Halloween icons.**

- Built: in the Kiroween look, all 36 icons in the app carry a small coloured Halloween detail on the same shape: eyes peering from the search lens, a ghost face in the comment bubble, a Frankenstein-stitched heart, pumpkins on the share nodes and the music notes, slime drips, bats, a jack-o'-lantern sun. The accent gives a small start when its button is pointed at, unless reduced motion is on. Everyday keeps the plain icons.
- Challenge: at 20 pixels, the first bats and hanging spiders read as smudges, and the stitched close button looked busy. Those icons got larger bats, small pumpkins, or a single drip instead.
- Verified in a headless browser at 3x zoom on the phone header, feed actions, reader toolbar, and menu: 37 Kiroween icons visible and 0 plain ones; switching to Everyday showed the plain set.

**2026-12-03, trailers written to the trailer guide.**

- Built: every trailer is cut from the book's own opening in the guide's order: an intriguing first line, the world, who we follow, the trouble, short tense lines, and a question the book leaves open, then the title and author. Widely read books show a Popular mark with the library's real download figure, and the most-liked spoiler-free comment follows as "Readers say".
- Challenge: on real books, the first version picked lines from scanned pages with split words ("excite-ment") and loose punctuation, half-quoted dialogue, contents lines in capitals, and two-word exclamations. Those are now skipped, and a beat with nothing good is left out instead of filled.
- Verified: unit tests for beat order, exact quoting, the opening-only rule, the lead character, and the Popular thresholds. A run over the 14 most popular cached books was read by hand. In the browser, Frankenstein played 7 lines, then "Popular: 214K downloads on Project Gutenberg in the last 30 days", then "Readers say: That opening letter gave me chills."

**2026-12-03, scored sound.**

- Built: an original BrainCandy opening sting ("ta-dum": two timpani strokes, a low boom, a brass-like chord swelling open, and candy bells) as the Candy curtains part. Music now follows the mood of each passage instead of one track per chapter, falls silent at scene breaks, and comes back with the next scene. Rare cues mark turns in the story (tension, intimacy, revelation, reflection), a closing score plays at the end of the book, and music and atmosphere step back while a voice reads.
- Challenge: the sounds could not be heard in the sandbox, so each one was rendered offline in headless Chromium and measured. The first chord died away in under a second and the tension cue sat above the music. The envelopes got a hold stage and the levels were rebalanced against the measured music (about -36 dB average, -15 dB peaks). On Dracula, the journal's many entry headings cut the music every few paragraphs, so silences are now spaced at least 12 blocks apart.
- Verified: unit tests for full coverage, silences, the tension cue, and no flicker. Offline renders: opening peak 0.38 before the cue level, with no clipping or invalid samples. A spectrogram showed the energy between 150 and 500 Hz with a soft top. In the browser, switching to Candy with sound on started the sting 2.18 seconds later as the curtains parted (2.2 seconds), and nothing played with sound off.

**2026-12-03, translation on phones.**

- Built: phones now get the Translate button too. The first time, BrainCandy states the download size (about 119 MB for Spanish) and asks; the model then runs in a background worker on the phone and keeps working offline. The paragraph on screen is translated first, and the next ones are ready before the reader gets to them.
- Challenge: in headless Chromium, the browser's own translator check never answered, so the button never appeared there (the same thing could happen on a real device). The check now gives up after 3 seconds and falls back to the device model. A probe first confirmed the model runs in a module worker: it loaded in 2.6 seconds and translated two long sentences in 1.1 seconds.
- Verified: unit tests that phones offer only languages with a model, that no model is downloaded before the reader agrees, and that paragraphs are split into whole-sentence pieces. In a 390x844 browser: 0 requests to the model hosts before consent, the download finished, Spanish translations appeared under the paragraphs ("Os alegraréis al oír que ningún desastre…"), and after a reload translations came back without a prompt.

**2026-12-03, the ghost teaches Candy on the stage.**

- Built: the first-time Candy guide is now a little performance instead of a box. The ghost flies to the middle and taps, sweeps sideways between two arrows, glides up and down the left edge (turned to point at it) for brightness and speed, does the same on the right for sound, and jumps twice for double tap. A caption floats under it; a tap moves on, it also moves on by itself, and Skip is always there.
- Challenge: the ghost stayed in the top-left corner. The stick-figure theatre registers `--x` and `--y` as length properties for the whole page, so the tutorial's percentage positions were invalid and fell back to 0. The tutorial now uses its own property names.
- Verified in a 390x844 browser: screenshots of all five steps showed the ghost at each place, the glowing edge on the matching side, and the arrows for the swipe; the guide closed after the last tap and was remembered.

**2026-12-03, trailers with sound.**

- Built: a speaker button on every trailer. Once the reader turns it on, each trailer plays its opening scene's atmosphere and music in its genre, and the BrainCandy sting lands with the title card. It stays on for the visit, and only the trailer on screen is heard.
- Verified in a 1440x900 browser: 0 audio requests before the tap; after it, the hero trailer loaded `wind.mp3` and `ghost-story.mp3` and started both, and 66 synthesized voices of the sting started at the title card.

**2026-12-03, trailers inside the shelf rows.**

- Built: shelf rows stay calm rows of covers. The book a reader scrolls to (or points at with a mouse) opens wider and plays its trailer in place. Only one trailer plays on the page; the featured trailer pauses meanwhile, and a shelf scrolled off screen stops.
- Verified at 390x844 (touch) and 1440x900 (mouse): after a sideways scroll or a hover, 1 trailer played in the shelf and the hero showed paused; after scrolling the page away, 0 trailers played in the shelf.

**2026-12-03, your own audiobook and playlist.**

- Built: readers can attach the audiobook they own to their own book and listen while they read, picking up where they stopped. Any book can have a playlist link: Spotify, Apple Music, YouTube, and SoundCloud play in a small player docked under the page, and other links open in a new tab. BrainCandy's own music steps aside while it plays.
- Verified in a 390x844 browser: a text book and a 20-second MP3 were added; the audiobook played (2.9 s after 3 s), resumed at 3.1 s after closing and reopening, and a Spotify playlist link opened `open.spotify.com/embed/playlist/…` in the dock. Unit tests cover the link rules (known services, other https links, and refused `http:` and `javascript:` links).

**2026-12-03, more places and more acting.**

- Built: the stage has 20 scenes instead of 9, each book keeps its own, and trailers now cut between places and actions line by line. Quiet passages in Candy get quiet actions that fit the place instead of a figure standing still, and props (a lamp post, a tree, a fence) give those scenes somewhere to happen.
- Challenge: the first lighthouse and mountain castle were drawn too high and were cropped in wide frames, which show only the lower two thirds of the scene. A gallery page of every scene made this visible; both were moved down. A test sentence about a letter kept choosing "write", so the variety test uses a sentence with no action.
- Verified: unit tests that every trailer line has a scene with more than one action, and that plain passages vary by passage and stay the same for the same passage. The Dracula trailer now runs through five scenes (snow, storm, snow, night, snow, each with different acting); screenshots of a Frankenstein trailer showed a snowy village with a sledge, a lighthouse at sea, and mountains with a tree.

**2026-12-03, sound that behaves.**

- Built: sound now pauses when the page is hidden or left and resumes on return, trailer and reading sound are separate (reading sound is on by default and remembered), and the opening sting was redesigned to build suspense before "ta-DUM", played alone and louder, only as the Candy curtains open.
- Challenge: a quick off-and-on left a delayed stop that silenced the restarted sound, and the trailer engine kept its audio device after the reader left the home page. The engine now cancels pending stops and listens to the page's visibility.
- Verified: in a 390x844 browser with the audio contexts tracked, home with trailer sound on was running, hidden was suspended, and visible was running again; after opening a book the trailer engine was suspended and the reader's was running with sound on by default; hiding the reader suspended both. The new sting rendered offline peaked at 0.82 with no invalid samples, the rise peaking just before the hit at 1.4 s.

**2026-12-03, music that fits the book.**

- Built: BrainCandy now reads what kind of book it is from its own words (a story, a dark tale, or a book that talks to the reader) and fits the stage, sound, and music to it. A self-help book sits in a warm study with calm piano; only dark books fall back to the mystery score.
- Challenge: the first dark threshold called Maid Marian dark. Measuring every cached book showed the ghost and horror titles at 2.5 to 20 dread words per 1,000 and almost everything else under 1.5, so the line moved to 2.5. A self-help text that says "fear" in every paragraph still counted as dark, so books that talk to the reader are never dark.
- Verified: unit tests for the measures and the score. In the browser, a self-help text added as an own book loaded `room.mp3` and `gymnopedie-no-1.mp3` in scroll and Candy, and Candy showed the study with a fire.

**2026-12-03, scenes that let go, and the holiday on stage.**

- Built: a scene now fades within a few paragraphs once the text stops supporting it, figures act each passage's own words (or a quiet action that fits the place) instead of repeating the last one, and the Kiroween stage gets glowing jack-o'-lanterns, bats, and a cobweb.
- Challenge: the first decorations were drawn into the scene, which tall phone screens crop at the sides, so the pumpkins vanished in Candy. They now sit in their own layer pinned to the frame's corners.
- Verified: atmosphere runs on real chapters before and after (Dracula: night 34 blocks became 17 and 4 with breaks; at sea 36 became 18); all unit tests pass; screenshots of Candy and a trailer show the decorations, and a passage about a late train put a train on stage.

**2026-12-03, things the figures use.**

- Built: when a passage names everyday things (bread and tea, apples and flowers, a key, a hammer, coins, a pot of soup, and 18 more), up to two of them appear on a little table beside the figures, each a few strokes with one colour, the cup and the pot steaming.
- Challenge: in Candy the director places figures around a centre of 0, but the side props were clamped to the trailer stage's 0 to 100, so a bare tree landed beside the table. Props now take the stage's bounds from whoever draws them.
- Verified: unit tests for the lexicon (most mentioned first, at most two, "a sweet smile" is not candy). In Candy, a short story about a kitchen showed bread and a steaming cup, then an apple and flowers on the table, with the tree on the other side.

**2026-12-03, trailers that are heard one at a time.**

- Built: trailers now play with sound from the start, with a voice-over reading each line, and only the trailer being watched is heard.
- Challenge: on a phone, the featured trailer's music played on under the shelves. Counting the looping sounds in the browser showed a music track that never stopped: restarting the engine replayed the last track without its owner, creating a second copy. Trailer stops also used the 6-second musical fade, so a pause sounded like no pause.
- Verified on a 390x844 touch screen with the looping sounds counted: 2 loops (scene and music) while the featured trailer played, 0 with it half off screen, 2 back in view, and 0 after a tap paused it; the first line was spoken after the first tap.

**2026-12-03, an opening animation, varied heading decorations, and phone fixes.**

- Built: the ghost logo now opens the app (it shakes its head, "BOOOO" tumbles out, then it smiles holding its candy); headings get 14 different small Halloween touches; narration and translation were fixed for phones.
- Challenge: the first heading picks came from a hash, and three Library headings landed on the same crossbones, which read as a close button. The app's own headings now each have a chosen design, and the bones were redrawn with knobbed ends. The splash letters were white on the white ghost, so they became orange with a dark outline.
- Verified: frames of the splash at 0.3 to 3.2 s and no splash on a second load in the visit; screenshots of the Library and the reader's Menu with every heading decorated differently; unit tests with a stand-in device voice for the blocked voice and the cancel-then-speak delay.

**2026-12-03, a clean opening sting and a narrator at a normal pace.**

- Built: a single "ta-dummm" opening sting with its own player and switch, a separate narration speed, gapless narration in every mode, narration volume down to zero, a Translate switch in Reading settings, and borderless trailer controls with a narrator mute. In trailers the narrator now speaks first and the line follows.
- Challenge: the owner heard the layered orchestral sting as too much for seven seconds, and narration had slowed because it followed the reading speed. The sting was rebuilt from one impact, measured in ffmpeg for length and peak, and the voice got its own speed setting.
- Verified: in headless Chromium with scene sound off, opening Candy played `opening.mp3` once; with the sting switched off, nothing played. A 390x844 screenshot shows the paused featured trailer with autoplay, narrator and sound icons in the bottom-right corner, clear of the line text.

**2026-12-03, search in the book and a haunted settings panel.**

- Built: search inside the book (Menu on phones, a toolbar button on wide screens), the offline download and decorated headings on the About this book page, and a haunted Reading settings panel where the creatures live on the headings.
- Challenge: the first drips were a line under each setting name, which read as links; they became drops hanging off the letters, at a different place on each row. Dark creatures disappeared on dark pages and the white ghost on paper, so each got a faint outline.
- Verified: searching "Elizabeth" in Frankenstein found places in the open chapters at once, then 80 across the book while the rest loaded; picking a result put that paragraph on screen at 390x844 and 1440x900. Screenshots of the settings panel in the paper and dark themes.

**2026-12-03, pets on stage and a bow at the end of the book.**

- Built: dogs, cats, birds and rabbits that join the cast when the passage has them, and a curtain call where a gentleman in a top hat walks in, lifts his hat and bows when the book ends.
- Challenge: the stage pauses figures with a play-state rule that the pets' animation shorthands would have overridden, so the pets inherit the stage's play state. The gentleman's hand had to stay on his planted cane while his body bends, so the arm's two joint angles were solved for the standing and bowing poses. A running figure's legs covered the dog, so pets on the move go further ahead.
- Verified: unit tests for the pet lexicon and its reason; screenshots of a dog trotting beside a runner, a cat walking along, a bird by a seated figure, and the curtain call frozen at nine moments from walking in to the hat back on.

**2026-12-03, natural voices on the device.**

- Built: three natural narrators (Kristin, Norman, Cori), trained on audiobook narration, that download once with the reader's consent and read in every mode and in trailers.
- Challenge: the planned Kokoro voice could not ship. Its JavaScript library bundles a GPL phonemizer, and in the browser it ran slower than real time on a fast server core. Measuring both before building the interface saved a feature that would have stalled on phones. Piper voices were 4.5 times faster than real time on one thread, and our own dictionary-based phonemizer replaced the GPL one.
- Verified: in headless Chromium the download showed its progress, then Kristin read scroll mode and Cori read Candy with 0 to 11 ms between sentences, including between passages once the next passage's opening was prepared ahead.

**2026-12-03, round 8: the owner's phone review.**

- Built: a sting that thumps instead of cracking, natural voices named Woman and Man that prepare further ahead, go silent when the page is hidden, and read trailers; a reading-mode wheel; full screen by default; double tap for larger text; a Completed row; a "What would you like to read?" box that reorders the home; picture-book covers on kids' shelves; the cartoon bundle on a stick; and a curtain call facing the reader.
- Challenge: on Android, `speechSynthesis.pause()` does nothing, so a voice read on after the reader left the browser. Reading now pauses itself when the page is hidden. The sting's crack was measured as energy above 2 kHz and cut by 20 dB.
- Verified: the trailer's device voice said only "Frankenstein. By Mary Wollstonecraft Shelley."; Candy with a natural voice had 0 to 5 ms between passages; double taps stepped the text 19, 22, 25, 28, 15; "detectives and murder mysteries" put mystery collections first in Picked for you; frames of the gentleman facing the reader through his bow.

**2026-12-03, AI cover paintings and a recorded trailer voice.**

- Built: Cloudflare Workers AI paints a cover for each book (FLUX.1 schnell) and records each trailer's voice-over (Deepgram Aura), once, within daily budgets, kept in the database for every reader after.
- Challenge: the first painting printed the title on the art and misspelled the author, and kids' paintings added made-up words; the prompt now describes a wordless scene and leaves the title to the app's own type. The first painted covers also hid behind a 15-minute cached "not found", and a cover still waiting showed a broken-image icon on desktop; the missing answer is now re-checked each visit, and a painting shows only once it has loaded.
- Verified: a local run made 44 paintings (about 22 KB each) and 11 voice lines; trailers played the recorded lines; screenshots of painted covers on the Vampires and Gothic shelves with the title in the app's type.

**2026-12-03, round 10: the brainstorm, built.**

- Built: haptics (thunder after lightning, knocking, heartbeats), 13 spot sounds for what the text names and rain that builds with it, five holidays from more cultures with a theme menu, four new stage places, and eight new actions.
- Challenge: Android ignores vibration that is not tied to a visible event, so thunder is tied to the stage's own lightning strikes. A theme can only have its own books if each book belongs to one theme, so the Christmas and Hanukkah pools were filled before launch. The trailer tests caught "breakfast" being read as a dramatic eating scene.
- Verified: in headless Chromium, the storm story vibrated with thunder twice and the knock once; the knock and door-slam sounds played once each at their paragraphs; the theme menu switched to Christmas and Hanukkah with their own books first; a test book showed the new places and actions on the Candy stage.

**2026-12-04, round 11: covers on first load, one trailer voice, offline downloads.**

- Built: the server tells each page which books have a painted cover and which trailers are fully recorded, so covers paint on first load; a trailer uses the recorded voice only when every line is recorded, otherwise one device voice for the whole trailer; Start reading and opening a book prepare the first sentences; the natural voice stays ready for 10 minutes; Candy moves on by itself if a voice stalls; downloads keep the reader page and its scripts so downloaded books open offline; six picture-book scenes for kids' books.
- Challenge: covers were probed one by one and an old cached "not found" hid new paintings until a carousel trailer played; a trailer switched voices mid-way when only some lines were recorded; downloaded books failed offline because the reader's scripts lived in a versioned cache that a new release cleared.
- Verified: on a desktop home page 100 painted covers were complete on first load with 0 not-found answers, and the hero showed the fully recorded trailer first; a downloaded book opened with the network off; kids' Candy stage showed the night picture-book scene.

**2026-12-04, trailer narrator recorded ahead of time.**

- Built: the first 18 trailers of the Kiroween and Everyday feeds (111 lines) recorded with the app's own natural voice, stored like the Workers AI lines, so they play at once on any phone in one voice.
- Challenge: on submission day Cloudflare refused every call as "allowance used up" while its dashboard showed 0 used. The first recording read an author as "Arthur Conan Doyle 1859-1930 author"; the spoken title line now drops dates and roles.
- Verified: in headless Chromium the phone feed played The Turn of the Screw's recorded lines in order (8.2 s, 11.1 s, 10.3 s, matching the files), the desktop hero played The Upper Berth in its Workers AI voice, and the voice route served each book's recorded files byte for byte.

**2026-12-04, the studio narrator.**

- Built: book narration recorded ahead of time with Kokoro-82M, one clip per sentence found by a key made from its text, played on the phone with sentences fetched ahead, kept behind, resumed within a sentence, and following chapter jumps; Frankenstein and Middlemarch's opening chapters and the top trailers are recorded in the same voice.
- Challenge: the owner disliked every voice made on the phone, and Cloudflare was refusing calls. Reading the table of contents aloud would have been tedious, so recording starts at the first story chapter; headings such as "CHAPTER IV." are spoken as "Chapter four." A first-time open had no saved place to prepare from, so preparation follows the reader's place.
- Verified: in headless Chromium at phone size, sound came 9 ms after Listen, 5 to 7 ms between sentences, Play resumed 0.4 s before where Pause stopped in the same sentence, a chapter jump spoke the new chapter 37 ms after the tap, and Candy swipes spoke within 126 to 137 ms with no new download. Every clip's speaking rate sat between 14 and 17 characters a second, so no words were skipped.

**2026-12-04, the final pieces: one voice that leads, a landing page, and a richer stage.**

- Built: narration that runs pages ahead with the Candy stage following the voice; studio narration for the demo books (Dracula, The Red Fairy Book); a landing page with crawling creatures, the witch-hat ghost and a pull-chain light switch that sends the creatures into hiding; scan page furniture left out and broken encoding rejected; a reading-mode switch that shows the current mode; comedy and tragedy masks on the curtains; Ramadan and Eid (set by hand), Nowruz, and Enkutatash with Kiroween from Halloween to February; stage creatures chosen by scene, office and sunrise sets for business and self-help books, and a kids' music set.
- Challenge: Candy restarted the voice for every passage, so a voice made on the phone ran dry after the first; the fix made the voice the clock and the stage its view. Background processes do not outlive a sandbox command, so the recording ran in the foreground in three workers. The first test files for book kinds were too short for the 200-word sample, so they read as stories.
- Verified: in headless Chromium, Candy ran across passages with 4 to 15 ms between sentences; the landing page redirect, the switch, and the creatures hiding; the mode switch both ways; the masks splitting as the curtains open; holiday windows by tests and previews; creatures on Dracula's night stage, the office for a business text, and the sunrise for a self-help text.

## 9. Submission Checklist

### Requirements (from Kiroween)

- [x] Code repository with `.kiro` directory
- [x] Show how specs were used
- [x] Show how hooks were used
- [x] Show how steering was used
- [x] Functional application URL
- [ ] Repository made public with the MIT license detected by GitHub
- [ ] 3-minute demonstration video, public on YouTube
- [x] Documentation of Kiro features used (this file)
- [x] README (install, setup, usage, architecture, testing), MIT `LICENSE`, `ASSETS.md` audited by the `license-auditor` agent, repository checked with the `public-repo-safety` skill

### What We'll Submit

1. **GitHub Repository URL:** https://github.com/cookingprojs/braincandy
2. **`.kiro/` Directory Contents:**
   - Specs: `braincandy-core/` (requirements, design, tasks), decision log, this file, early planning notes
   - Steering: main rules, product vision, hackathon standards, coding rules, early planning notes
   - Hooks: main-rules reload (session start, after compaction), quality gate
   - Agents: spec-reviewer, license-auditor, a11y-ux-reviewer
   - Skills: asset-licensing, scene-rules, public-repo-safety
3. **Functional URL:** https://braincandy-nine.vercel.app
4. **Demo Video:** `[TO BE FILLED]`
5. **This Documentation:** Complete usage of all Kiro features

### Devpost summary (draft)

**Tagline:** Brain candy, not brain rot. A go-to candy for low attention spans to read books: BrainCandy.

**Inspiration:** while looking for a Kiroween idea we found Books for Treats ([booksfortreats.org](https://booksfortreats.org/)), a non-profit that gives children books instead of candy at Halloween. Their motto: "Feed kids' minds, not their cavities. Give them brain candy." You can learn how to give your own brain candy and download their free kit at http://www.BooksForTreats.org. BrainCandy is our version: a candy that gives no cavities, for readers of every age.

**What it does:** BrainCandy stitches TikTok, Netflix, Threads, Goodreads, Kindle, Audible, Spotify, and an old-fashioned theatre into one reading app. Public-domain books get trailers cut from their own opening lines like a film trailer (an intriguing first line, the world, the trouble, an open question), with a Popular mark and what readers say, shown in a TikTok-style swipe feed on phones and a Netflix-style home on desktop, with Threads-style comments. Readers choose scroll or page reading with follow-along highlighting and scene sound, or Candy, a theatrical page. In Candy the book is performed on a stage: curtains, a scene engine that reads each passage, and a stage director that has jointed stick figures act it out. They fall from cliffs, cross the stage by carriage or sledge, tower as giants, and show feelings with cartoon marks. The atmosphere emerges as you read.

**How we built it:** Next.js, TypeScript, and libSQL on free plans only. It uses a deterministic, explainable scene engine, a pure stage director and planner with property tests, SVG and canvas drawn in code, a curated library of CC0 and CC BY recordings and music mixed with Web Audio, an original synthesized opening sting and story cues, and on-device translation (the browser's own translator, or an OPUS-MT model in a worker on phones). Kiro specs, steering, hooks, custom agents, and skills drove every step; see the Build Timeline above.

**Challenges:** making scenes act out the text rather than decorate it, never covering a word, keeping every service free forever, and real catalog data that rarely contained usable descriptions.

### Demo video script (under 3 minutes)

1. **0:00-0:15. Hook.** "People spend hours in feeds. What if the feed led to a finished chapter?" Show the phone swipe feed: a trailer plays its hook ("It begins in the frozen north. A dark tale of …"), then the title. Swipe to the next one.
2. **0:15-0:35. Frankenstein stitching.** Desktop Netflix-style home: hero, shelf rows. Open comments on a trailer to show the Threads-style threads with a spoiler blur.
3. **0:35-1:05. Reading.** Open Frankenstein in Scroll and turn on Follow along to show the moving highlight. Switch to Pages to show the two-page spread on the same paragraph. Turn on scene sound.
4. **1:05-2:20. Candy.** Choose Candy and let the curtains part on the title card. Show passages with the walking figure, then the sailboat with a face full of wonder. Tap to pause and show the side choices. Drag on the left for brightness and swipe for the next passage. If time allows, show a passage with dialogue (speech bubbles) or a fall.
5. **2:20-2:45. Kiro.** Show `.kiro/specs` (requirements, tasks, decision log), steering, hooks, and agents. Mention the spec-reviewer review that led to the cleanup before Candy.
6. **2:45-3:00. Close.** "Free, open source, MIT. Brain candy, not brain rot." Show the live URL and the GitHub link.

---

## How to Update This File

Each time a Kiro feature is used, add it here with:

- The feature name
- What file, tool, or configuration was created
- The date
- A brief description of how it helped

Add a Build Timeline entry at each milestone: what was built, the challenges and how they were solved, and what was verified.
