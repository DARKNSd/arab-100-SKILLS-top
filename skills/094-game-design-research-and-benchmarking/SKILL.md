---
name: 094-game-design-research-and-benchmarking
description: >
  Research game references, compare mechanics and player journeys, design fair benchmarks, and convert observations into testable design decisions. Not telemetry implementation or direct feature production.
---

# Game Design Research and Benchmarking

## Outcome
Produce a transparent, evidence-backed design brief that explains what was studied, what was observed, what remains uncertain, and which decisions should be tested in the project. Own research method, comparison criteria, and design recommendation quality.

## When to use
- Study a named game, genre, mechanic, progression loop, level structure, economy, or interface pattern.
- Compare reference experiences using consistent criteria instead of vague impressions.
- Prepare a design benchmark or structured playtest to assess usability, pacing, readability, or challenge.
- Validate assumptions before investing in a large feature or production milestone.

### Not for
Product telemetry and quantitative live-game measurement belong to 092; production scheduling belongs to 093; implementing a mechanic belongs to the relevant gameplay specialist.

## Required inputs
- Research question, decision to be informed, target audience, and intended game context.
- Reference games/products, available versions, platforms, regions, and observation access.
- Criteria for comparison: core loop, controls, pacing, readability, feedback, progression, economy, social flow, or accessibility.
- Constraints that affect transferability, such as genre, camera, input, session length, monetization model, and team capacity.
- Any provided footage, notes, screenshots, playtest observations, or direct experience records.

## Workflow
1. Write a narrow research question and state the decision that the findings should influence.
2. Select references using explicit relevance criteria; distinguish direct comparators from adjacent inspirations.
3. Record title, version/build, platform, observation date, mode, session conditions, and source for every observation.
4. Separate directly observed facts, measured values, player-reported opinions, and analyst interpretation.
5. Break each reference into comparable player journeys or mechanic stages.
6. Define a common scorecard with observable criteria and consistent scales before comparing references.
7. Examine first-session onboarding, repeated core loop, mastery path, failure/recovery, progression, and social systems as relevant.
8. Capture friction points, feedback timing, input demands, visual hierarchy, information density, and pacing.
9. Note differences in audience, context, platform, and business model that may explain why a mechanic behaves differently.
10. Compare multiple references where possible; do not generalize from one example.
11. Identify patterns, counterexamples, trade-offs, and design constraints rather than copying surface appearance.
12. Form hypotheses and translate them into small prototype or playtest questions.
13. Define what observation would support, weaken, or falsify each hypothesis.
14. Prioritize recommendations by player impact, implementation cost, uncertainty, and reversibility.
15. Produce a brief with evidence, limitations, source links, and proposed next experiment.
16. Revisit conclusions when new versions, player feedback, or project constraints invalidate assumptions.

## Technical guidance
- Research claims about current game behavior require current evidence; older footage may represent a different build or removed feature.
- Timestamp video observations and distinguish official promotional footage from gameplay capture or independent analysis.
- Do not infer hidden server rules, drop probabilities, or economy rates from a small sample unless the method supports that conclusion.
- When measuring time or frequency, define start/end points, sample count, player skill, and session conditions.
- Compare mechanics at the level of player goal, input, feedback, risk, and outcome; do not use visual similarity as proof of identical design.
- Avoid copying protected art, text, maps, assets, characters, or distinctive expression; extract high-level design principles and create original implementations.
- Include accessibility, localization, device, and network conditions when they materially affect the experience.
- Use neutral, consistent language; separate preference from evidence.
- State confidence and uncertainty, especially where data is incomplete or observations are anecdotal.
- A benchmark is not a universal ranking; explain the criteria and weighting used.
- Treat community reports as useful leads, not definitive facts; cross-check against direct observation or reliable documentation.
- Keep source records and observation notes so another designer can reproduce the comparison.

## Examples
- Compare three extraction-style games by entry preparation, exploration pressure, risk/reward choices, extraction feedback, and loss recovery.
- Review onboarding flows by recording each required action, time to first meaningful decision, failure explanation, and skip path.
- Test a hypothesis that clearer resource feedback improves crafting decisions through a small prototype and task-based playtest.

## Validation
- Research question and decision target are explicit.
- References and observed versions/platforms are recorded.
- Facts, measurements, opinions, and interpretations are clearly separated.
- Comparison uses consistent criteria and includes counterexamples or limitations.
- Recommendations include confidence, trade-offs, and a testable next step.
- Source material is used as evidence rather than copied as protected expression.

## Gotchas
- One popular game treated as industry standard → selection bias → include contrasting references and explain selection.
- Video from an old build → conclusions outdated → record date/version and verify current behavior.
- Scores reflect personal taste → criteria undefined → define observable anchors before scoring.
- Mechanics copied literally → originality/IP risk → abstract the underlying player problem and design a distinct solution.
- Small sample treated as probability proof → weak inference → disclose sample size and uncertainty.

## Resources
- Game Developers Conference Vault: https://gdcvault.com/
- Game Accessibility Guidelines: https://gameaccessibilityguidelines.com/
- Nielsen Norman Group research methods: https://www.nngroup.com/articles/
- Use official game documentation, developer presentations, and dated capture sources where available.
- For current named games, verify the version and publication date of each source before drawing conclusions.

## Related skills
- 092 Game Analytics and Telemetry — tests live product hypotheses with privacy-aware measurement.
- 093 Game Production and Task Planning — converts validated recommendations into milestones and tasks.
- 017 Level Design and Spatial Pacing — owns layout and player-route implementation.
- 002 Gameplay Systems Engineering — implements mechanics and their state transitions.

## Version notes
Last reviewed: 2026-12-26. Research is version- and context-dependent; re-verify references and repeat observations when the target game or platform changes.
## GameForge live tools

Native specialist Agent Skill for Claude Code and Gemini CLI; local project operations use the shared MCP server.

### Available operations
- gameforge_inspect_project
- gameforge_read_project_file
- gameforge_create_new_file
- gameforge_validate_project
- gameforge_run_checks
- gameforge_git_status

### Workflow
1. Call gameforge_inspect_project to establish project root, engine and structure.
2. Inspect necessary bounded files with gameforge_read_project_file, without requesting secrets.
3. Apply this skill's process with explicit ownership, interface contracts, acceptance criteria, and rollback.
4. Use the client's native editor for existing files and review its diff. gameforge_create_new_file creates new files only and refuses overwrite.
5. Run gameforge_validate_project and the most focused applicable gameforge_run_checks profile.
6. Use gameforge_git_status to inspect final changes.

### Evidence
Report actual changes, executed checks, output, environment and limitations. A plan, fixture or static review is not a completed runtime test. Do not invent benchmarks, compatibility or build results.

### Safety
The MCP tools do not delete/overwrite project files, reset data, deploy, publish, or rewrite Git history. Explicit approval and a recovery point are required for destructive actions.