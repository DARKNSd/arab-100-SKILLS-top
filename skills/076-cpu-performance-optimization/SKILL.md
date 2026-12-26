---
name: 076-cpu-performance-optimization
description: >
  Profile and reduce CPU time in game simulation, scripts, jobs, animation, physics, and synchronization through measured bottleneck analysis. Not GPU or memory ownership.
---

# CPU Performance Optimization
## Outcome
Improve CPU frame time and stability by identifying, prioritizing, and verifying reductions in simulation, scripting, physics, animation, job, and synchronization costs.
## When to use
- Diagnose main-thread spikes, low frame rate, long gameplay ticks, or CPU saturation.
- Optimize scripts, update loops, physics workloads, jobs, and data access.
- Establish CPU budgets and regression captures for target hardware.
### Not for
GPU rendering cost belongs to 077; memory residency and allocation strategy belong to 078; device-wide mobile constraints belong to 079.
## Required inputs
- Engine/runtime version, target CPU classes, frame-rate target, and threading model.
- Repeatable scene, input sequence, build configuration, and profiler captures.
- Main-thread, worker-thread, physics, animation, scripting, and synchronization metrics.
- Correctness constraints, determinism needs, and acceptable quality trade-offs.
## Workflow
1. Reproduce the performance symptom in a representative build and record device, scene, settings, and workload.
2. Capture frame-time distribution, not only average FPS; record p50, p95, p99, and worst spikes where tooling permits.
3. Separate main-thread critical path from worker activity, waits, locks, and job scheduling overhead.
4. Attribute cost to named systems using profiler markers and call stacks.
5. Establish a baseline and identify the highest-impact measured bottleneck.
6. Check accidental per-frame work: allocations, repeated queries, redundant transforms, string formatting, and unnecessary polling.
7. Reduce work frequency where behavior permits; use event-driven updates for state that rarely changes.
8. Bound AI, physics, animation, and world simulation work with distance/importance tiers where appropriate.
9. Batch compatible operations and reduce cross-thread synchronization; do not serialize work that can remain independent.
10. Evaluate data layout and cache locality before introducing complex job systems.
11. Use object pooling only when allocation/collection or creation costs are measured and object reset is correct.
12. Preserve gameplay correctness, determinism requirements, and authoritative state ownership.
13. Re-profile the same workload after each coherent change and compare frame-time distributions.
14. Run functional/regression tests and inspect worst-case scenes, not only the optimized showcase.
15. Record the bottleneck, evidence, change, measured result, and remaining trade-offs.
## Technical guidance
- Optimize critical-path time; a worker task that finishes late can still stall the frame at a dependency barrier.
- Avoid micro-optimizing code that does not appear in a representative profile.
- Measure release-like builds; editor overhead can distort results.
- Avoid excessive job granularity: scheduling and synchronization can cost more than the work.
- Avoid unbounded catch-up loops after a slow frame; define simulation-step and backlog policy.
- Keep thread ownership explicit for engine objects that are not safe to access concurrently.
- Distinguish CPU frame time from GPU frame time and display refresh limits.
- Unity Profiler/Jobs, Unreal Insights, Godot Profiler, Roblox MicroProfiler, and browser performance tools expose different data; verify exact version and capture method.
## Examples
- A repeated scene-wide search each frame becomes a cached event-driven registry, with invalidation on spawn/despawn.
- A distant NPC updates expensive decision logic less often while retaining safe movement and state transitions.
- A job system is retained only after capture shows a gain beyond scheduling overhead.
## Validation
- Same device, build, scene, and input produce comparable before/after captures.
- Target CPU frame-time budget is met at representative p95/p99 workload levels.
- No correctness, determinism, or networking regressions appear.
- Main-thread stalls and worker waits are understood, not hidden by average FPS.
- Stress and long-session tests show stable performance.
## Gotchas
- Optimize by intuition → irrelevant code changes → profile first.
- Average FPS improves but spikes remain → inspect percentile and hitch captures.
- Add threads everywhere → contention rises → measure parallel efficiency and waits.
- Pool everything → reset bugs and retained memory → pool only measured hot paths.
- Test only editor mode → false confidence → capture release-like builds on target hardware.
## Resources
- Unity Profiler: https://docs.unity3d.com/Manual/Profiler.html
- Unreal Insights: https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-insights-in-unreal-engine
- Godot profiler: https://docs.godotengine.org/en/stable/tutorials/scripting/debug/the_profiler.html
- Roblox MicroProfiler: https://create.roblox.com/docs/performance-optimization/microprofiler
## Related skills
- 077 GPU Performance Optimization — handles render/GPU bottlenecks.
- 078 Memory and Resource Optimization — handles allocation and residency.
- 079 Mobile Game Optimization — integrates CPU results with thermal and battery constraints.
## Version notes
Last reviewed: 2026-12-26. Profiler labels and threading APIs vary by engine/version; validate with the target build.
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