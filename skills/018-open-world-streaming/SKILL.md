---
name: 018-open-world-streaming
description: >
  Designs runtime world-region residency: spatial partitioning, load/unload policy,
  prioritization, asynchronous handoff, object lifetime, memory caps, and seamless
  traversal across large maps. Use when large environments must load around players
  without stalls or duplicated simulation. Not for world generation, save-file
  serialization, or persistent online backend architecture.
---

# Open-World Streaming

## Outcome

Keep only the necessary world regions and assets resident while preserving traversal continuity, gameplay correctness, and resource budgets. Own runtime region lifecycle and residency policy. Delegate world creation, durable save schemas, and online service ownership.

## When to use

Use when large maps stutter while loading, distant regions consume too much memory, players see missing/popping content, fast travel crosses unloaded areas, or multiple players need independent region priorities.

### Not for

- Generating region layout/content: 011-procedural-world-generation.
- Terrain mesh/LOD construction: 012-terrain-and-landscape-systems.
- Durable save/load schema and migration: 054-save-and-load-architecture.
- Persistent online world services: 064-persistent-online-world-backend.
- Multiplayer state replication: 059-state-replication-and-synchronization.

## Required inputs

- Engine/version and native streaming systems/plugins enabled.
- World partition size, coordinates, region/chunk dimensions, and asset dependency graph.
- Player positions, movement speed, teleport/vehicle behavior, and multiplayer count.
- Memory, CPU, IO, network, frame-time, and worst-case loading budgets.
- Which objects are static, cosmetic, interactive, persistent, or server-simulated.
- Spawn/respawn, fast travel, save, unload, and scene-transition requirements.

## Workflow

1. **Map the current residency problem.** Profile memory, IO, asset dependencies, scene/object counts, and frame-time spikes while traversing the largest route.
2. **Choose region granularity.** Balance load latency, unload churn, memory overhead, and dependency locality; avoid cells so small that every movement crosses many boundaries.
3. **Define a region state machine.** Example states: Absent → Requested → Loading → Ready → Active → Cooling → Unloading. Specify cancellation and failure transitions.
4. **Separate desired state from actual state.** Compute which regions should be resident based on player position, velocity, route, camera, mission needs, and safety margin.
5. **Prioritize requests.** Load nearby critical traversal regions first; then objective/mission regions; then visual horizon and optional content. Recompute priorities as players move.
6. **Resolve dependencies.** Identify shared assets, cross-region references, persistent actors, and objects that must survive region unload.
7. **Make loading asynchronous but bounded.** Limit concurrent IO/decompression/instantiation, use time budgets for main-thread work, and cancel obsolete requests.
8. **Prevent stale completion.** Tag each request with region generation/revision tokens. A late load result must not reactivate a region after it has been canceled or superseded.
9. **Define activation order.** Load data/assets, create collision, register navigation, restore required state, then expose interactive gameplay. Do not show a region as ready before critical systems are ready.
10. **Define unload safety.** Check active players, physics queries, projectiles, AI, cameras, quest references, and persistent object ownership before releasing resources.
11. **Handle boundaries.** Use prefetch margins, cross-region handoff, consistent terrain/lighting seams, and deterministic ownership for objects crossing cell borders.
12. **Budget memory.** Set per-region and global resident caps; reserve headroom for spikes and fallback content.
13. **Instrument streaming.** Log request reason, priority, wait time, bytes, instantiation time, active references, cancellation, and unload delay.
14. **Test movement extremes.** Run fastest vehicles, teleports, reverse direction, multiple separated players, low-end storage, and network-limited cases.

## Region lifecycle contract

Every region needs:
- Stable region ID and coordinate bounds.
- Explicit state and generation/revision token.
- Dependencies and reference count/ownership policy.
- Load priority and deadline/need-by estimate.
- Active players/agents and gameplay-critical references.
- Unload eligibility and cleanup procedure.
- Failure/retry policy and diagnostic reason.

Do not use a boolean such as isLoaded to represent queued, loading, active, failed, and unloading states. Those states have different guarantees.

## Multiplayer considerations

- Decide whether residency is client-local, server-global, or a hybrid.
- Keep authoritative gameplay simulation resident on the server independently from a client's visual streaming radius.
- Do not destroy server-owned persistent entities because one client streamed out a region.
- Define how a player entering an unloaded region is handled: prefetch gate, loading transition, temporary movement clamp, or server-side wait.
- Ensure two players crossing region boundaries cannot create duplicate owners or lose an entity during transfer.

## Technical guidance

Make region residency an explicit lifecycle with request priority, ownership, cancellation, and unload safety. Keep spatial region streaming separate from startup/asset bundle loading; stale asynchronous results must never resurrect an unloaded region.

## Engine integration

- **Unity:** inspect additive scene loading, Addressables, asset dependencies, and the exact version's scene/asset lifecycle. Avoid synchronous load/instantiate spikes.
- **Roblox Studio:** inspect Workspace streaming settings and model persistence behavior for the current platform. Distinguish client streaming from server simulation and test with multiple clients.
- **Godot:** inspect threaded resource loading, PackedScene instantiation, and node ownership. Ensure resources are not freed while nodes or callbacks still reference them.
- **Unreal Engine:** inspect World Partition, Data Layers, streaming sources, and server/client configuration for the pinned version. Validate actor ownership and dedicated-server behavior.
- **Three.js/web:** implement region manifests, fetch/cache policy, cancellation, worker decode, and GPU resource disposal. Ensure aborted or stale fetches cannot attach outdated objects.

## Examples

- Fast travel cancels irrelevant region requests, loads the destination dependencies, and activates gameplay only when required region data is ready.
- Two nearby players maintain separate relevance priorities while shared region data has one residency owner.

## Validation

- Critical regions are ready before the player reaches them at maximum expected speed.
- Streaming does not block the main thread beyond the declared frame budget.
- Memory remains below the resident cap during multi-player separation and fast travel.
- Cancelled/stale loads cannot reactivate obsolete region instances.
- Unload never removes objects with active references or authoritative ownership.
- Region boundaries have no holes, duplicate actors, or visible data discontinuities.
- Repeated enter/exit cycles do not leak GPU, scene, or network resources.
- Metrics identify why each region was loaded and when it became gameplay-ready.

## Gotchas

- **Players see empty space at speed:** prefetch radius is based on distance only, not velocity and load latency.
- **Memory climbs after repeated visits:** object/asset reference counts or cleanup are incomplete.
- **An old region appears after teleport:** asynchronous result was not checked against a request generation token.
- **One client unloads objects for everyone:** client visual residency and authoritative world ownership were conflated.
- **Scene is visible but collision is missing:** readiness was declared before collision/navigation activation.
- **Too many tiny loads:** region granularity or request coalescing is unsuitable for actual traversal patterns.

## Resources

- Unity: [Addressables](https://docs.unity3d.com/Packages/com.unity.addressables@latest) — asset dependency/loading workflow; pin the package version.
- Roblox: [Instance streaming](https://create.roblox.com/docs/workspace/streaming) — client-side Workspace streaming behavior and configuration.
- Godot: [ResourceLoader](https://docs.godotengine.org/en/stable/classes/class_resourceloader.html) — resource loading options; verify threaded behavior in the pinned release.
- Unreal: [World Partition](https://dev.epicgames.com/documentation/en-us/unreal-engine/world-partition-in-unreal-engine) — large-world region streaming and runtime sources.
- Three.js: [BufferGeometry.dispose](https://threejs.org/docs/#api/en/core/BufferGeometry.dispose) — explicit GPU resource cleanup for streamed geometry.

## Related skills

- 011-procedural-world-generation creates logical world regions and content.
- 012-terrain-and-landscape-systems owns terrain chunk geometry and LOD.
- 054-save-and-load-architecture owns durable serialization and migration.
- 059-state-replication-and-synchronization owns replicated entity state.
- 064-persistent-online-world-backend owns durable shared-world services.

## Version notes

Last reviewed 2026-12-26. Streaming behavior is version-, package-, platform-, and network-mode-dependent. Verify exact project settings, packaged build behavior, and dedicated-server/client behavior before relying on engine defaults.

## GameForge live tools

Native Agent Skill for Claude Code and Gemini CLI. Local operations run through the shared GameForge MCP server; this file is not executable by itself.

### Available operations
- gameforge_inspect_project
- gameforge_read_project_file
- gameforge_create_new_file
- gameforge_validate_project
- gameforge_run_checks
- gameforge_git_status
- gameforge_check_asset_manifest

### Execution workflow
1. Call gameforge_inspect_project and verify project root, engine and structure.
2. Use gameforge_read_project_file for bounded source/config inspection; never request secrets.
3. Follow the specialist workflow and define ownership, interfaces, acceptance checks and rollback.
4. Edit existing files with the client's native editor and review the diff. gameforge_create_new_file creates only new files, refuses overwrites and defaults to dry-run.
5. Run gameforge_validate_project and the narrowest suitable gameforge_run_checks profile. Mark unavailable engine tools as not run.
6. Use gameforge_git_status to report the final branch and working tree.

### Evidence required
- Report actual files, behavior, checks run and results.
- Separate static review, unit tests, engine build/editor launch and live multiplayer tests.
- For networking, verify server authority and observer convergence separately.
- File creation alone is not proof of a working feature.

### Safety boundary
No deletion, overwrite, database reset, deployment, publishing or history rewriting through these tools. Destructive actions need approval and a recovery point.