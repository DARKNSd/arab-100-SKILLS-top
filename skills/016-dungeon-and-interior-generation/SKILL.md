---
name: 016-dungeon-and-interior-generation
description: >
  Designs modular dungeon and building-interior layouts: room graphs, corridor
  grammar, keys and gates, encounter spaces, loops, landmarks, room constraints,
  and interior connectivity. Use when artificial interior spaces must be authored
  or procedurally assembled. Not for natural cave topology, city street layouts,
  or overall level pacing.
---

# Dungeon and Interior Generation

## Outcome

Produce an interior layout that is connected, navigable, readable, and designed around its intended gameplay. Own room/corridor topology and modular interior grammar. Delegate natural caves, exterior settlement layout, and whole-level pacing to their specialists.

## When to use

Use for dungeons, castles, bunkers, labs, ships, houses with complex interiors, room-based procedural maps, key/lock routes, and modular corridor systems.

### Not for

- Natural cave and tunnel networks: 013-cave-and-underground-generation.
- Street/block/parcel layout outside buildings: 015-city-and-settlement-generation.
- Whole-level route, pacing, and playtest review: 017-level-design-and-spatial-pacing.
- Room mesh/model production: 044-3d-modeling-pipeline.

## Required inputs

- Engine/version, grid or modular kit dimensions, coordinate and unit conventions.
- Room archetypes, corridor modules, door/gate sizes, ceiling height, and player clearance.
- Start, exit, mandatory objectives, optional rewards, keys, locks, checkpoints, and one-way transitions.
- Encounter types, difficulty progression, intended run length, and player movement capabilities.
- Procedural versus hand-authored requirement, seed policy, and allowed retries.
- Performance limits, lighting/visibility requirements, and nav/collision system.

## Workflow

1. **Inspect the kit.** Record module dimensions, pivots, doorway locations, wall thickness, ceiling/floor offsets, collision volumes, and permitted rotations.
2. **Define a room vocabulary.** Give each room archetype a stable ID, footprint, connection sockets, allowed neighbors, encounter role, and required props.
3. **Build a graph before geometry.** Model rooms as nodes and doors/corridors as edges. Mark critical-path, optional, loop, locked, secret, and one-way edges.
4. **Plan progression constraints.** Ensure keys or abilities are acquired before their gates; verify that no mandatory objective is behind a gate that requires itself.
5. **Set rhythm goals.** Alternate navigation, encounter, recovery, discovery, and reward spaces. Do not let random room selection produce the whole experience.
6. **Place macro rooms.** Reserve entrance, boss/goal, checkpoint, and required landmarks first; place connectors and optional rooms around them.
7. **Solve geometry.** Fit room footprints and doorway sockets; validate orientation, floor alignment, clearance, wall thickness, and collision continuity.
8. **Resolve doors and gates.** Give every connection a stable edge ID and explicit state owner; ensure door animation/collision changes do not create a traversable gap at the wrong time.
9. **Check navigation.** Validate connected walkable floor, reachable interactables, jump/drop limits, and AI pathing. Graph connectivity alone is insufficient.
10. **Apply art and encounter dressing.** Keep functional sockets and critical sightlines clear; use lighting and silhouettes to signal route hierarchy.
11. **Add seed-stable content.** Choose props, loot, and optional rooms from independent streams so cosmetic variation cannot break critical topology.
12. **Run progression and traversal simulations.** Test softlocks, wrong key order, unreachable rewards, spawn/exit adjacency, and backtracking cost.
13. **Review in player view.** Play the route rather than relying only on an overhead graph.

## Room graph contract

Room node fields: stable ID, archetype, footprint, elevation/floor, sockets, role, progression tags, and content budget.

Connection edge fields: stable ID, endpoints/sockets, door type, directionality, gate condition, traversal envelope, and lock state.

A graph validator should check:
- All required objectives are reachable under at least one valid progression state.
- Every locked edge has a reachable unlock condition.
- One-way drops do not invalidate required backtracking.
- Critical nodes have the intended number of independent routes.
- Optional rooms are actually optional and cannot accidentally contain required progression.

## Layout and pacing rules

- Use a small, well-defined kit before expanding room count.
- Keep corridor widths, door heights, and ceiling clearances consistent with the character controller.
- Do not connect modules by arbitrary overlap; use authored sockets and tolerance rules.
- Use loops intentionally to support navigation shortcuts, not as random graph noise.
- Provide landmark cues at major junctions and distinguish visually similar branches.
- Reserve space for camera turns, large enemies, boss telegraphs, and multiplayer circulation.
- Separate structural modules from room dressing so decoration can be changed without breaking topology.

## Technical guidance

Treat room topology, progression gating, and geometric placement as separate validation layers. Define room sockets, door compatibility, corridor clearance, lock/key reachability, and fallback room rules before assembling final meshes.

## Engine integration

- **Unity:** inspect prefab pivots, nested transforms, ProBuilder or selected modular kit, NavMesh workflow, and scene loading model for the pinned version.
- **Roblox Studio:** use modular Models with consistent pivots; budget instance counts, collision parts, and replication. Keep important door/lock state authoritative.
- **Godot:** use PackedScenes and explicit socket markers; validate navigation regions and scene ownership after assembly.
- **Unreal Engine:** inspect Level Instances, Data Layers, PCG, World Partition, and navigation behavior for the exact version; distinguish editor-only assembly from runtime assembly.
- **Three.js/web:** represent the room graph separately from meshes; instantiate modules using explicit transforms and generate collision/navigation from designated data rather than decorative geometry.

## Examples

- A dungeon graph guarantees that the exit is reachable after the intended key or switch dependency is satisfied.
- A room module with an incompatible door socket is rejected before placement rather than patched with a broken corridor.

## Validation

- Every required objective and exit is reachable in valid progression order.
- Every module connection aligns at its sockets with no floor, wall, or ceiling gaps.
- Room geometry satisfies player and encounter clearance.
- Locked/one-way routes cannot create unintended softlocks.
- Critical encounters have the required space, entry control, and exit state.
- Optional content does not invalidate required routes or exceed the budget.
- A seed corpus includes small, large, looped, locked, and one-way layouts.
- A human playtest confirms navigation readability and intended pacing.

## Gotchas

- **Rooms connect in the graph but not in game:** socket transforms, elevation, or collision boundaries do not align.
- **Player reaches the exit without the intended key:** progression conditions were not evaluated on graph edges.
- **Procedural dungeons feel repetitive:** room role and route rhythm are missing; adding more room art alone will not fix structure.
- **AI cannot enter a room:** navigation was not rebuilt or doorway width is smaller than the agent envelope.
- **Door opens visually but remains blocking:** animation and collision state are not driven by the same transition.
- **Random decoration hides an objective:** reserve interaction space and visibility corridors before dressing.

## Resources

- Unity: [Prefab manual](https://docs.unity3d.com/Manual/Prefabs.html) — modular room ownership and variant workflow.
- Roblox: [Pivot tools](https://create.roblox.com/docs/studio/pivot-tools) — consistent module placement and rotation.
- Godot: [PackedScene](https://docs.godotengine.org/en/stable/classes/class_packedscene.html) — reusable room modules.
- Unreal: [Level Instances](https://dev.epicgames.com/documentation/en-us/unreal-engine/level-instancing-in-unreal-engine) — reusable interior composition.
- Three.js: [Object3D](https://threejs.org/docs/#api/en/core/Object3D) — transform hierarchy for modular assembly.

## Related skills

- 013-cave-and-underground-generation owns natural cave networks.
- 015-city-and-settlement-generation owns exterior roads and parcels.
- 017-level-design-and-spatial-pacing owns complete player route pacing and playtest analysis.
- 024-navigation-and-pathfinding owns navigation data and route queries.
- 040-particle-and-vfx-systems owns authored environmental and encounter effects.

## Version notes

Last reviewed 2026-12-26. Scene instancing, navigation baking, collision updates, and runtime procedural assembly differ by engine version and package. Verify the target build and do not assume editor assembly is available at runtime.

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