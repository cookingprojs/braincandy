---
name: public-repo-safety
description: Check that a commit, document, or README is safe for the public BrainCandy repository. Use before committing docs, before pushing, and before making the repo public.
---
1. No secrets: API keys, tokens, passwords, `.env` files, private URLs.
2. Only product scope that is in `.kiro/specs/braincandy-core/requirements.md`. No speculative roadmap, no internal planning notes, no personal information.
3. Professional tone. No informal notes or owner-only commentary.
4. Claims are accurate: no feature described as working unless it works, demo features labeled as demos, cognitive benefits described as intended, never as medical claims.
5. Run `git diff --cached` and read every changed line before committing.
