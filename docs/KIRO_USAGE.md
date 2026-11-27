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
- Further hooks (formatting, linting, tests) are added when the code exists and are listed here once they are running.

## Workflow notes
- Research (licensing, hackathon rules) was done through web search during planning, and findings are recorded in the decision log.
- Planned: custom agents or sub-agents for review and asset-license auditing, recorded here only if used.

## Evidence
The commit history of `.kiro/` shows how the specs, steering, and hooks evolved.
