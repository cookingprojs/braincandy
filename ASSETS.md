# Assets and Licenses

Every dependency, asset, and content source used by BrainCandy, with its license. Everything listed allows commercial use.

## Content sources

| Source                           | What we use                                       | Basis                                                                                                                                                            |
| -------------------------------- | ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Project Gutenberg (PGLAF mirror) | Catalog index, per-book rights record, plain text | Only books whose record says "Public domain in the USA". Project Gutenberg trademark and license text are removed, as their license requires for redistribution. |
| Internet Archive                 | Search, item metadata, OCR text of library scans  | Only items the Archive marks NOT_IN_COPYRIGHT and published in or before the US public-domain cutoff year (1930 in 2026).                                        |

Book text is fetched live and cached briefly. It is not stored in this repository.

## Runtime dependencies

| Package          | License |
| ---------------- | ------- |
| next             | MIT     |
| react, react-dom | MIT     |
| @libsql/client   | MIT     |
| fflate           | MIT     |
| lucide-react     | ISC     |

Icons come from lucide-react (ISC), imported as React components. No icon files are stored in the repository. The Kiroween versions add small original accents (eyes, bats, pumpkins, slime drips, stitches) drawn in code in `src/components/brand/icons.tsx`.

### Transitive production dependencies

Audited 2026-11-27 with `npx license-checker-rseidelsohn --production` against the installed tree (47 packages including the project itself): MIT 26, Apache-2.0 10, ISC 4, BSD-3-Clause 2, 0BSD 1, LGPL-3.0-or-later 2, CC-BY-4.0 1, and the project itself (`UNLICENSED` until the MIT `LICENSE` file is added). Two entries need a note:

| Package                                                        | License           | Note                                                                                                                                                                                                                             |
| -------------------------------------------------------------- | ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| @img/sharp-libvips-linux-x64, @img/sharp-libvips-linuxmusl-x64 | LGPL-3.0-or-later | Optional prebuilt binaries installed by npm for Next.js image optimization (through `sharp`). They are not copied into this repository, not modified, and not linked into BrainCandy code. The app does not import `next/image`. |
| caniuse-lite                                                   | CC-BY-4.0         | Browser support data used by Next.js build tooling. Credit: Ben Briggs and the caniuse-lite contributors (https://github.com/browserslist/caniuse-lite). Not shipped to readers as content.                                      |

## Development dependencies

| Package                                     | License    |
| ------------------------------------------- | ---------- |
| typescript                                  | Apache-2.0 |
| vitest                                      | MIT        |
| fast-check                                  | MIT        |
| @playwright/test                            | Apache-2.0 |
| eslint, eslint-config-next                  | MIT        |
| prettier                                    | MIT        |
| tsx                                         | MIT        |
| @types/node, @types/react, @types/react-dom | MIT        |

## Fonts

Loaded at build time through `next/font/google` (`src/app/layout.tsx`). Next.js downloads the font files from Google Fonts during the build and serves them from the app's own domain. No font files are stored in the repository.

| Font     | License                         | Source                                    |
| -------- | ------------------------------- | ----------------------------------------- |
| Fraunces | SIL Open Font License 1.1 (OFL) | https://github.com/undercasetype/Fraunces |
| Literata | SIL Open Font License 1.1 (OFL) | https://github.com/googlefonts/literata   |
| Inter    | SIL Open Font License 1.1 (OFL) | https://github.com/rsms/inter             |

License texts: https://github.com/google/fonts/tree/main/ofl (folders `fraunces`, `literata`, `inter`). The OFL allows commercial use and bundling with software. The fonts are used unmodified.

## Hosting services (free plans)

| Service        | Use                                 |
| -------------- | ----------------------------------- |
| Vercel (Hobby) | Hosting and the daily scheduled job |
| Turso (Free)   | Database (libSQL)                   |

## AI services

| Service / model                                                                                         | License                                                                                                                                                                                        | Status                                                                                                                                                                                                                                                                         |
| ------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Cloudflare Workers AI (Free plan), FLUX.1 schnell: cover paintings (`src/lib/ai/media.ts`)              | Model: Apache-2.0 (Black Forest Labs); outputs belong to the user under Cloudflare's terms                                                                                                     | In use. At most 90 a day (`aiCovers`, painted by a daily job), made once per book, shrunk to 512 px JPEG (about 22 KB) and kept in the database. The title and author are set in the app's own type, never painted.                                                            |
| Cloudflare Workers AI (Free plan), Deepgram Aura 1 ("orion"): trailer voice-over lines                  | Deepgram Aura on Workers AI; outputs belong to the user under Cloudflare's terms                                                                                                               | In use. At most 24 lines a day (`aiVoiceLines`), only the stored trailer's own lines and its title, made once and kept.                                                                                                                                                        |
| Agnes AI, `agnes-image-2.1-flash`: cover paintings when Workers AI cannot paint (`src/lib/ai/agnes.ts`) | Agnes AI Terms of Service (checked 2026-12-04): the user may own the output; AI-generated content must be disclosed to readers, so each painted book says "Cover: Painted with AI" on its page | In use. At most 500 a day (`agnesCovers`, by the daily job and as readers browse), at the trial price of $0 on an account with no payment method; 2:3 paintings shrunk to 512 by 768 px JPEG (about 80 KB). The title and author are set in the app's own type, never painted. |

## Loaded in the browser on request (translation on phones)

Used only where the browser has no built-in translator, and only after the reader agrees to the download. Nothing is stored in this repository or sent to a server; the browser keeps the files on the device.

| Item                                                                                                                                                                                                                                                                       | Source                   | License                                                                                                                                                    |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| jpeg-js 0.4.4 (shrinks cover paintings on the server)                                                                                                                                                                                                                      | npm                      | BSD-3-Clause                                                                                                                                               |
| Transformers.js 4.3.2 (`@huggingface/transformers`), loaded by `public/translate-worker.js`                                                                                                                                                                                | jsDelivr, pinned version | Apache-2.0                                                                                                                                                 |
| ONNX Runtime Web (loaded by Transformers.js)                                                                                                                                                                                                                               | jsDelivr                 | MIT                                                                                                                                                        |
| OPUS-MT English to Spanish, French, German, Italian, Russian, Chinese, Arabic, Hindi, Dutch, Swedish, Ukrainian, Vietnamese, Indonesian (`Xenova/opus-mt-en-*`, ONNX conversions of `Helsinki-NLP/opus-mt-en-*`), pinned revisions in `src/lib/translate/device-models.ts` | Hugging Face             | Apache-2.0 (Helsinki-NLP model cards). Credit: OPUS-MT, Language Technology Research Group at the University of Helsinki (Tiedemann and Thottingal, 2020). |

## Loaded in the browser on request (natural voices)

Downloaded only after the reader chooses a natural voice and agrees to the download; run on the device by `public/voice-worker.js` and kept by the browser. Pinned revisions in `src/lib/audio/natural.ts`.

| Item                                                                                                   | Source                              | License                                                                                                                                                      |
| ------------------------------------------------------------------------------------------------------ | ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| ONNX Runtime Web 1.31.1 (`onnxruntime-web`)                                                            | jsDelivr, pinned version            | MIT                                                                                                                                                          |
| Piper voices `en_US-kristin-medium`, `en_US-norman-medium` (`rhasspy/piper-voices`)                    | Hugging Face                        | MIT (models); trained on LibriVox recordings, public domain (model cards)                                                                                    |
| Piper voice `en_GB-cori-medium`                                                                        | Hugging Face                        | MIT (model); trained on the Hi-Fi Multi-Speaker English TTS Dataset, CC BY 4.0. Credit: Bakhturina, Lavrukhin, Ginsburg and Zhang (NVIDIA), Interspeech 2021 |
| misaki pronunciation dictionaries (`us_gold`, `us_silver`, `gb_gold`, `gb_silver`, hexgrad/misaki)     | jsDelivr from GitHub, pinned commit | Apache-2.0                                                                                                                                                   |
| Text clean-up rules in `public/voice/g2p.js`, adapted from kokoro.js `normalize_text` (hexgrad/kokoro) | Copied and changed in this repo     | Apache-2.0                                                                                                                                                   |

### Studio narration (recorded ahead of time)

Book narration for the first chapters of a few books, and the voice-over of the trailers at the top of the feeds, were recorded once on the build machine and are stored in the database as MP3 clips (`narration` and `ai_voice` tables). The model and tools below are not shipped; only the audio they made is. Checked 2026-12-04.

| Item                                                                                                    | Source                                    | License                                                                                                                                                                                      |
| ------------------------------------------------------------------------------------------------------- | ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Kokoro-82M v1.0, voice `af_heart` (hexgrad/Kokoro-82M; ONNX export onnx-community/Kokoro-82M-v1.0-ONNX) | https://huggingface.co/hexgrad/Kokoro-82M | Apache-2.0 (weights and voices); trained on public-domain, permissively licensed, and synthetic audio, plus CC BY audio credited on the model card (Koniwa tnc, CC BY 3.0; SIWIS, CC BY 4.0) |
| Pronunciation: `public/voice/g2p.js` with the misaki dictionaries above                                 | This repo, hexgrad/misaki                 | MIT (our code), Apache-2.0 (dictionaries)                                                                                                                                                    |
| ONNX Runtime for Node.js 1.22.0 (`onnxruntime-node`), used only to record                               | npm                                       | MIT                                                                                                                                                                                          |
| LAME MP3 encoder via `lameenc` (Python), used only to encode                                            | PyPI                                      | LGPL (the LAME encoder; a tool only, not shipped or linked into the app)                                                                                                                     |

Not used: kokoro.js, because its `phonemizer` dependency bundles eSpeak NG, which is GPL-3.0.

## Loaded in the browser on request (opening PDF files)

| Item                                                                                                               | Source                   | License    |
| ------------------------------------------------------------------------------------------------------------------ | ------------------------ | ---------- |
| pdf.js 6.5.438 (`pdfjs-dist`), loaded by `src/lib/library/import.ts` only when the reader opens a PDF of their own | jsDelivr, pinned version | Apache-2.0 |

## Embedded players (optional, chosen by the reader)

When a reader links their own playlist to a book, the service's official embedded player loads inside the reader, only after they open it: Spotify (`open.spotify.com/embed`), Apple Music (`embed.music.apple.com`), YouTube (`youtube-nocookie.com`), or SoundCloud (`w.soundcloud.com`). Any other link opens in a new tab. No account, key, or API is used, nothing is stored on our servers, and every BrainCandy feature works without them. Audiobook files a reader attaches stay in their browser (IndexedDB) and are never uploaded.

## Sound library (`public/audio`)

The emotional cues and the closing score are original, synthesized in the browser by `src/components/audio/cues.ts` (MIT, no audio files). The opening sting is a recording (below); the synthesized one is only a fallback.

Recordings were downloaded from each item's own page on the date checked, then trimmed, faded, and re-encoded to MP3 (mono 48 to 64 kbps for sounds, stereo 96 kbps and at most 3 minutes for music). They are used under the licenses below. Checked 2026-12-03.

| File                     | Source                                                                                                                                                                                                                                                                                                                                                                                             | Author                                     | License                                           |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ | ------------------------------------------------- |
| `ambience/rain.mp3`      | [Rain on Window Loop](https://opengameart.org/content/rain-on-window-loop)                                                                                                                                                                                                                                                                                                                         | alxl                                       | CC0-1.0 (offered alongside CC BY; used under CC0) |
| `stings/logo-reveal.mp3` | [Logo Reveal Boom](https://freesound.org/people/Qvantor/sounds/879273/), trimmed to 4.6 s, faded, levelled to -20 LUFS (below the music)                                                                                                                                                                                                                                                           | Qvantor                                    | CC0-1.0                                           |
| `ambience/storm.mp3`     | Rain on Window Loop (above), mixed with [Thunder / Lightning Ambience - Field Recording](https://opengameart.org/content/thunder-lightning-ambience-field-recording)                                                                                                                                                                                                                               | alxl; Gregor Quendel                       | CC0-1.0; CC-BY-4.0                                |
| `ambience/wind.mp3`      | [wind1](https://opengameart.org/content/wind1)                                                                                                                                                                                                                                                                                                                                                     | Luke.RUSTLTD                               | CC0-1.0                                           |
| `ambience/forest.mp3`    | [Ambient Bird Sounds](https://opengameart.org/content/ambient-bird-sounds)                                                                                                                                                                                                                                                                                                                         | isaiah658                                  | CC0-1.0                                           |
| `ambience/ocean.mp3`     | [Beach Ocean Waves](https://opengameart.org/content/beach-ocean-waves)                                                                                                                                                                                                                                                                                                                             | qubodup (from a CC0 recording by jasinski) | CC0-1.0                                           |
| `ambience/night.mp3`     | [Crickets Ambient Noise - loopable](https://opengameart.org/content/crickets-ambient-noise-loopable)                                                                                                                                                                                                                                                                                               | Wolfgang_                                  | CC0-1.0                                           |
| `ambience/hearth.mp3`    | [Fireplace Sound loop](https://opengameart.org/content/fireplace-sound-loop)                                                                                                                                                                                                                                                                                                                       | PagDev                                     | CC0-1.0                                           |
| `ambience/room.mp3`      | [Ticking Clock](https://opengameart.org/content/ticking-clock)                                                                                                                                                                                                                                                                                                                                     | bart                                       | CC0-1.0                                           |
| `foley/step.mp3`         | [Footsteps](https://opengameart.org/content/footsteps-0)                                                                                                                                                                                                                                                                                                                                           | GboxMikeFozzy                              | CC0-1.0                                           |
| `foley/hooves.mp3`       | [Horse Trotting](https://opengameart.org/content/horse-trotting)                                                                                                                                                                                                                                                                                                                                   | EZduzziteh                                 | CC0-1.0                                           |
| `foley/heartbeat.mp3`    | [Heartbeat sounds](https://opengameart.org/content/heartbeat-sounds)                                                                                                                                                                                                                                                                                                                               | bart                                       | CC0-1.0                                           |
| `foley/wings.mp3`        | [Large Wings Flap](https://opengameart.org/content/large-wings-flap)                                                                                                                                                                                                                                                                                                                               | AntumDeluge                                | CC0-1.0                                           |
| `music/*.mp3`            | [incompetech.com](https://incompetech.com/music/royalty-free/music.html): Ghost Story, Gathering Darkness, Hidden Agenda, Heartbreaking, Gymnopedie No 1, Dreamer, Fireflies and Stardust, Celtic Impulse, The Snow Queen, Midnight Tale; kids' set (`kids-*.mp3`): Fluffing a Duck, Monkeys Spinning Monkeys, Sneaky Snitch, Carefree, Wallpaper, Pixel Peeker Polka - faster, Merry Go, Run Amok | Kevin MacLeod                              | CC-BY-4.0                                         |

**Attribution (CC BY 4.0).** Music: "Ghost Story", "Gathering Darkness", "Hidden Agenda", "Heartbreaking", "Gymnopedie No 1", "Dreamer", "Fireflies and Stardust", "Celtic Impulse", "The Snow Queen", "Midnight Tale", "Fluffing a Duck", "Monkeys Spinning Monkeys", "Sneaky Snitch", "Carefree", "Wallpaper", "Pixel Peeker Polka - faster", "Merry Go", "Run Amok" by Kevin MacLeod (incompetech.com), licensed under Creative Commons: By Attribution 4.0 (https://creativecommons.org/licenses/by/4.0/). Trimmed and re-encoded. Thunder in `storm.mp3`: "Thunder / Lightning Ambience - Field Recording" by Gregor Quendel, CC BY 4.0, excerpted and mixed with rain. These credits are also shown in the app under Reading settings.

### Spot sounds (`public/audio/spots`), checked 2026-12-03

One-shot sounds played when a paragraph names them (`src/lib/audio/spots.ts`). Each was trimmed, faded, and levelled to -22 LUFS mono. Every one is CC0 on its own Freesound page.

| File                | Source                                                                               | Author        | License |
| ------------------- | ------------------------------------------------------------------------------------ | ------------- | ------- |
| `spots/creak.mp3`   | [Door - Creak.wav](https://freesound.org/people/JarredGibb/sounds/219499/)           | JarredGibb    | CC0-1.0 |
| `spots/knock.mp3`   | [door_knock.wav](https://freesound.org/people/wjtaylor/sounds/268500/)               | wjtaylor      | CC0-1.0 |
| `spots/bell.mp3`    | [Old Church Bell.wav](https://freesound.org/people/dsp9000/sounds/76405/)            | dsp9000       | CC0-1.0 |
| `spots/clock.mp3`   | [Church Clock Strikes 1.wav](https://freesound.org/people/JarredGibb/sounds/219047/) | JarredGibb    | CC0-1.0 |
| `spots/dog.mp3`     | [Dog_Barking.wav](https://freesound.org/people/ken788/sounds/386766/)                | ken788        | CC0-1.0 |
| `spots/glass.mp3`   | [Glass Break](https://freesound.org/people/avrahamy/sounds/141563/)                  | avrahamy      | CC0-1.0 |
| `spots/owl.mp3`     | [Owl Hoot](https://freesound.org/people/Breviceps/sounds/465697/)                    | Breviceps     | CC0-1.0 |
| `spots/wolf.mp3`    | [Howl of the night](https://freesound.org/people/kiwisarecool/sounds/203342/)        | kiwisarecool  | CC0-1.0 |
| `spots/horse.mp3`   | [horse neigh shortened.wav](https://freesound.org/people/shadoWisp/sounds/269571/)   | shadoWisp     | CC0-1.0 |
| `spots/crow.mp3`    | [crow.wav](https://freesound.org/people/nigelcoop/sounds/75162/)                     | nigelcoop     | CC0-1.0 |
| `spots/slam.mp3`    | [door_close](https://freesound.org/people/wjtaylor/sounds/266682/)                   | wjtaylor      | CC0-1.0 |
| `spots/cat.mp3`     | [cat meow](https://freesound.org/people/tuberatanka/sounds/110011/)                  | tuberatanka   | CC0-1.0 |
| `spots/rooster.mp3` | [Rooster Crow 1](https://freesound.org/people/BenjaminNelan/sounds/435508/)          | BenjaminNelan | CC0-1.0 |

## Media

No image, audio, video, or font files are stored in the repository (no `public/` directory). Everything below is original work made for this project and released under the project's MIT license.

- **Illustrations:** original SVG drawn in code. This covers the stick-figure theatre and its jointed figures, props and set pieces, curtains, the candy icon, scene backdrops, the stage director's staged shots, and the Halloween creatures.
- **Atmosphere:** rain, mist, stars, moon and similar effects are drawn on a canvas by code in `src/components/stage/atmosphere/`. No image files are used.
- **Logo and app icon:** original artwork drawn in code: the ghost mascot hugging a Halloween candy (`src/components/brand/GhostLogo.tsx`). `npm run icons` renders `public/icons/ghost-icon.svg` and the PNG sizes from it.
- **Sound:** recordings from the sound library above, mixed in the browser with the Web Audio API (`src/lib/audio/library.ts`, `src/components/audio/`).
- **Screenshots:** `.kiro/artifacts/` and `.scratch/` hold local test screenshots and are git-ignored. They are not part of the repository.
- **Landing page screenshots:** `public/landing/*.jpg` are screenshots of BrainCandy itself (our own work, MIT), showing public-domain book text (Wuthering Heights, Dracula, Frankenstein, The Red Fairy Book, The Turn of the Screw) and our own artwork and cover paintings.
- **Book text:** not stored. `src/lib/catalog/starter-shelf.json` holds only catalog records (title, author, short description, subjects, source link, and rights note) for each book.
