---
name: asset-licensing
description: Add or check a third-party asset, sound, font, image, book, or dependency for BrainCandy. Use when adding any media, book source, or npm package.
---
Every shipped item must be free for commercial use.

Allowed: public domain, CC0, MIT, Apache-2.0, BSD, ISC, SIL OFL (fonts), CC BY (attribution recorded).
Rejected: CC BY-NC, CC BY-ND, any NonCommercial or NoDerivatives terms, "personal use only", unknown license, GPL/AGPL code linked into the app.

Steps:
1. Open the item's own source page and read the license there. Do not trust aggregator labels.
2. Confirm commercial use and modification are allowed.
3. Add an entry to `ASSETS.md`: name, file path, source URL, author, license (SPDX ID where one exists), attribution text if required, date checked.
4. For books: record the source library, the book's source URL, and its public-domain basis (for example "published before 1931, public domain in the US"). Strip source-library trademarks and boilerplate headers where the source's terms ask for it.
5. If anything is unclear, do not add the item. Pick another.
