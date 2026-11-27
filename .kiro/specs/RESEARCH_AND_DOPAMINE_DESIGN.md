# Research Notes and Dopamine Design Brainstorm

Source limits: most full articles returned HTTP 403, so the findings below come from search-result
snippets only. Treat them as leads, not deep research. Items marked (verify) need a closer look.

## 1. What the research says

### Why TikTok/Instagram feeds hook people
- Variable rewards: most items are mundane, a few are great, and the unpredictability keeps people
  swiping (psychreg.org, uxmag.com "Designing for Dopamine").
- Anticipation drives dopamine more than the reward itself. "Wanting" is dopamine, "liking" is a
  separate system (PubMed, Berridge-style research on appetitive vs consummatory phases).
- Infinite scroll removes stopping cues, so the brain never gets a "done" signal.
- Passive scrolling is linked to worse mood than active use (neurolaunch, secondary source, verify).

### Netflix
- Reduces decisions: rows of small choices instead of one huge catalog (designrush.com).
- Showing too much content up front distracted people from signing up (uxmag.com / choicehacking.com).
- Autoplay measurably increases watching time. A 2024 arXiv experiment found disabling it reduced
  daily watching and session length (arxiv 2412.16040). Defaults are powerful.

### Kindle and Audible
- Kindle lets readers pick what progress info to show: page of total, time left in chapter/book, or
  none (uxplanet.org). Readers often read several books at once, chosen by mood (Kindle UX case study).
- Audible launched Immersion Reading: audio synced with highlighted text (audible.com newsroom).
  It also launched short audio "sound bites" for discovery, combining a narrated sample with a
  summary and an author comment. Both are close to what BrainCandy wants.

### Apple design
- Principles in Apple's HIG material: clarity, deference (content is the hero), progressive
  disclosure (hide secondary actions behind gestures or menus), every element has a purpose.

### Habit design
- Hook Model (Nir Eyal): Trigger, Action, Variable Reward, Investment.
- Duolingo-style streaks: users with 7-day streaks are 2.4x more likely to return next day
  (uxmag Medium article, verify).

### A caution that affects our design
- A Springer study (Psychology, 2021) found that pharmacologically raising dopamine hurt reading
  comprehension. Reading itself already produces slow-building anticipation (suspense, prediction).
  So the goal is not "more dopamine while reading". The goal is to win the moment before reading
  (discovery, hook, starting) and make continuing effortless. Keep the reading screen calm.

## 2. Design principle for BrainCandy

Use the attention tricks of social feeds for discovery and starting, then hand over to a calm,
immersive reading experience. Reward finishing, not scrolling.

## 3. Dopamine ideas (beyond scroll + ambient sound + playlists)

### A. Before reading (discovery, the "wanting" phase)
1. Hook cards: author picks the 3 best sentences or a 30-second scene. The feed is a vertical
   stack of hook cards. Tap to start reading at that exact spot.
2. Trailers: author-approved short videos, as you described.
3. Mood-first browse: "I want to feel: scared, cozy, curious" instead of genre lists.
4. Audio sound bites: 20-second narrated openings (public-domain audio first).

### B. While reading (keep it calm, make continuing effortless)
5. Bite sessions: "5-minute read" picks a stopping point at a scene break. Gives a clear
   "done" signal, which feeds are missing.
6. Cliffhanger carry-over: the last line of a session is shown on the home screen as the
   reason to come back.
7. Living text: words glow or change font by author-tagged context (your horror-word idea),
   limited to a few moments per chapter so it stays special.
8. Layered soundscape: ambience adds layers as tension rises (author-tagged scenes).
9. Synced audio: narration with highlighted text (Immersion Reading style).
10. Hidden discoveries: author easter eggs inside the text (a word that opens a note, sketch,
    or sound). This is a variable reward that serves the story.

### C. After reading (investment and social)
11. Reading Card: a shareable, good-looking card at chapter or book end (quote, time read).
12. Public underlines: "214 readers underlined this line." Social proof inside the book.
13. Gentle streaks: pages-per-week goals with no shame, no loss messaging.
14. Gift a book: send a book to a kid or friend. This is the Books for Treats link.
15. Halloween mode: on October 31, a Books for Treats flow for parents and teachers.

### D. For authors
16. Spark notes: readers send a short thank-you that appears on the author dashboard. The
    author gets the dopamine too, which keeps them publishing.
17. Chapter drop-off chart (anonymous), so authors see where readers stay or leave.

## 4. Feed algorithm sketch (no AI trained on book text)

Signals (behavior only, never book content for training):
- Strong: finished chapter, finished book, re-read, saved, shared, returned next day.
- Medium: dwell on hook card, started reading after a trailer.
- Weak: taps, scroll speed.
- Negative: skip within 2 seconds, close within first page.

Ranking:
1. Candidate pool from reader taste (what similar readers finished) plus mood tags.
2. Score by predicted completion, not clicks.
3. Cold start fix: reserve about 20% of feed slots for books with few readers, picked by an
   explore/exploit method (Thompson sampling). A new book gets a fixed number of impressions
   and is promoted based on completion rate. This is how new authors meet fans.
4. Diversity rule: no more than 2 items in a row from the same author or genre.
5. Transparent "why am I seeing this" label on every card.

AI use: tag matching and metadata only. Authors opt in. Book text is never sent to third-party
models and never used for training.

## 5. Free content for launch (verify licenses before use)
- Text: Project Gutenberg public-domain books (Frankenstein, Dracula, Poe, Lovecraft fit Halloween).
- Audio: LibriVox public-domain recordings.
- Sounds: Freesound / Pixabay (check each license, prefer CC0).
- Verify each source's terms and the public-domain status in your country before bundling.

## 6. Open decisions
- Which 10 starter books and which hook-card format.
- Whether kids mode ships in the first version.
- Whether accounts are required to read (recommend no, accounts only to save and publish).
