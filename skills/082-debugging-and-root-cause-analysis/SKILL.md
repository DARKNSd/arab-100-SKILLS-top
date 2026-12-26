---
name: 082-debugging-and-root-cause-analysis
description: >
  Reproduce defects, gather runtime evidence, isolate causal mechanisms, and verify minimal fixes without masking symptoms. Not feature implementation or broad regression planning.
---

# Debugging and Root-Cause Analysis

## Outcome
Turn an observed failure into a reproducible case, an evidence-supported causal explanation, and a minimal verified correction. Preserve unrelated behavior and document remaining uncertainty.

## When to use
- A crash, freeze, desync, incorrect value, visual glitch, missing event, or intermittent failure has been reported.
- A bug appears only after a sequence of actions, a scene transition, reconnect, or long session.
- Logs point to several possible subsystems and the true cause is unclear.
- A prior fix removed a symptom but the underlying defect may remain.

### Not for
Designing a new gameplay feature belongs to its relevant specialist; automated gameplay acceptance tests belong to 081; broad release regression and platform matrices belong to 083.

## Required inputs
- Exact observed behavior, expected behavior, reproduction steps, frequency, and first known occurrence.
- Project revision, engine/runtime version, build configuration, platform, and relevant device details.
- Logs, crash reports, stack traces, profiler captures, network traces, and save/test data where available.
- Recent code/content changes and known working revisions.
- Permission to modify the affected project and the smallest reliable reproduction environment.

## Workflow
1. Preserve the current project state and identify the exact revision and environment being examined.
2. Rewrite the report as: trigger, observed result, expected result, frequency, impact, and constraints.
3. Attempt the smallest reproduction without changing several variables at once.
4. Record whether the issue is deterministic, intermittent, environment-specific, or dependent on prior state.
5. Collect evidence before editing: logs, call stacks, object/state snapshots, timestamps, counters, and relevant profiler data.
6. Build a timeline of events and identify the first point where actual state diverges from expected state.
7. Form competing hypotheses and rank them by evidence, not intuition.
8. Design one discriminating experiment per leading hypothesis; change one variable at a time.
9. Reduce the reproduction by removing unrelated systems, assets, actors, or sequence steps.
10. Trace ownership, lifetime, ordering, authority, and data flow across the suspected boundary.
11. Identify the causal defect rather than patching a downstream visual or log symptom.
12. Implement the smallest scoped correction and preserve existing invariants.
13. Add a regression test or precise reproduction checklist that fails before the fix and passes after it.
14. Re-run the original reproduction, adjacent edge cases, and relevant tests.
15. Inspect the diff for accidental behavior changes, temporary diagnostics, and stale workarounds.
16. Report root cause, evidence, fix, verification performed, and unresolved hypotheses.

## Technical guidance
- Separate correlation from causation; temporal proximity to a recent commit does not prove that commit caused the defect.
- Use binary search across revisions only when builds and test data are comparable and the repository history is safe to inspect.
- For timing faults, capture monotonic timestamps and event ordering; wall-clock timestamps may jump.
- For memory faults, distinguish retained objects, allocation spikes, native resources, and GPU residency.
- For networking faults, compare authoritative server state, request identity, sequence numbers, and client presentation separately.
- For physics faults, record timestep, collision layers, transforms, velocity, and contact order.
- For data corruption, preserve a copy of the failing save or fixture before attempting repair.
- Avoid broad exception swallowing, arbitrary delays, repeated retries, or disabling validation as a debugging shortcut.
- Temporary logs should be scoped, privacy-safe, and removed or converted into structured diagnostics when no longer needed.
- A debugger attach, profiler, or editor inspection can alter timing; record the instrumentation used.
- Do not claim a root cause when evidence only supports a plausible hypothesis. State confidence and what test would disprove it.

## Examples
- A duplicated reward occurs after reconnect: compare request IDs and authoritative grant records, then test idempotency under repeated delivery.
- A character falls through a moving platform: capture collider transforms, simulation timestep, and platform motion before changing collision code.
- A scene crashes only on second entry: compare object lifetime and event subscriptions between first entry and re-entry.

## Validation
- The original failure can be reproduced or a deterministic proxy has been documented.
- Evidence identifies the first incorrect state transition or failing operation.
- The proposed cause explains all observed symptoms and survives a discriminating test.
- The fix is minimal, reviewable, and does not rely on disabling safeguards.
- The original reproduction and relevant adjacent cases pass after the fix.
- Logs, revision, environment, and confidence/limitations are recorded.

## Gotchas
- Fix hides the error but state remains wrong → inspect the earliest divergence, not the last visible symptom.
- Cannot reproduce locally → compare version, data, device, timing, and configuration before guessing.
- Several changes made together → causal attribution is lost → isolate changes and experiments.
- Crash disappears with logging enabled → instrumentation may change timing → use lower-overhead capture.
- Root cause stated as certainty without a discriminating test → label it a hypothesis and test it.

## Resources
- Unity debugging and profiling: https://docs.unity3d.com/Manual/Profiler.html
- Roblox debugging: https://create.roblox.com/docs/studio/debugging
- Godot debugger and profiler: https://docs.godotengine.org/en/stable/tutorials/scripting/debug/
- Unreal debugging and debugging tools: https://dev.epicgames.com/documentation/en-us/unreal-engine/debugging-tools-in-unreal-engine
- Use the exact engine-version reference for debugger, profiler, and crash-report workflows.

## Related skills
- 081 Automated Gameplay Testing — turns a reliable reproduction into executable coverage.
- 083 Regression and Compatibility Testing — checks the fix against supported configurations.
- 066 Multiplayer Observability — supplies cross-session logs, metrics, and traces.
- 076 CPU Performance Optimization — owns sustained CPU performance work rather than general defect diagnosis.

## Version notes
Last reviewed: 2026-12-26. Debugger and profiler interfaces vary by engine release, build type, and platform; confirm the actual project environment.
## GameForge live tools

Native Agent Skill discovered by Claude Code and Gemini CLI, backed by the shared local MCP server.

### Available operations
- gameforge_inspect_project
- gameforge_read_project_file
- gameforge_create_new_file
- gameforge_validate_project
- gameforge_run_checks
- gameforge_git_status

### Workflow
1. Inspect the selected project and engine using gameforge_inspect_project.
2. Read only necessary bounded files with gameforge_read_project_file; do not read credentials.
3. Follow this skill's workflow and define ownership, interface, performance budget, validation and rollback.
4. Edit existing files through native editor tools and review the diff. gameforge_create_new_file creates only missing files and refuses overwrite.
5. Run project validation and the narrowest relevant gameforge_run_checks profile.
6. Report repository changes using gameforge_git_status.

### Evidence and limitations
Report exactly what ran and what it showed. Static validation, profiling plans, unit tests, editor builds and device measurements are different. Do not claim frame-rate, memory, battery or loading improvement without a baseline and measurement.

### Approval
No delete/overwrite, arbitrary shell, deployment, publishing, data reset or history rewriting is available through the MCP tools.