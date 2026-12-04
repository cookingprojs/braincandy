# Tasks: BrainCandy Core

Status: [ ] todo, [~] in progress, [x] done. Requirement IDs in brackets.

## 1. Foundation
- [x] 1.1 Project setup: Next.js, TypeScript, Vitest, Playwright, ESLint
- [x] 1.2 Database client and schema [R1, R3, R9]
- [x] 1.3 Holiday theme registry with windows and tests [R11.1-R11.3]
- [x] 1.4 Lint, formatting, and the quality-gate hook

## 2. Content
- [x] 2.1 Parser (blocks, chapters, sentences) with property tests [R1.1, R1.4]
- [x] 2.2 Source adapter interface and polite HTTP client [R1.2]
- [x] 2.3 Gutenberg adapter: stored catalog index, rights record, live text [R1.2, R1.3]
- [x] 2.4 Internet Archive adapter: library scans, copyright status, scan cleanup [R1.2, R1.3]
- [x] 2.5 Quality check (readable, English, matches title) and spoiler-safe descriptions [R1.3, R2.5]
- [x] 2.6 Live fetch with size-limited text cache and a verified pool kept ahead of readers [R1.5]
- [x] 2.7 Warm script for the first population [R1b]
- [x] 2.7b Starter shelf of verified catalog records so a new server shows books immediately [R1b.1]
- [ ] 2.8 Wikisource adapter (deferred)
- [ ] 2.9 Review follow-ups: ranged text checks for the pool, content hash and parser version so saved positions survive re-parsing, typed scene signal ids, schema migrations

## 3. Scene engine
- [x] 3.1 Lexicon and block scoring [R5.1]
- [x] 3.2 Timeline with hysteresis and reasons, property tests [R5.2-R5.4]
- [x] 3.3 Scene-to-output mapping (atmosphere, texture, performance, format) [R6.1, R6.4, R7.2]

## 4. Reader
- [x] 4.1 Reader shell, scroll mode, typography and themes [R4.1, R4.2]
- [x] 4.2 Page mode with shared position [R4.1]
- [x] 4.3 Reading position, highlight, speed, auto-scroll [R4.4, R7.4b-d] (follow-along in scroll mode; narration will reuse the same position and pace)
- [x] 4.4 Progress, bookmarks, chapter navigation, full screen [R4.3]
- [x] 4.5 Toolbar that hides while reading [R4.5]

## 4b. Perform mode [R4b]
- [x] 4b.1 Cleanup before Perform: view-free reading position and pace (shared by follow-along, Perform, narration), memoized sentence splitting, shared block and sentence id helpers, shared manual-input and reduced-motion helpers, progress and toolbar pulled out of the reader shell, figure count as a prop
- [x] 4b.2 Scene lookup for the reader: `sceneAt` and a chapter-aware timeline with lead, tests across chapter breaks [R5, R7.4b]
- [x] 4b.3 Passages and stage planner as pure modules with property tests [R4b.3, R4b.5]
- [x] 4b.4 Perform view: curtains, title card, Skip intro, passages with timing and controls, keyboard [R4b.1, R4b.2, R4b.4, R4b.9]
- [x] 4b.5 Staging: backdrop, figures, and accent from the scene, placed by the planner [R4b.5, R4b.6]
- [~] 4b.6 Atmosphere layer with gradual emergence, shared with scroll and page mode [R4b.6, R6.2, R6.8] (built and used in Perform; scroll and page mode next)
- [x] 4b.7 Sound in Perform and the reading modes, consent first [R4b.7, R7.1-R7.3]
- [~] 4b.8 Layer switches and presets [R4b.8, R8.1] (Scenery and Figures switches and passage pause done; presets with sound)

## 5. Immersion
- [x] 5.1 Ambient and ASMR synthesis engine following scenes [R7.1-R7.3]
- [ ] 5.2 Narration with highlight sync [R7.4, R7.4a]
- [ ] 5.3 Atmosphere canvas with gradual emergence [R6.1, R6.2]
- [~] 5.4 Stage layout and SVG performance theatre with accents [R6.3-R6.7] (figures, actions, accents, scene backdrops built for trailers; reader stage next)
- [ ] 5.5 Presets and per-layer settings [R8.1]

## 6. Discover and community
- [ ] 6.1 Recommender with Halloween default, duplicate and multi-volume collapsing [R2.4, R1b.3]
- [x] 6.2 Trailer feed with autoplay, auto-advance, continuous loading [R2.1-R2.3, R2.4a-c]
- [x] 6.3 Generated trailers for public-domain books [R2.7, R2.8] (AI scene pictures pending the Cloudflare token)
- [x] 6.4 Likes, threaded comments, spoilers, report, share [R3]
- [x] 6.5 Library (saved, continue reading) [R2.4c]
- [x] 6.6 Search by title or author across checked books and live library search
- [x] 6.7 Desktop home: featured hero and sideways shelf rows built from book data, loading more rows on scroll [R2.10, R2.11]

## 7. Authors and print
- [ ] 7.1 Author publishing (text upload, price, formats) [R9.1, R9.5]
- [ ] 7.2 POD aggregation, cost split, listings [R9.3, R9.4, R9.5a, R9.6]
- [ ] 7.3 Demo checkout [R9.7]

## 8. Theme and guide
- [~] 8.1 Kiroween theme, ghost mascot, mood switch [R11.3] (Everyday and Kiroween looks and feeds, switch with hover label done; mascot next)
- [ ] 8.2 First-time bat guide with skeleton finger [R11.4-R11.6]

## 8b. Covers
- [ ] 8b.1 Cover style guide (standard and Kiroween) and prompt builder [R12.6, R12.8]
- [ ] 8b.2 Typographic cover component as the instant fallback [R12.7]
- [ ] 8b.3 Cover provider interface with FLUX.1 schnell on Cloudflare Workers AI [R12.2]
- [ ] 8b.4 Cover library with tags and relevance matching, no adjacent duplicates [R12.5]
- [ ] 8b.5 Priority queue and daily job capped at 160 images, scheduled daily [R12.3, R12.4]

## 9. Release
- [ ] 9.1 ASSETS.md, README, architecture notes, known limitations
- [ ] 9.2 Accessibility and license review with project agents
- [x] 9.0 GitHub Actions: checks and production build on every push
- [x] 9.3 Deployment: Vercel, Turso database, daily Vercel Cron job
- [ ] 9.4 License flip (see main-rules.md reminders)

## 10. Owner backlog (2026-11-27)
- [x] 10.1 Candy: rename from Perform, candy icon, gestures, full screen after the curtains, larger text, no scrolling passages [R4c]
- [x] 10.2 Trailer hooks and no visible play button [R20]
- [x] 10.3 Curated sound library and background music by chapter, separate volumes [R16]
- [x] 10.4 Narration with device voices and highlight [R4d]
- [x] 10.5 Your own books: text and EPUB, stored on the device [R13]
- [x] 10.6 Installable app and offline downloads [R14]
- [x] 10.7 Translation on the device [R15]
- [x] 10.8 Trick or Treat treats and shareable profile [R17]
- [ ] 10.9 Filters, interest buttons, taste box, dashboard [R18]
- [ ] 10.10 Notes and highlights [R19]
- [ ] 7.x Authors and print: deferred after the hackathon

## 11. Owner round 3 (2026-12-03)
- [x] 11.1 Phone toolbar: extra tools move into the menu panel
- [x] 11.2 Reading speed from very slow (learning readers, dyslexia) to very fast (skimmers)
- [x] 11.3 Candy: icon-only controls while paused that slide away when idle; no repeated hint; double tap for full screen; a first-time tutorial by the ghost mascot
- [x] 11.4 Treat levels that start easy and grow, with a crown at the top level, shown next to the reader's name in comments
- [x] 11.5 Home: phone readers can switch between the swipe feed and the Netflix-style home; an "Add your own book" button under the hero and in the feed
- [x] 11.6 Halloween touches on every icon in the Kiroween look
- [x] 11.7 Trailers written to the trailer guide (intriguing opening, atmosphere, intrigue, tension, unanswered question, then title and author), "Readers say" from comments, and a Popular mark
- [x] 11.8 Scored sound: an original opening sting with the curtains, music per scene with deliberate silences, emotional cues, transitions, a closing score, and music that ducks under narration
- [x] 11.9 Translation on phones with an on-device model, behind one translation interface

## Round 4 (owner review, 2026-12-03)

- [x] 12.1 Quick fixes: Start reading centred on the book page; Candy icon controls back at thumb height; sounds can go to zero; every screen opens on the shelf home; paper is the default reading theme and warmer (night light); full trailers for thin openings, with the Popular mark throughout the trailer and on covers; write-up line, Books for Treats inspiration, and building on a phone with Kiro Web
- [x] 12.2 Ghost tutorial on the stage: the ghost flies to each place and acts out the gesture (up and down on the left for brightness and speed, the right for volume, sideways for passages, a tap in the middle, a jump for double tap), not a box
- [x] 12.3 Logo: the friendly ghost mascot holding a Halloween candy, for the header and the app icon
- [x] 12.4 Trailer sound: music and the scene's atmosphere in trailers, off until the reader turns it on, remembered for the visit
- [x] 12.5 Shelf rows show covers; the book a reader scrolls to or taps plays its trailer in place, one at a time
- [x] 12.6 Kids section for both looks
- [x] 12.7 More scenery and more varied acting on the stage and in trailers
- [x] 12.8 Your own books: attach your own audiobook file, and link a playlist (Spotify, Apple Music, YouTube, or any link)
- [x] 12.9 AI cover paintings and a recorded trailer voice-over with Cloudflare Workers AI, within the free daily allowance (the trailer lines stay the book's own sentences)


## Round 5 (owner review, 2026-12-03)

- [x] 13.1 Sound stops when the page is hidden or left, and comes back when the reader returns; no layering of music; trailer sound and reading sound are separate; reading sound is on by default and remembered
- [x] 13.2 The opening sting: a suspenseful "ta-dum" that plays alone, louder, only as the curtains open; other sounds start after it
- [x] 13.3 Music and atmosphere fit the book: no horror score or dark scenes for books that are not dark (self-help, essays)
- [x] 13.4 Scenes let go: an atmosphere fades when the text stops supporting it; figures act each passage instead of repeating the last obvious action; holiday decorations on the stage in the Kiroween look
- [x] 13.5 Props the figures use: food, fruit, cups, tools, and other things the passage names
- [x] 13.6 Installed app shows the new ghost logo; stray lit windows no longer float on dark backdrops

## Round 6 (owner review, 2026-12-03)

- [x] 14.1 Narration and translation work on phones: the voice is unlocked by the reader's tap, sentences are not dropped after a cancel, a blocked voice says "Tap to start the voice", a failed built-in translator falls back to the model on the device, and no paragraph waits forever
- [x] 14.2 Trailers play with sound by default, only the one being watched is heard, the featured trailer pauses when tapped or scrolled away, and each trailer has a voice-over of its lines
- [x] 14.3 Opening animation: the ghost logo shakes its head, "boo" letters tumble out, then it smiles holding the candy
- [x] 14.4 Halloween decorations on headings in the Kiroween look, each different, and more variety in the icons' details
- [x] 14.5 Brainstorm a richer stage, more accurate sound, haptics, and holidays from more cultures (done 2026-12-03; built as round 10)

## Round 7 (owner review, 2026-12-03)

- [x] 15.1 Opening sting: one clean cinematic "ta-dummm" that fades out, played by its own player on curtain open, not tied to the other sounds; only an "Opening sting" switch near the bottom of Reading settings turns it off (on by default)
- [x] 15.2 Narration at a normal pace with its own "Narration speed" setting (no longer tied to reading speed), sentences queued with no gaps in every mode, and narration volume down to zero
- [x] 15.3 Translate switch in Reading settings (the menu's Translate stays)
- [x] 15.4 Trailer controls: small borderless buttons together in the bottom-right corner (autoplay only while paused, a narrator mute, sound); the narrator speaks first and the line follows
- [x] 15.5 About this book: decorated headings and a "Download for offline" button
- [x] 15.6 Search inside the book from the reader
- [x] 15.7 Pets on stage when the passage has them; a gentleman in a top hat walks in and bows at the end of the book
- [x] 15.8 Haunted Reading settings panel, with decorations that hang from or sit on its headings
- [x] 15.9 Optional natural voices that run on the device (Piper voices trained on audiobook narration), downloaded only with the reader's consent, for reading and trailers
- [ ] 15.10 Amharic translation (needs a model choice: see the decision log)

## Round 8 (owner review, 2026-12-03)

- [x] 16.1 Opening sting without the cracking: a deep thump that blooms into a low chord and fades
- [x] 16.2 Natural voices named by kind (woman, man), prepared further ahead with no wait between runs, silent when the page is hidden, and used for trailers once downloaded; without one, the device voice only says the title and author
- [x] 16.3 Mode wheel to switch Scroll, Pages and Candy; full screen by default; double tap for larger text
- [x] 16.4 Completed row in the Library, a "what would you like to read" box that tailors the home, kid-style covers on kids shelves
- [x] 16.5 Cartoon signatures (a bundle on a stick when someone leaves); the gentleman bows facing the reader

## Round 9 (owner review, 2026-12-03)

- [x] 17.1 Opening stings from recorded CC0 sounds (Big impact, Timpani, Logo reveal), chosen in Reading settings with a preview
- [x] 17.2 Kids covers stay picture-book while a shelf trailer loads and on the About page; featured trailers change every visit
- [x] 17.3 Scene sound switch moved out of the toolbar: under the Candy left controls and in Reading settings

## Round 10 (from the brainstorm, 2026-12-03)

- [x] 18.1 Haptics: thunder rumbles after lightning in heavy storms; knocking, a pounding heart, and slams are felt; Vibration switch in Reading settings
- [x] 18.2 Sound effects for what the passage names (doors, knocking, bells, clocks, horses, dogs, glass); rain that builds with the text
- [x] 18.3 Christmas and more holidays from other cultures, chosen from the holiday switch
- [x] 18.4 New places and more acting on the stage

## Round 11 (owner review before the demo, 2026-12-04)

- [x] 19.1 Painted covers show on first load everywhere (media index from the server), not only after a carousel trailer
- [x] 19.2 One voice per trailer: recorded only when every line is recorded; whole trailers recorded for the feeds first
- [x] 19.3 Start reading and opening a book prepare the first sentences; the natural voice stays ready for 10 minutes
- [x] 19.4 Candy moves on by itself if the voice stalls
- [x] 19.5 Downloaded books open offline
- [x] 19.6 Kids' stage scenes: meadow, sea, woods, snow, night, room
- [x] 19.7 Trailers at the top of Kiroween and Everyday recorded ahead of time with the natural voice, one voice per trailer; the spoken title line leaves out authors' dates
- [x] 19.8 Studio narrator: Frankenstein and Middlemarch's first chapters and the top trailers recorded ahead of time in one studio voice (Kokoro-82M), ready on open, fetched ahead, kept behind, pause and resume within a sentence, voice follows chapter jumps
- [x] 19.9 Narration decoupled from the passage on screen: one reading runs pages ahead and the stage follows the voice; Dracula and The Red Fairy Book narrated for the demo
- [x] 19.10 Landing page: creatures, the ghost in a witch's hat, the pull-chain light switch, screenshots, the five judging cards, made for Kiroween 2026
- [x] 19.11 Unreadable text: scan page furniture left out, broken encoding rejected, narrators skip symbol-only sentences
- [x] 19.12 Reading-mode switch shows the current mode; swipe up or down, or tap for the list
- [x] 19.13 Comedy and tragedy masks where the curtains meet, splitting apart as they open
- [x] 19.14 Kiroween from Halloween to the end of February; Ramadan and Eid (dates set by hand), Nowruz, and Enkutatash and Meskel
- [x] 19.15 Stage creatures chosen by scene and book; office and sunrise sets for business and self-help books; a kids' music set
- [x] 19.16 Theme menu with seasons and what is coming up; spoilers filtered by default; own books under Continue reading; follow-along bar folds; bigger Candy guide; desktop sliders and centred kids' text; more kids' music; faster search with About this book; larger desktop trailers
