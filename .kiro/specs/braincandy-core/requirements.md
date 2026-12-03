# Requirements: BrainCandy Core

Source of truth for intent: `.kiro/steering/product-vision.md`. Standards: `.kiro/steering/hackathon-standards.md`.

## R1. Content ingestion
- R1.1 The app extracts text from any written content (books, chapters, stories, uploaded or fetched text) and renders it on the stage. The pipeline is content-agnostic, so every text works with every feature.
- R1.2 Sources are plugged in through adapters (public-domain and openly licensed catalogs, author uploads).
- R1.3 Each item records source, license, and permission metadata.
- R1.4 Content is split into chapters and reading blocks. Original text is never modified.
- R1.5 The catalog supports hundreds of books without per-book code changes.
- R1.6 Third-party media (audio, art, fonts, libraries) must be free for commercial use: public domain, CC0, or permissive licenses (MIT, Apache-2.0, BSD). No NonCommercial or NoDerivatives licenses. Attribution-only licenses are allowed when the attribution is recorded.

## R1b. Initial population and default theme
- R1b.1 On first run, the catalog is seeded automatically from free public-domain and openly licensed libraries (for example Project Gutenberg, Standard Ebooks, Open Library, Wikisource), so the app is never empty.
- R1b.2 Seeding is repeatable, runs through the ingestion adapters, and records source and license per item.
- R1b.3 For this release, the default recommendations and the "Recommended for you" feed are Halloween-themed (gothic, horror, ghost stories, mystery, folklore). Personal signals refine them as they accumulate.
- R1b.4 The default theme is a configuration value, so other seasons or themes can replace Halloween without code changes.

## R2. Discover
- R2.1 Discovery shows trailers with cover, title, author, genre, mood tags, spoiler-free description, like, comment, share, save, and start-reading actions.
- R2.2 Trailers autoplay and advance automatically by default.
- R2.3 The user can pause, mute, disable autoplay, leave, or start reading at any time. The setting persists.
- R2.4 Recommendations use genre, mood, saved books, likes, and selected interests. Results are relevant and varied.
- R2.4a Discovery is a continuous, retention-oriented feed. It loads more recommendations as the user continues and keeps surfacing books worth reading. Every item leads to real reading, so engagement turns into reading rather than empty scrolling.
- R2.4b The feed never blocks leaving and never uses deceptive controls or pressure. Users can always stop, mute, disable autoplay, or start reading.
- R2.4c Return visits are supported by "continue reading", saved books, and fresh recommendations.
- R2.5 Trailers do not reveal major plot twists or endings.
- R2.6 Trailers are created by authors and the community. Authors and community members can upload or link a trailer to a book.
- R2.7 For the MVP's public-domain catalog, where no author exists, the project team creates the trailers. They use original or commercially free assets and are labeled as project-made.
- R2.8 A book without a trailer still appears in discovery with a cover card and is readable.
- R2.9 On phones, discovery is a vertical swipe feed, one book per screen.
- R2.10 On desktop, discovery is a home screen with a featured book (hero) at the top, showing its trailer when one exists, followed by shelf rows (for example "Ghost stories", "Short reads") that scroll sideways. More rows load as the reader scrolls down.
- R2.11 Shelf rows are built from book data (subjects, length, popularity) for any catalog, not hand-picked lists.

## R3. Community
- R3.1 Like and unlike. Comments are hidden until opened. Replies are one level deep.
- R3.2 Comments can be flagged as spoilers and are hidden behind a reveal control.
- R3.3 Report content. Share by link and native share sheet where supported.

## R4. Read
- R4.1 Page mode and scroll mode over the same content. Switching preserves position.
- R4.2 Font size and family, line and paragraph spacing, margins, and light, dark, warm-paper, and high-contrast themes.
- R4.3 Bookmarks, chapter navigation, progress persistence, full-screen mode.
- R4.4 Optional auto-scroll with start, pause, resume, speed, and stop.
- R4.5 Toolbar hides during reading and returns on tap. Main navigation is hidden during reading.

## R4c. Candy (the theatrical page)
Perform mode is renamed Candy, shown with a Halloween candy icon. Everything in R4b applies, plus:

- R4c.1 No visible playback buttons. Tap pauses and resumes. Swipe left or right moves to the next or previous passage.
- R4c.2 Slow vertical swipes adjust settings. Left side: brightness (default) or reading speed. Right side: volume of background music (default), atmosphere sounds, or narration when it is available. A small label shows which setting is changing, and the choice can be switched.
- R4c.3 After the curtains open, they leave the screen and the stage is full screen. Text is larger than in the other modes. A passage always fits on screen without scrolling.
- R4c.4 Every gesture has a keyboard equivalent and an accessible control in Reading settings.

## R4b. Perform mode
A third reading mode next to scroll and pages. The screen is a stage: the book is shown one passage at a time while the scene around it performs. Scroll and page mode are unchanged.

- R4b.1 Perform is chosen from Reading settings (Scroll, Pages, Perform) and shares the one reading position (R4.1). Switching modes keeps the place.
- R4b.2 Opening: a dark stage with red curtains that open. Then a title card (title and author). After the passage pause, the first passage appears. A Skip intro control jumps straight to where the story starts (the first story chapter, past the title page and contents). With reduced motion the curtains fade instead of sliding, and a tap skips the opening.
- R4b.3 Passages: the stage shows one passage at a time, chosen from the text in reading order: a paragraph, or a run of whole sentences when a paragraph is long. Perform only chooses what is on screen and when. It never changes, reorders, restyles, or animates the words by meaning. Passages appear and leave with a gentle fade.
- R4b.4 Timing: each passage stays for its reading time at the reader's pace (words per minute, shared with follow-along), plus an adjustable pause between passages. Play, pause, previous, next, and speed are always available. The reader can stay on a passage as long as they like.
- R4b.5 Staging: the layout is planned per passage. Text is placed where the scene leaves room (for example above the figures, or to one side of them) instead of a fixed column, and it never overlaps figures or other stage elements. Text stays readable at the reader's text size, with enough contrast over any backdrop.
- R4b.6 The scene engine (R5) picks the backdrop, atmosphere, figures and their action, the signature accent, and the sound texture for the current passage. Atmosphere emerges gradually (R6.2). Figure count and format follow the scene (R6.4, R6.5).
- R4b.7 Sound follows the scene (R7.1-R7.3) and never starts without the reader turning it on. A chapter playlist control appears only when the chapter has a playlist link (R7.5).
- R4b.8 Each layer (figures, atmosphere, sound) can be turned off. With every layer off, Perform still shows the passages on a plain stage.
- R4b.9 Keyboard: space plays or pauses, arrow keys move between passages. Controls hide while performing and return on tap, like the reader toolbar.

## R4d. Narration
- R4d.1 Narration uses the device's own voices (Web Speech API): free, unlimited, and works offline. Hosted voice services are not used, because their free plans are non-commercial and far too small for whole books.
- R4d.2 The spoken sentence is highlighted in every mode and drives the reading position (R7.4a-d).

## R5. Scene context engine
- R5.1 For any book, derive scene context (environment, time of day, weather, mood, actors, actions) from the text with a deterministic rules approach. Output is explainable.
- R5.2 Every scene decision exposes the reason it was made (matched terms or rule).
- R5.3 No hand-placed paragraph triggers. Optional author hints may refine results but are not required.
- R5.4 The engine runs on any catalog book without per-book work.

## R6. Living pages
- R6.1 Atmosphere (snow, rain, mist, forest, ocean, night, fireplace, and others) follows scene context in Automatic mode. Manual selection overrides. Off is available.
- R6.2 Atmosphere emerges gradually and respects reduced motion.
- R6.3 The reading layout adapts around illustrations. Text remains readable, unchanged, and position-stable.
- R6.4 Illustration format (still, loop, short animation) is chosen by scene fit.
- R6.5 Stick-figure performances use scene-dependent figure counts and placement. They never overlap text.
- R6.6 Small selectively colored accents with whimsical motion appear in illustrations.
- R6.7 Reader can independently disable performances, animation, and illustrations.
- R6.8 In scroll and page mode, ambient sound and a soft atmosphere layer are optional and stay behind the text. The full stage (curtains, placed passages, stick-figure performances) lives in Perform mode (R4b).

## R7. Immerse audio
- R7.1 Ambient player: play, pause, volume, seamless loop, gentle crossfades.
- R7.2 ASMR textures are selected automatically from scene context using an open-source library with documented licenses.
- R7.3 Sound never starts without user consent. One soundscape source at a time with no conflicts.
- R7.4 Narration via device text-to-speech with play, pause, speed, stop, and optional highlighting. Return to silent reading keeps position.
- R7.4a Narration and highlighted reading are combined. The currently spoken or read word and sentence are highlighted in the text.
- R7.4b The highlight position is the single reading-position signal. The scene context engine (R5), atmosphere, ASMR, illustrations, and performances read from it to know which scene is current.
- R7.4c Reading speed is adjustable. Auto-scroll (R4.4) uses the same speed and highlight position, so scrolling, narration, and scenes stay in sync.
- R7.4d Without narration, the highlight advances at the chosen reading speed, so scene tracking works in silent reading too. Manual scrolling updates the position, and the highlight can be hidden.
- R3.4 Trailer comments are presented as threaded conversations, like a discussion thread per book (one reply level, per R3.1).
- R7.5 Chapter playlist links open externally. The app works without them.

## R8. Presets and settings
- R8.1 Presets: Quiet, Atmosphere, Story Theatre, Soundscape, Read Along. Each feature remains individually adjustable.

## R9. Author publishing and physical books
- R9.1 Authors can publish books. Each book is free or priced, in digital and/or physical form.
- R9.2 Public-domain books are free to read. Copyrighted books are purchased from the author.
- R9.3 Physical copies are print-on-demand. Orders for physical books are aggregated across authors. When the combined threshold is reached, one bulk print request is made to reduce cost.
- R9.4 Listings show cover, title, author, format, price, shipping estimate, threshold, progress toward threshold, and status.
- R9.5 Publishing is free for authors. Authors keep full copyright and ownership of their work. The platform takes no royalty or commission from authors' sales, so prices stay affordable. Authors set their own price, including free.
- R9.5a Print costs are split among authors by a documented, transparent formula: direct costs per title, shared costs pro rata, volume discounts passed through by units. The buyer sees the full price breakdown (author price, print cost, shipping) before committing.
- R9.6 If a threshold is not reached, buyers are not charged, or are refunded.
- R9.7 Checkout is a demo. It runs the full purchase flow (price breakdown, order record, library entitlement, threshold progress) through a payment-provider interface with a demo implementation. No money moves and no payment data is collected. The checkout and order confirmation clearly say "Demo checkout, no payment is taken." A real provider can be added behind the same interface later.

## R10. Quality
- R10.1 Keyboard accessible, labeled controls, screen reader support, sufficient contrast.
- R10.2 Mobile-first responsive layouts.
- R10.3 Failed asset loads show fallback states without breaking reading.
- R10.4 All asset and dependency licenses are documented in `ASSETS.md`.
- R10.5 Engagement signals are recorded privately in a minimal way: trailer completion, book starts, saves, reading continuation, return visits. No coercive mechanics.

## R13. Your own books
- R13.1 Readers can add a book they already own (plain text or EPUB) when it is not in the public-domain catalog, and read it in every mode, including Candy.
- R13.2 Uploaded books stay on the reader's device. They are never uploaded to the server or shown to anyone else.
- R13.3 The parser, scene engine, and all reading features work on uploaded books exactly as on catalog books.

## R14. Offline
- R14.1 The site is installable as an app (web app manifest and service worker).
- R14.2 Readers can download a book for offline reading: all chapters are stored on the device, with storage use shown and a way to remove downloads. Narration works offline with device voices.

## R15. Translation
- R15.1 One-tap translation of the current passage or page into the reader's language, done on the device where the browser supports it (Chrome and Edge built-in Translator API). Where it is not supported, the control is hidden or explains what is needed; it never appears as a dead button.
- R15.3 Phones and other browsers without a built-in translator get the same button, backed by a translation model that runs on the device. The reader is told the download size and agrees first; the model is kept for offline use; the paragraph on screen is translated first and the following ones ahead of the reader.
- R15.2 The original words remain the book; translation is shown as a reading aid beside or in place of the passage, clearly marked, and can be turned off.

## R16. Sound library and music
- R16.1 Ambient and ASMR sounds come from a curated library of recordings licensed for commercial use (CC0, or attribution-only with the attribution in ASSETS.md), replacing the synthesized beds where a recording exists.
- R16.2 Background music: curated tracks licensed for commercial use, chosen per chapter by the scene engine's mood and setting. Music, atmosphere, and narration have separate volumes. Nothing plays before the reader turns sound on.
- R16.3 Mixing rules: gentle levels, slow fades, no sudden loud sounds, and no more than one music track and one atmosphere at a time.
- R16.4 The score: an original opening sting as the Candy curtains part; music that follows the mood of the passage, not one track per chapter; deliberate silences at scene breaks; short emotional cues where the mood turns (tension, intimacy, revelation, reflection), kept rare; a closing score at the end of the book; music and atmosphere step back under narration; a compressor keeps the mix even. All cues are synthesized in the browser and original.

## R17. Trick or Treat (reading treats)
- R17.1 Readers earn treats for the pages they read in every mode (calculated from words read), with milestones along the way.
- R17.2 Treats are never taken away, there is no penalty for a missed day, and no pressure messages. A reader's profile shows treats and finished books, and can be shared as an image or link.

## R18. Recommendations and profile
- R18.1 Filters on the home page like Netflix (genre, mood, length).
- R18.2 Interested and Not interested on books, and an editable "what I want to read" box, build a taste profile stored in the browser that reorders the feed.
- R18.3 A reading dashboard: progress, finished books, time read, treats.

## R19. Notes and highlights
- R19.1 Readers can highlight text and add notes in every mode, stored in the browser, listed in Contents, and exported.

## R20. Trailers
- R20.1 Each trailer opens with a spoiler-free hook about what the book is about, then the title and the author.
- R20.2 No play button is shown on trailers; tap pauses and resumes.
- R20.3 Each trailer follows the trailer guide, in this order: an intriguing first line (a specific situation, character, strange fact, contradiction, or dilemma; never a generic rhetorical question), the world and the person we follow, the complication without explaining it, short tense lines, an unanswered question, then the title and author.
- R20.4 Trailer lines are the book's own sentences, quoted exactly, taken only from the opening, so a trailer never reveals the resolution. A beat with no suitable sentence is left out rather than filled with generic text.
- R20.5 After the title card, "Readers say" shows a liked, spoiler-free reader comment when one exists. A book that many people read shows a Popular mark with the real figure from its library.

## R12. Book covers
- R12.1 Every book shows a finished-looking cover in every view: feed, listings, library, store, and physical books.
- R12.2 Cover artwork is AI-generated with a model whose license allows commercial use. Artwork never contains text. The title and author are set over the artwork in the app's own typography.
- R12.3 A daily generation job runs every day, for the whole catalog, not only the current theme. It uses up to 160 images per day, leaving part of the free quota for urgent on-demand requests.
- R12.4 The job works through a priority queue: books about to appear in readers' feeds first, then the most-read books, then the active theme's books, then the rest of the catalog.
- R12.5 Generated artwork goes into a reusable cover library, tagged by genre, mood, setting, atmosphere, era, and theme. A book without its own cover gets the best-matching library artwork when the match is relevant enough. Otherwise it is queued for its own. No two books shown next to each other share the same artwork.
- R12.6 All artwork follows the BrainCandy cover style guide (palette, composition, texture, a small signature accent, space reserved for the title) in both the standard and the Kiroween versions, so covers look on brand together.
- R12.7 A book shows its matched or generated cover immediately. Until one exists, or if generation is unavailable, it shows a designed typographic cover, so nothing ever looks unfinished. Generation never blocks reading or browsing.
- R12.8 Prompts never ask for a living artist's style or an existing cover. Each artwork records the model, prompt, tags, and date.
- R12.9 Author-uploaded covers always take priority over library artwork.
- R12.10 Fallback order: author cover, the book's own generated cover, a relevant library match, the designed typographic cover.

## R11. Holiday themes and first-run guide
- R11.1 Holiday themes are configured data: id, name, active date window, palette, mascot variants, default recommendation tags.
- R11.2 Each holiday theme is available for a four-month window. The Kiroween (Halloween) theme is available December 1 to March 31. Other holidays use the same mechanism with their own start dates.
- R11.3 Outside its window a theme is hidden. Inside its window it is selectable from the dark mode / holiday mood switch. The default theme at launch is Halloween.
- R11.4 First-time users see a short guide. A bat carrying a brain-shaped candy flies toward the screen, zooms past, and drops the candy on the holiday mood switch. A skeleton finger then points at the switch with a "tap here" label and keeps pointing until the user taps the switch.
- R11.5 Once the switch is tapped, the guide is stored as seen and never shown again. The finger never blocks the interface, and a small dismiss control lets users close it without tapping the switch. Reduced-motion users get a static bat, candy, and finger with the same label. No audio is used.
- R11.6 The guide never covers reading content and does not appear while reading.

## Deferred after the hackathon
Author publishing, print-on-demand aggregation, and checkout (R9) move after the hackathon; user-owned uploads (R13) take their place.

## Out of scope
Spotify playback, in-text comments, chapter-gated discussion, messaging, real-time AI animation, streaks, leaderboards.
