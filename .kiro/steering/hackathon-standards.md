---
inclusion: always
---
# Hackathon and Engineering Standards

Project: Kiroween 2026, Frankenstein category (stitch together a chimera of technologies into one app). The Costume Contest angle (haunting UI) is a secondary design opportunity.

Judging criteria, equally weighted: potential impact, technological implementation, design, innovation, presentation. Every feature should serve at least one of these.

## Functional integrity

- Never show a control that does nothing.
- Never fake success messages or pretend a feature exists.
- If a feature is unfinished, hide it, disable it, or label it experimental.
- Placeholder implementations must be documented.

## Architecture

- Modular components. Separate reading engine, media playback, ambience, visual effects, animation, story context, and settings.
- Each media layer can be enabled, disabled, and configured independently.
- Loose coupling between the reading engine and media systems. Predictable shared state.
- Reusable interfaces for media and story assets. No monolithic components.
- Scene context is computed from book content by a deterministic, explainable pipeline. AI may assist only where reliable, and never changes book text.

## Performance and reliability

- Smooth reading with effects on. Avoid unnecessary re-renders.
- Load large assets on demand. Never load all book media at once.
- Prevent competing audio sources. Clean up timers, listeners, audio instances, and animation resources.
- Handle missing or failed assets with fallback states.
- Persist reading progress and settings. Chapter switching and media toggling must not crash.

## Interface copy

- Professional, brief, reader-facing. No internal process descriptions ("checking the libraries", "fetching", "verifying").
- Loading states name what is loading ("Loading stories"). Errors state what happened and the next step.
- Keep the same voice everywhere: feed, reader, book pages, checkout.

## Accessibility

- Controls to turn off animation, sound, and each visual layer.
- Keyboard navigation, accessible labels, sufficient contrast, adjustable text size and spacing.
- Respect `prefers-reduced-motion`.
- Audio is never required to understand the story. No disruptive autoplay audio.
- No information conveyed only through animation or color.

## Responsive design

Mobile-first. Adapt controls, reading width, and media presentation per screen size. Do not just shrink the desktop UI.

## Security and privacy

- No secrets in the repo. Use environment variables and server-side handling.
- Collect minimal personal data. Sanitize rendered content and untrusted input.
- Document licenses for all dependencies and assets in `ASSETS.md`.
- Only use dependencies and assets that are free for commercial use: public domain, CC0, MIT, Apache-2.0, BSD, or attribution-only licenses with the attribution recorded. Reject NonCommercial, NoDerivatives, and copyleft licenses that would conflict with MIT.

## Code quality

Strict typing, explicit error handling, purposeful dependencies, no duplicated logic, tests for critical behavior. Do not silence errors to pass the build.

## Scope order

1. Stable, beautiful reading experience
2. Working ambience system
3. Narration and audio controls
4. Story-contextual atmosphere
5. One memorable working mini-performance
6. Settings and personalization
7. Advanced integrations if time and reliability permit

Build a complete vertical slice before expanding.

## Kiro usage (keep evidence in `.kiro/`)

- Specs: requirements, acceptance criteria, tasks before major implementation.
- Steering: vision, standards, conventions.
- Hooks: formatting, linting, tests where they add value.
- Record what Kiro enabled in `.kiro/specs/KIRO_FEATURES_USAGE.md` and summarize it in the README.

## Submission readiness

Working app, public demo URL, public repo, OSI license (MIT), README (install, setup, usage, architecture, testing), `.kiro/` directory, concise description, public demo video under 3 minutes, Kiro usage explanation, third-party disclosure, reproducible setup.
