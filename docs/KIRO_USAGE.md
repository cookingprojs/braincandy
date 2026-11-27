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

## Hooks
- Session start and post-compaction hooks reload `main-rules.md` so project context survives a reset.
- Further hooks (formatting, linting, tests) are added when the code exists and are listed here once they are running.

## Workflow notes
- Research (licensing, hackathon rules) was done through web search during planning, and findings are recorded in the decision log.
- Planned: custom agents or sub-agents for review and asset-license auditing, recorded here only if used.

## Evidence
The commit history of `.kiro/` shows how the specs, steering, and hooks evolved.
