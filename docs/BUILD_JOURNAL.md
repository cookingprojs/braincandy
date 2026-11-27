# Build Journal

Dated record of what was built, what went wrong, and how it was solved. It is the source for the Kiroween submission write-up (what it does, how we built it, challenges, accomplishments, what we learned). Entries record only what actually happened.

## 2026-11-20 to 2026-11-27: Planning

- Turned a 53-page product specification and its amendments into steering files (`product-vision.md`, `hackathon-standards.md`, `main-rules.md`) and a numbered requirements spec (R1 to R12) before writing code.
- Set up custom agents (spec reviewer, license auditor, accessibility reviewer), skills (asset licensing, scene rules, public-repo safety), and hooks that reload the main rules after a context reset.
- Researched sources and licenses before choosing them: Project Gutenberg and the Internet Archive for books, FLUX.1 schnell (Apache-2.0) for future cover artwork.

## 2026-11-27: Content pipeline and scene engine

**Built**

- A parser that turns any plain text into chapters, paragraphs, and sentences without changing a word.
- A deterministic scene engine that reads the text and decides where the story is (forest, sea, graveyard), the weather, the time of day, the mood, and what characters are doing. Every decision records the words that caused it.
- Live book fetching from Project Gutenberg and the Internet Archive. Nothing is bulk-downloaded. Each book passes three checks before it is shown: rights confirmed by the library's own record, real readable English text, and (for scans) text that belongs to that title.

**Challenges**

- The Gutendex catalog service blocked or rate-limited requests. We moved to Project Gutenberg's own catalog files on its official mirror and stored only the index (titles, authors, subjects) in the database.
- On the Internet Archive, the "public domain" label is set by uploaders. A modern comic was marked public domain. We now require the Archive's own copyright status and publication before the US cutoff (1930 in 2026).
- In its first run on _Frankenstein_, the scene engine read "rain still fell" as a character falling. An exclusion list fixed it.
- One library dominated the feed because its download counts are larger. Books are now ranked within each library and the libraries are interleaved.

**Review**

- The spec-reviewer agent found that the scan cleaner deleted real words ("I", "mix"), hyphen joining changed words, and loose word matching read "window" as wind. All were fixed with regression tests.

**Result**

- 26 verified books ready on the first live run, including _Frankenstein_, _Dracula_, Poe, _The Turn of the Screw_, _Jekyll and Hyde_, _The Phantom of the Opera_, and Blackwood's _John Silence_. Scans with broken text were rejected automatically.

## 2026-11-27: First screens

**Built**

- Continuous discovery feed with one book per screen. The opening of the visible book and the next book are fetched in the background, so Start reading opens instantly.
- Book page with length, price, rights statement, and a link to the original.
- Scroll reader that starts at the first real chapter, shows the book's italics, loads chapters ahead, and saves the reading position in the browser.
- GitHub Actions runs formatting, lint, type check, tests, and a production build on every push.

**Challenges**

- Library catalog notes ("307 pages, 20 cm") were showing as book descriptions. They are now detected and hidden.
- New readers landed on a title page and a contents list. The reader now opens at the first story chapter; the opening pages remain in the chapter menu.

**Verified**

- In a headless-browser test on phone and desktop sizes, scrolling, reloading, and reopening returned to the same paragraph.
