---
name: 078-memory-and-resource-optimization
description: >
  Own memory budgets, allocation behavior, resource lifetimes, leak diagnosis, and CPU/GPU asset residency across game runtime. Not asset loading sequence or mobile-specific whole-device tuning.
---

# Memory and Resource Optimization
## Outcome
Keep runtime memory use predictable by budgeting allocations, controlling object/resource lifetimes, diagnosing leaks, and managing CPU/GPU residency.
## When to use
- Diagnose memory growth, out-of-memory failures, fragmentation, excessive allocations, or resource leaks.
- Define memory budgets for scenes, assets, objects, and runtime subsystems.
- Optimize pools, caches, textures, meshes, buffers, and release behavior.
### Not for
Asset delivery and asynchronous load sequencing belong to 080; world-region streaming belongs to 018; whole mobile device optimization belongs to 079.
## Required inputs
- Target platforms, memory limits, engine/runtime version, and allocator/garbage-collector model.
- Memory snapshots over time, allocation call stacks, resource inventory, and scene lifecycle.
- Asset sizes and formats, pool/cache policies, and expected peak concurrent content.
- Ownership rules for objects, handles, native resources, and asynchronous operations.
## Workflow
1. Capture memory at startup, representative gameplay, peak load, scene transition, and after returning to baseline.
2. Separate managed heap, native allocations, GPU resources, audio buffers, temporary allocations, and process-level memory.
3. Define budgets by subsystem and scene state, including safety headroom for transient peaks.
4. Identify growth patterns: steady leak, high-water cache, fragmentation, burst allocation, or expected residency.
5. Trace allocation sites and resource ownership; identify who creates, retains, and releases each object.
6. Establish explicit lifetime rules for scene-owned, session-owned, global, pooled, and transient resources.
7. Fix unbounded references, event subscriptions, callbacks, coroutines/tasks, and caches that retain obsolete objects.
8. Reduce hot-path allocation and avoid repeated large temporary buffers where measured.
9. Bound pools and caches with maximum capacity, eviction policy, and observable hit/miss metrics.
10. Audit texture, mesh, animation, audio, and buffer formats against quality and residency needs.
11. Ensure GPU/native handles are released through documented engine lifecycle APIs and not merely dropped from managed references.
12. Coordinate asynchronous cancellation so late completions cannot resurrect resources after their owner is destroyed.
13. Test repeated load/unload, reconnect, respawn, and long-session loops.
14. Compare snapshots and allocation traces; confirm memory returns to an expected plateau rather than requiring an exact zero.
15. Document budgets, ownership, cleanup hooks, and regression thresholds.
## Technical guidance
- Distinguish allocation rate from retained memory; they require different remedies.
- A garbage-collected heap may remain reserved after collection; inspect live objects and process memory separately.
- GPU resource release can be deferred by the driver; use engine-supported diagnostics and lifecycle rules.
- Pooling trades allocation churn for retained memory; pools must be bounded and reset safely.
- Caches require explicit size limits, eviction, and invalidation rules.
- Avoid manual low-level memory management unless the engine/runtime documents ownership and release requirements.
- Handle asynchronous load completion after cancellation and object destruction.
- Do not unload shared assets while another scene or subsystem still references them.
- Engine profilers expose different memory categories; record exact version and platform when comparing snapshots.
## Examples
- A scene reload retains old event listeners and references; explicit teardown returns live-object count to its baseline.
- A projectile pool grows without limit; a maximum size and overflow policy bound retained memory.
- A texture cache is keyed by asset identity and evicts least-recently-used entries under a measured budget.
## Validation
- Repeated scene cycles reach a stable live-memory plateau within the documented budget.
- No unbounded pool/cache growth occurs under long sessions.
- Resource ownership is documented and release paths are exercised.
- Async completion after cancellation does not attach stale resources.
- Memory snapshots compare the same device, scene, build, and lifecycle points.
- Visual/audio quality and load correctness remain intact after format/residency changes.
## Gotchas
- Heap size does not fall after collection → inspect live allocations and runtime reservation separately.
- Pooling increases memory indefinitely → cap pools and define overflow behavior.
- Asset unloaded while still referenced → centralize ownership and reference counting where appropriate.
- Only test one scene exit → run repeated transitions and reconnect loops.
- Large temporary arrays cause spikes → reuse bounded buffers after profiling confirms the hotspot.
## Resources
- Unity memory profiling: https://docs.unity3d.com/Packages/com.unity.memoryprofiler@latest
- Unreal memory insights: https://dev.epicgames.com/documentation/en-us/unreal-engine/memory-insights-in-unreal-engine
- Godot optimization: https://docs.godotengine.org/en/stable/tutorials/performance/index.html
- Roblox performance optimization: https://create.roblox.com/docs/performance-optimization
## Related skills
- 076 CPU Performance Optimization — owns CPU execution cost.
- 077 GPU Performance Optimization — owns GPU workload.
- 079 Mobile Game Optimization — combines resource use with thermal and lifecycle constraints.
- 080 Loading and Asset Streaming Optimization — owns when assets are brought in and out.
## Version notes
Last reviewed: 2026-12-26. Memory categories, allocators, and resource-release semantics vary by engine and platform.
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