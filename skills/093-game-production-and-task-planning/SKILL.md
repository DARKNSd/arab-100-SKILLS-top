---
name: 093-game-production-and-task-planning
description: >
  Turn game goals into an executable production plan with scope boundaries, milestones, dependencies, risks, owners, and reviewable deliverables. Not gameplay design research or code implementation.
---

# Game Production and Task Planning

## Outcome
Create and maintain a realistic, transparent production plan that connects the desired game outcome to prioritized deliverables, dependencies, owners, risks, and evidence-based completion criteria. Own planning and coordination rather than the implementation of specialist systems.

## When to use
- Start a new game project or organize an existing project's development roadmap.
- Break a large feature or milestone into reviewable tasks and explicit dependencies.
- Replan after scope, schedule, staffing, technical risks, or platform constraints change.
- Establish milestone gates, definition of done, handoffs, and progress reporting.
- Identify critical-path blockers and work that can safely proceed in parallel.

### Not for
Gameplay reference research and comparative design analysis belong to 094; implementation details belong to the relevant engineering skill; project migration and rescue belong to 100.

## Required inputs
- Product vision, target players, core loop, target platforms, and intended release shape.
- Current project state, repository health, existing builds, milestones, and known blockers.
- Team roles, available capacity, skill coverage, external dependencies, and decision owners.
- Scope constraints, schedule constraints, budget/resource assumptions, and risk tolerance.
- Acceptance criteria, testing approach, review cadence, and stakeholder communication needs.

## Workflow
1. Confirm the desired player-facing outcome and separate essential scope from optional ideas.
2. Inspect current project evidence before estimating: code, assets, tools, prototypes, tests, and known technical debt.
3. Break the game into deliverables and workstreams with clear ownership boundaries.
4. Define milestones around demonstrable outcomes, not only elapsed weeks or activity counts.
5. Decompose each deliverable into tasks small enough to review, test, and integrate.
6. Identify prerequisites, external dependencies, shared files, technical spikes, and critical-path items.
7. Estimate with ranges and confidence; state assumptions rather than inventing precision.
8. Reserve explicit time/capacity for integration, bug fixing, performance, accessibility, localization, and release validation.
9. Define entry/exit criteria for tasks and milestones, including evidence required for completion.
10. Assign a single accountable owner per deliverable and identify reviewers or supporting specialists.
11. Track risks by probability, impact, early warning, mitigation, and contingency owner.
12. Limit parallel work where multiple contributors would edit the same subsystem or depend on unfinished interfaces.
13. Maintain a decision log for scope changes, trade-offs, rejected options, and assumptions that became invalid.
14. Review progress using completed evidence, not optimistic percentage estimates or unverified status claims.
15. Replan when new evidence changes scope, dependencies, or risk; preserve the history of why the plan changed.
16. Close milestones with a playable/reviewable artifact, known limitations, and explicit next-step decision.

## Technical guidance
- Separate product scope, milestone, epic, task, and subtask; avoid a task list that mixes incompatible levels.
- Every task should have an outcome, owner, dependencies, acceptance criteria, and a clear blocked/done state.
- Use a work-in-progress limit to reduce context switching and half-finished integrations.
- Keep risky unknowns as time-boxed investigations with a decision deliverable, not hidden inside implementation estimates.
- Plan integration continuously; late integration creates unobserved contract conflicts.
- Track technical debt by impact and decision context, not as an unlimited miscellaneous backlog.
- Use ranges or relative sizing when uncertainty is high; revise estimates after prototypes produce evidence.
- A milestone is complete only when acceptance evidence exists and critical known issues are classified.
- Avoid equating more tasks closed with more player value delivered.
- Protect time for playtesting, build verification, crash triage, and post-release support.
- Keep responsibilities explicit across design, engineering, art, audio, QA, production, and publishing.
- Do not promise dates or capacity that depend on unconfirmed external approvals or unavailable contributors.

## Examples
- A multiplayer milestone is split into session creation, authoritative gameplay, replication, reconnect behavior, test coverage, and deployment evidence, each with an owner.
- A procedural world feature begins with a time-boxed risk spike for generation cost and save compatibility before committing to full production.
- A release gate requires a candidate build, supported-device smoke tests, known-issue review, and rollback readiness.

## Validation
- Every milestone has a player-facing or operational outcome and measurable exit criteria.
- Tasks have owners, dependencies, acceptance criteria, and reviewable deliverables.
- Critical dependencies and risks have named owners and mitigation paths.
- Progress reports distinguish complete, in progress, blocked, deferred, and unverified work.
- Integration, testing, accessibility, localization, performance, and release work appear in the plan.
- Scope and schedule changes retain a decision record and updated impact assessment.

## Gotchas
- Roadmap is a feature wishlist → no dependencies or acceptance gates → convert items into deliverables and milestones.
- Every task marked 90% → progress is not observable → use discrete outcomes and evidence.
- Parallel teams block each other → shared boundaries unclear → assign ownership and stabilize interfaces.
- Estimates treated as commitments → uncertainty hidden → state assumptions and confidence ranges.
- Testing pushed to the end → integration risk accumulates → reserve and schedule validation continuously.

## Resources
- Scrum Guide: https://scrumguides.org/
- GitHub Projects: https://docs.github.com/en/issues/planning-and-tracking-with-projects/learning-about-projects/about-projects
- Agile Practice Guide overview: https://www.pmi.org/standards/agile
- Read the selected task-management system's current documentation for workflows and automation.

## Related skills
- 001 Game Engine Architecture — supplies technical module boundaries for planning.
- 094 Game Design Research and Benchmarking — supplies evidence for design decisions.
- 081 Automated Gameplay Testing — defines repeatable behavior verification tasks.
- 084 Build and Release Engineering — owns build/release gates and artifact delivery.

## Version notes
Last reviewed: 2026-12-26. Planning formats are process choices, not universal guarantees; adapt estimates and gates to actual team size, project evidence, and delivery constraints.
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