---
inclusion: always
---
# Main Rules (read this first after any context reset)

BrainCandy: free, open-source (MIT) immersive reading platform. Frankenstein category, Kiroween 2026. Submission period October 30 to December 4, 2026. Repo name: `braincandy`.

Start of a new session: read `session-handoff.md` (current state, next steps, working lessons). Full detail lives in `product-vision.md`, `hackathon-standards.md`, and `.kiro/specs/braincandy-core/requirements.md`. The decision log is `.kiro/specs/DECISION_LOG.md`.

## Process
- Work spec-first: requirements, design, tasks, then code. Keep `tasks.md` and the decision log current so any session can resume from them.
- Start every branch with `git fetch` and then `git checkout -b <branch> origin/main`, in that order, so new work never starts from an out-of-date main.
- Make reversible decisions with best judgment and log each in the decision log. Stop and ask only for irreversible matters or account access.
- Everything in the repo is professional and public-safe. No private notes, no future-product plans.
- The repo starts private with no license file. Before submission (at least 3 days before December 4): add the MIT LICENSE, run the license/asset audit, check the repo for private info, then make it public.
- Record every Kiro feature used, and a Build Timeline entry at each milestone (built, challenges, fixes, verified), in `.kiro/specs/KIRO_FEATURES_USAGE.md`, following its existing sections. It is the single source for the submission write-up. Only record what actually happened.
- Never show a control that does nothing. Never fake success. Label demos as demos.
- Interface text is professional, brief, and written for the reader. Never describe internal work (checking libraries, fetching, caching, verifying). Loading states say what is loading; errors say what happened and what to do next.
- Performance: a reader never waits on background work. First content appears immediately; anything slow runs ahead of time or in the background.

## Product
- Text extracted from any written content renders on the stage, so every feature works on every text. Words are never altered.
- Discovery: trailers autoplay and auto-advance by default, continuous feed, controls always available. Phones: a vertical swipe feed (TikTok-style). Desktop: a Netflix-style home with a featured hero and sideways-scrolling shelf rows, loading more rows as you go down.
- Frankenstein inspirations (stitched together, not copied): Netflix (hero, shelf rows), TikTok (vertical feed), Threads (trailer comment threads), Goodreads (shelves, saves, finished books), Kindle (page and scroll reading), Audible (narration with highlighted reading), Spotify (soundscapes and chapter playlists). Retention is a goal and must never be coercive. Trailers are made by authors and community. We make them for the public-domain MVP books.
- Positioning: brain candy, not brain rot. Benefits are described as intended, never as medical claims.
- Reading: page, scroll, and Perform modes (Perform: a full stage with curtains, a title card, Skip intro, and the book shown passage by passage while the scene performs), auto-scroll, highlighted reading combined with narration. The highlight position drives scene tracking. Speed is adjustable and shared with auto-scroll.
- Scene engine: deterministic and explainable, driven by reading context, no hardcoded paragraph triggers, manual override always available.
- Living pages: atmosphere emerges gradually, the page is the stage, scene-dependent figure counts, still/loop/short animation chosen by scene fit, tiny colored whimsical accents as signature. Nothing covers text. Respect reduced motion.
- Sound: automatic scene-relevant ASMR from a documented library. Never starts without consent.
- Presets: Quiet, Atmosphere, Story Theatre, Soundscape, Read Along.
- Trailer comments look like threads, hidden until opened, one reply level, spoiler labels.
- Authors publish for free, keep full copyright, and the platform takes no commission or royalty. Authors set their own price. Digital and physical. Physical copies use print-on-demand aggregated across authors at a threshold, with a transparent cost split. Checkout is a labeled demo.
- First run: catalog seeded from free public-domain libraries. Default recommendations are Halloween-themed.
- Holiday themes: each in its own yearly window (moon-dated holidays such as Ramadan and Eid are set by hand from a table of dates). Kiroween runs from October 31 to the end of February. Switched via the dark mode / holiday mood switch.
- First-time guide: bat with brain candy flies in, drops the candy on the switch, skeleton finger points "tap here" until tapped, small dismiss, no audio, reduced-motion fallback.
- Mascot: friendly ghost inspired by Kiro. Original artwork.

## Free-tier guardrails (permanent)
- Everything runs on free plans with no card. Every free service gets a daily budget and rate limits before use, no full-table scans on large tables, write only what changed, cache before querying. Full rules: `free-tier-guardrails.md`. Never remove a guardrail.

## Licensing
- Everything shipped must be free for commercial use: public domain, CC0, MIT, Apache-2.0, BSD, or attribution-only with the attribution recorded. No NonCommercial, NoDerivatives, or conflicting copyleft.
- Document every asset and dependency in `ASSETS.md`.

## Stack (logged)
Next.js, TypeScript, SQLite, Canvas/SVG for the stage.

## Out of scope
Spotify playback, in-text comments, chapter-gated discussion, messaging, real-time AI animation, streaks, leaderboards.

## License flip reminders
GitHub detects the license from the contents of the `LICENSE` file, so the file must be a properly formatted, recognizable MIT license.

Before the flip:
- Create `LICENSE` at the repo root, using the unmodified standard MIT text with a copyright line (year and owner name). Do not add extra clauses or reword it, because that can stop GitHub from recognizing it.
- Check that `package.json` has `"license": "MIT"`.
- Run the dependency and asset license audit and the private-info scan.

After the flip:
- Confirm GitHub shows "MIT License" near the top of the repository page and in the About sidebar. Check with `gh api repos/{owner}/{repo} --jq .license` (expect `spdx_id: MIT`).
- Confirm the repo is public, the `.kiro/` directory is visible, and the README, demo link and Kiro usage doc work.
- Add the repo description and topics (for example `kiroween`) in the About section.
- Fix anything that fails before submitting on Devpost.

## Submission checklist
Working app, public demo URL, public repo with MIT license and `.kiro/`, README (install, setup, usage, architecture, testing), demo video under 3 minutes on YouTube, Kiro usage write-up, third-party disclosure, reproducible setup.
