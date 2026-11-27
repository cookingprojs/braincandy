# How Kiro Was Used to Build BrainCandy

This document is the submission write-up of our Kiro workflow. It is updated as work happens and records only what was actually done.

## Spec-driven development

- `.kiro/specs/braincandy-core/requirements.md`: requirements with numbered acceptance statements (R1 to R11), written before any implementation code.
- `design.md` and `tasks.md` follow in the same folder. Implementation tasks reference requirement numbers.
- `.kiro/specs/DECISION_LOG.md`: each reversible decision with the reason and how to undo it.

## Steering

- `.kiro/steering/product-vision.md`: product vision, living-page rules, audio rules, principles.
- `.kiro/steering/hackathon-standards.md`: engineering, accessibility, performance, licensing, and submission standards.
- `.kiro/steering/main-rules.md`: condensed rules that restore project context at the start of any session.

## Steering inclusion modes

- `always`: `main-rules.md`, `product-vision.md`, `hackathon-standards.md`, `COMMON_RULES.md`.
- `manual` (pulled in on request): planning notes such as `PROJECT_PLAN.md` and `TASK_LIST.md`.

## Custom agents (`.kiro/agents/`)

- `spec-reviewer`: read-only review of a change against requirement IDs, principles, and architecture rules.
- `license-auditor`: checks dependencies, assets, and book sources for commercial-use licenses and a complete `ASSETS.md`.
- `a11y-ux-reviewer`: checks the running app for accessibility, responsive layout, reduced motion, and text overlap.

## Skills (`.kiro/skills/`)

- `asset-licensing`: the procedure for adding any asset, book source, or dependency.
- `scene-rules`: how to extend the deterministic scene engine without per-book triggers.
- `public-repo-safety`: pre-commit check that content is accurate and safe to publish.

## Hooks

- Session start and post-compaction hooks reload `main-rules.md` so project context survives a reset.
- `quality-gate` runs on the agent Stop event: formatting check, lint, type check, and tests. A failure keeps the agent working until the checks pass. Kiro Web does not run file-save hooks, so the gate runs when the agent finishes a turn.

## Tests guiding the work

Property-based tests (fast-check) encode the rules from the steering files, and they caught real defects during development:

- The parser never changes, drops, or reorders words.
- Every scene decision carries a reason.
- The scene engine read "rain still fell" as a character falling. An exclusion list fixed it.
- The scan cleaner would have deleted repeated story lines such as a character saying "No." It now removes only lines that look like page headers.

## Workflow notes

- Research (licensing, hackathon rules) was done through web search during planning, and findings are recorded in the decision log.
- Planned: custom agents or sub-agents for review and asset-license auditing, recorded here only if used.

## Evidence

The commit history of `.kiro/` shows how the specs, steering, and hooks evolved.
