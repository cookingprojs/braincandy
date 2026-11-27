# Decision Log

Reversible engineering and product decisions, with the reason and how to undo each.

| Date | Decision | Reason | How to undo |
|------|----------|--------|-------------|
| 2026-11-20 | Project and repo name: BrainCandy (`braincandy`) | Product owner's choice, fits the Halloween trick-or-treat theme | Rename repo and package name |
| 2026-11-20 | Kiroween (Halloween) theme window: Dec 1 to Mar 31 (four months) | Product owner's rule: four months per holiday, starting Dec 1 for this one | Change dates in theme config |
| 2026-11-20 | Stack: Next.js, TypeScript, SQLite, Canvas/SVG stage | Free and MIT licensed, one codebase for web and API, simple to run locally | Swap persistence behind the repository layer |
| 2026-11-20 | First-run guide: bat drops brain candy, then a skeleton finger points "tap here" until tapped, with a small dismiss | No audio; dismiss avoids trapping users | Remove the dismiss or add opt-in audio |
| 2026-11-20 | Checkout is a labeled demo | No payment provider available, saves build time | Add a provider behind the payment interface |
| 2026-11-20 | Develop in a private GitHub repo with no license file. Add the MIT LICENSE and make the repo public before submission (target: at least 3 days before December 4) | Keeps the option to change course before release. Submission requires a public repo with an OSI license clearly visible | Make the repo public earlier, or add the license earlier |
| 2026-11-27 | Kiro setup: steering inclusion modes, three custom agents, three skills | Keeps rules enforced and review repeatable | Edit or delete files in `.kiro/agents` and `.kiro/skills` |
| 2026-11-27 | Browser checks use the project's Playwright tests, not a committed MCP config | Workspace `mcp.json` is write-protected in this environment; tests are reproducible for judges too | Add `.kiro/settings/mcp.json` with `@playwright/mcp` (Apache-2.0) |
