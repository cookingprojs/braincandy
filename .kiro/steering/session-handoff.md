---
inclusion: always
---

# Session Handoff (read at the start of every new session)

**Submission status (2026-12-03):** the deadline is December 4, 2026 at 2:00 pm Pacific Time (22:00 UTC). README, MIT `LICENSE`, `ASSETS.md` audit, and the public-repo safety scan are done. Waiting on the owner to approve making the repository public, to record the demo video (script in `KIRO_FEATURES_USAGE.md`), and to submit on Devpost. Check the real date with `date -u` at the start of a session. Since then, the owner backlog was built and merged: narration (device voices), the recorded sound and music library, Trick or Treat (`/profile`), your own books (`/mine/<id>`, IndexedDB), installable app and offline downloads (`public/sw.js`), and on-device translation. Round 3 (tasks 11.1 to 11.9) is merged: the phone menu and reading speeds from 20 to 1,500 words a minute; Candy icon controls, the ghost tutorial, and double tap for full screen; treat levels and the Candy Crown; the phone home switch and "Add your own book"; Halloween accents on every icon (`src/components/brand/icons.tsx`, enforced by a lint rule); trailers cut to the trailer guide (`src/lib/trailers/beats.ts`, format 3) with Popular and Readers say; the score (`src/lib/audio/score.ts`, `src/components/audio/cues.ts`); and phone translation (`src/lib/translate/device.ts`, `public/translate-worker.js`). Round 4 (tasks 12.1 to 12.8) is merged: shelf home on every device, warm paper default, Candy controls at thumb height, the ghost tutorial performed on the stage, the ghost-with-candy logo (`GhostLogo.tsx`, `npm run icons`), trailer sound, shelf rows that play the trailer of the book scrolled to, kids shelves, your own audiobook and playlist links, and more scenery and acting (`BackdropVariants.tsx`, trailer format 5 with a scene per line). Remaining: AI covers and AI trailer lines (12.9, need the owner's Cloudflare account ID and a Workers AI token, to be stored only in Vercel environment variables), filters and taste profile (10.9), notes and highlights (10.10), then the license flip and submission.

Round 7 (tasks 15.1 to 15.9, PRs #75 to #79) is merged: a single clean opening sting with its own player and switch (`src/components/audio/openingSting.ts`, `public/audio/stings/tadum.mp3`; files that change get new names, because the service worker serves `/audio/` cache-first, cache version v3), a separate narration speed, quieter default music (10%) and sounds (5%), trailer controls with a narrator switch, search in the book (`SearchPanel`, `src/lib/reading/search.ts`), creatures that live on headings (`HauntedHeading`) and the haunted Reading settings panel, pets on stage (`src/lib/perform/pets.ts`, `theatre/Pets.tsx`), the end-of-book curtain call (`perform/CurtainCall.tsx`), and natural voices on the device (Piper voices in `public/voice-worker.js`, our phonemizer `public/voice/g2p.js`, `src/lib/audio/natural.ts`). Open: Amharic translation (15.10, waiting on the owner's choice, see the decision log), Cloudflare covers and trailer lines (12.9, needs the token), the brainstorm (14.5), then the license flip and submission.

Rounds 8 to 10 (tasks 16 to 18, PRs #81 to #98) are merged: the mode wheel, full screen by default, double tap for larger text; a Completed row; the feed taste box in the Library (`src/lib/recommend/taste.ts`); kids' picture-book covers and a picture-book stage (`KidsDecor`); opening your own PDF, Word, Markdown, and HTML files (`src/lib/library/import.ts`, pdf.js on request); natural voices that stay quiet when the page is hidden and never download without consent; Cloudflare Workers AI cover paintings and trailer voice lines (`src/lib/ai/`, daily job `/api/cron/covers` at 00:20 UTC, budgets `aiCovers` 140 and `aiVoiceLines` 8; credentials only in Vercel env); haptics (`src/lib/haptics.ts`); spot sounds and rain that builds (`src/lib/audio/spots.ts`); holidays from more cultures with a theme menu (Christmas, Hanukkah, Genna and Timkat, Lunar New Year, Diwali; `src/components/holidays/`); and new stage places and actions (`PlaceLayers.tsx`). Open: the license flip and submission once the owner says go.

Round 11 (tasks 19.1 to 19.6) is merged: painted covers on first load (`src/lib/ai/index.ts`, `window.__bcMedia`), one voice per trailer, whole trailers recorded first by `/api/cron/covers` (budgets `aiCovers` 90, `aiVoiceLines` 24), Start reading warm-up (`StartReadingLink`), the Candy stall watchdog, offline downloads that keep the reader page (`keepPage` in `src/lib/library/downloads.ts`, service worker v4), and kids' picture-book scenes.

December 4, afternoon (PRs #100 to #109): studio narration recorded ahead of time with Kokoro-82M (`src/lib/audio/studio.ts`, `narration` table, `/api/books/[id]/narration/[key]`; Frankenstein, Middlemarch, Dracula, The Red Fairy Book (Gutenberg #540) and 51 trailers, all in the voice "heart"; recording scripts are not in the repo); Candy narration runs pages ahead and the stage follows the voice; landing page at `/welcome` (`src/proxy.ts` sends a first visit to `/` there once); `src/lib/content/parse/furniture.ts` leaves out scan page furniture; the reading-mode switch; curtain masks; Ramadan and Eid, Nowruz, Enkutatash, and Kiroween from October 31 to the end of February; stage creatures (`src/lib/stage/creatures.ts`), business and self-help sets (`KindSet`), and the kids' music set. Cloudflare Workers AI refused every call on December 4 although its dashboard showed nothing used; covers painted so far: 39. Open: the owner's go for the MIT and public flip, the demo video's YouTube link (set `DEMO_VIDEO_ID` in `src/components/landing/Landing.tsx`), and the Devpost submission.

Last updated: 2026-12-04 (afternoon). Update this file at the end of every session.

## Where things are

- Repo: `cookingprojs/braincandy` (private until the license flip). Work on feature branches, open a pull request into `main`, merge after checks pass. `main` deploys to https://braincandy-nine.vercel.app (Vercel Hobby). Branch protection is not configured; never push to `main` directly.
- Database: Turso free plan (libSQL), Virginia region. Credentials live only in Vercel environment variables (`DATABASE_URL`, `DATABASE_AUTH_TOKEN`) and with the owner. Local development uses `data/braincandy.db` when `DATABASE_URL` is unset.
- Daily job: Vercel Cron calls `/api/cron/daily` at 05:17 UTC (protected by `CRON_SECRET` in Vercel). It adds new Gutenberg index entries weekly, checks more books per theme within the daily budgets, and keeps Turso active.
- `THEME_PREVIEW_DATE=2026-12-01` is set on Vercel so Kiroween shows before its window. It switches itself off once the date passes.
- Spec status: `.kiro/specs/braincandy-core/tasks.md`. Decisions: `.kiro/specs/DECISION_LOG.md`. Submission notes: `.kiro/specs/KIRO_FEATURES_USAGE.md` (single source, add a Build Timeline entry per milestone).

## Done

Content pipeline (Gutenberg + Internet Archive, live fetch, rights/readability/title checks, size-limited text cache, starter shelves, full-text search), scene engine, Everyday and Kiroween themes with toggle, festive Kiroween details and interactive creatures, phone swipe feed, Netflix-style desktop home (hero, shelf rows, endless grid), search, generated trailers (scene backdrops, stick-figure theatre, atmospheric opening lines, genre styles, autoplay with auto-advance, tap to pause, preloading), community (likes, Threads-style comments, spoilers, reports, share, save), Library (Continue reading, Saved), scroll reader with saved position, free-tier guardrails, migrations, GitHub Actions checks.

## Perform mode (R4b)

Built: `src/components/reader/perform/` (PerformView, Curtains, PassageText, PerformBar), `src/lib/perform/` (passages, stage planner, per-passage staging), `src/lib/scene/chapter-scenes.ts`, jointed figures in `src/components/stage/theatre/` (22 actions, 8 emotions, set pieces), the canvas atmosphere in `src/components/stage/atmosphere/` with recipes in `src/lib/stage/`, and scene sound (`src/lib/audio/textures.ts`, `src/components/audio/`). A sound button in the toolbar works in every mode. The stage director (`src/lib/perform/direction.ts`, drawn by `src/components/stage/director/`) shoots each passage using the whole stage: falls from heights, flights, journeys that fade in and out at the corners, vehicles, giants and children, and cartoon marks; `foleyFor` adds matching sound effects.

Next: the soft atmosphere layer behind the text in scroll and page mode (task 4b.6), presets (4b.8), narration (5.2), then the rest of the release list. Covers need the owner's Cloudflare account ID and Workers AI token.

## Next: the reading stage ("living page")

Build in this order (requirements R4, R5, R6, R7, R8; product spec sections 5C, 6, 7, 8, 9):

1. Done: reader settings panel (`ReaderSettingsPanel`, `src/lib/reading/settings.ts`) and the auto-hiding toolbar (`useAutoHide`).
2. Done (`PageView`, `ScrollView`, shared `readerView.ts`, `ContentsPanel`, `src/lib/reading/bookmarks.ts`): page mode alongside scroll mode, sharing one reading position; switching keeps the place. Bookmarks. Chapter navigation exists.
3. Done (scroll mode): reading position model: one position (block and sentence) drives highlight, scene lookup, auto-scroll, and narration. Speed in words per minute. Silent reading advances the highlight at that speed; manual scroll sets it. Highlight can be hidden.
4. Done (scroll mode, `useFollowAlong`, `FollowAlongBar`): auto-scroll: start, pause, resume, speed, stop, without leaving the reader.
5. Living page: the scene engine (`buildTimeline`, pass the previous chapter's end as `lead`) drives atmosphere around and behind the text. Atmosphere emerges gradually (moon rising, rain building, mist forming) and respects reduced motion. The page is the stage: illustrations and the stick-figure theatre (`src/components/stage/StickFigures.tsx`, `SceneBackdrop.tsx`) appear wherever the scene calls for, including gaps between paragraphs; the text layout makes room so nothing ever covers a word. Figure count depends on the scene. Still, loop, and short formats are chosen by scene fit, not as fallbacks. Signature: one small coloured accent with whimsical motion.
6. Sound: ambient and ASMR textures synthesized with Web Audio (rain, wind, ocean, fire, night, forest, room), chosen automatically from the scene, gentle crossfades, never starts without the reader turning sound on.
7. Narration: device text-to-speech with play, pause, speed, stop, highlighted words in sync; returning to silent reading keeps the place.
8. Presets: Quiet, Atmosphere, Story Theatre, Soundscape, Read Along; every layer can still be switched individually.

Then: AI covers and trailer scene pictures (needs the owner's Cloudflare Workers AI token), author publishing and print-on-demand with demo checkout, first-time bat guide, ghost mascot, README, license audit (`license-auditor` agent), accessibility review (`a11y-ux-reviewer` agent), demo script, license flip.

## Working lessons (avoid repeating these mistakes)

- Always `git fetch` before `git checkout -b <branch> origin/main`.
- Prettier rewraps code after each format. Edit with exact current text (read the file first) or rewrite the whole file; a Python `str.replace` that does not match changes nothing silently, so assert that the old text exists.
- Background processes do not survive between tool calls, and each call has a 2-minute limit. Start the server and run the browser test in the same call: `npx next build && (npx next start -p 3100 &) && node .scratch/<test>.mjs`.
- The image viewer can show a cached copy of a screenshot with the same path; save new screenshots under new names in `.scratch/view/`.
- `.scratch/` is git-ignored and holds test scripts and the local cron secret.
- Check every claim in the browser before reporting it. Screens must be verified at phone (390x844) and desktop (1440x900) sizes.
- Sounds cannot be heard in the sandbox: render them with an OfflineAudioContext in headless Chromium and measure peaks, loudness over time, and a spectrogram (see the scored-sound Build Timeline entry).
- `--x` and `--y` are registered as length properties by the theatre CSS for the whole page; use other names for custom properties holding percentages.
- The owner wants: no repeated questions, decisions made as lead dev and logged, plain language, professional interface text that never describes internal processes, nothing a reader has to wait for, and everything free.

## Commands

- `npm run check` runs formatting, lint, type check, and tests (the quality-gate hook runs it when a turn ends).
- `npm run warm` checks books into each theme's pool (`THEME=kiroween|everyday`, `WARM_TARGET=n`).
- `npm run starter-shelf` rebuilds `src/lib/catalog/starter-shelf.json` from checked books.
