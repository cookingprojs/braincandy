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

## Hosting services (free plans)

| Service        | Use                                 |
| -------------- | ----------------------------------- |
| Vercel (Hobby) | Hosting and the daily scheduled job |
| Turso (Free)   | Database (libSQL)                   |

## Media

None yet. Ambient sound is synthesized in the browser. Illustrations are original SVG drawn in code.
