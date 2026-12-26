---
name: 011-procedural-world-generation
description: >
  Designs deterministic procedural generation pipelines for large playable worlds:
  seeded layouts, generation stages, spatial constraints, macro-to-micro composition,
  reproducibility, generation diagnostics, and content budgets. Use when a world,
  region layout, or world structure must be generated from rules and seeds. Not for
  specialized heightfield terrain, cave topology, city grammar, dungeon layouts, or
  runtime region streaming; hand those deliverables to their dedicated specialists.
---

# Procedural World Generation

## Outcome

Produce a reproducible world-generation system whose output is valid, navigable, configurable, and diagnosable. Own the orchestration and rules that place world-scale content. Delegate specialized geometry and domain rules to terrain, cave, biome, settlement, and dungeon specialists.

## When to use

Use when a map, island chain, overworld, region graph, or large world layout must be generated from a seed; when the same seed must reproduce the same logical world; when generation stages need constraints, retries, or deterministic debugging; or when designers need tunable generation parameters without editing core algorithms.

### Not for

- Heightfield representation, terrain sculpting, terrain LOD, or terrain collision: 012-terrain-and-landscape-systems.
- Cave network topology: 013-cave-and-underground-generation.
- Biome ecology rules: 014-biome-and-ecology-design.
- Settlement/dungeon grammar: 015-city-and-settlement-generation and 016-dungeon-and-interior-generation.
- Runtime load/unload: 018-open-world-streaming.

## Required inputs

- Engine/version, target platforms, world dimensions, coordinate convention, and world scale.
- Seed policy: user-selected, server-assigned, per-save, or deterministic test seed.
- Required world features, forbidden combinations, density ranges, and reachability constraints.
- Generation time and memory budgets, expected world size, and whether generation is offline, at load, or incremental.
- Which outputs are logical data, engine objects, or generated assets.
- Existing generation code, seed format, and save compatibility requirements.

## Workflow

1. **Inspect before designing.** Find the current world data model, coordinates, scene ownership, random sources, generation entry point, and save format. Identify authored landmarks that must be preserved.
2. **Write invariants.** Define bounds, minimum separation, reachability, valid slopes/clearance (delegated to terrain), required feature counts, and forbidden overlaps in testable terms.
3. **Choose generation scale.** Generate macro structure first (regions, routes, major zones), then place domain-specific content through specialist contracts. Avoid generating every prop in one global function.
4. **Make randomness explicit.** Derive independent deterministic random streams from the root seed and stable stage/region identifiers. Adding one decoration must not reshuffle the whole map.
5. **Separate plan from realization.** Produce a serializable logical plan before instantiating engine objects. Validate the plan, then realize it into scenes, actors, meshes, or prefabs.
6. **Order the stages.** Use dependencies such as world envelope → region graph → feature reservations → terrain/cave/settlement requests → traversal validation → decoration requests → realization.
7. **Constrain placement.** Use spatial indexes or bounded queries for overlap checks. Define conflict priority so optional features cannot erase a required route or landmark.
8. **Handle failed constraints.** Prefer bounded retries and local repair. Set maximum attempts and return a diagnostic explaining which constraint failed; never loop indefinitely.
9. **Expose designer controls.** Group parameters by intent, validate ranges, supply defaults, and record the seed plus parameter version with the generated result.
10. **Build diagnostics.** Visualize seeds, region IDs, reserved areas, failed placements, connectivity, and generation-stage timings.
11. **Verify determinism.** Run the same seed twice and compare canonical logical output, not unstable engine object IDs or mesh buffer ordering.
12. **Profile scale.** Measure generation time, peak memory, object count, retries, and worst-case seeds. Optimize the stage that measurements identify.

## Determinism contract

Derive stage-specific random streams from stable identifiers:

~~~text
stageSeed = Hash(rootSeed, stageName, stableRegionId, algorithmVersion)
rng = RandomStream(stageSeed)
~~~

This is pseudocode, not an engine API. Do not share one mutable random stream across unrelated stages: a new random draw in decoration must not change the location of a critical quest region. Document whether determinism is required only within one engine/version or across platforms and languages; floating-point and library differences can prevent cross-platform bit identity.

## Generation architecture

- **Logical plan:** region IDs, graph edges, feature reservations, spawn candidates, and content references.
- **Domain generators:** terrain, caves, biomes, settlements, and interiors implement their own input/output contracts.
- **Validation layer:** checks bounds, connectivity, minimum distances, budgets, and content compatibility.
- **Realization layer:** converts validated plans into engine-owned objects and assets.
- **Diagnostics:** captures seed, parameter set, algorithm version, failed constraints, and per-stage timing.

Never make generated scene nodes or meshes the only representation of the world plan. Logical data should be inspectable and, where required, serializable.

## Technical guidance

Use deterministic seeds and explicit generation stages; separate macro layout from terrain, biome, cave, settlement, and interior specialists. Validate constraints after each stage, bound retries, and log rejected candidates so a failed seed can be reproduced.

## Engine integration

- **Unity:** inspect the project's scene/prefab workflow, ScriptableObject configuration, and exact version. Keep generation data in plain serializable structures where practical; instantiate scene content after validation.
- **Roblox Studio:** separate server-owned world decisions from client visuals. Check DataModel size, instance count, replication cost, and server startup budget before realizing a dense generated map.
- **Godot:** inspect project version, Resources, PackedScenes, and node lifecycle. Keep seed/plan logic independent of scene instantiation so generation can be tested without rendering.
- **Unreal Engine:** inspect World Partition, level/actor ownership, data assets, and the editor/runtime generation boundary. Do not assume editor-only procedural tools are available in packaged runtime.
- **Three.js/web:** keep the logical plan in typed or structured application data; realize meshes/instances in bounded batches. Use workers for pure computation only when the chosen browser/runtime architecture supports them.

## Examples

- A seed generates the same island/region graph and stable IDs on repeated runs.
- A settlement placement stage rejects a candidate that violates a required coast or slope constraint, records the reason, and requests a bounded alternative.

## Validation

- Same seed + same algorithm/parameter version produces the same canonical logical plan.
- Different seeds produce meaningful variation without violating invariants.
- Required routes and landmarks survive optional feature placement.
- Every stage has a bounded time/retry policy and reports failures.
- The plan can be inspected without launching the full rendered world.
- A failed generation returns a useful reason and never silently emits a partially invalid world.
- Generation cost and peak object/memory counts remain within declared budgets.
- Seed, parameter version, and generator version are available to reproduce a reported map.

## Gotchas

- **Small changes reshuffle the whole map:** isolate random streams by stage and stable ID.
- **Some seeds create impossible layouts:** validate constraints early and use bounded retries/local repair.
- **Generation succeeds but routes are blocked:** add traversal validation after domain generators return.
- **Designer sliders break old saves:** version parameter schemas and migration behavior.
- **Tests pass only for one seed:** maintain a fixed seed corpus plus randomized property tests.
- **Editor tool works but shipping build fails:** confirm which generation APIs run in packaged runtime.

## Resources

- Unity: [ScriptableObject manual](https://docs.unity3d.com/Manual/class-ScriptableObject.html) — authored parameter/configuration assets.
- Roblox: [Random reference](https://create.roblox.com/docs/reference/engine/libraries/Random) — explicit seeded streams; inspect the current API contract.
- Godot: [RandomNumberGenerator](https://docs.godotengine.org/en/stable/classes/class_randomnumbergenerator.html) — controlled deterministic streams.
- Unreal: [Procedural Content Generation framework](https://dev.epicgames.com/documentation/en-us/unreal-engine/procedural-content-generation-overview) — distinguish editor/runtime capabilities in the target version.
- Three.js: [InstancedMesh](https://threejs.org/docs/#api/en/objects/InstancedMesh) — batch repeated generated visuals.

## Related skills

- 012-terrain-and-landscape-systems owns terrain representation and collision.
- 013-cave-and-underground-generation owns cave graph topology.
- 014-biome-and-ecology-design owns biome rules and ecological transitions.
- 015-city-and-settlement-generation and 016-dungeon-and-interior-generation own domain-specific layout grammars.
- 018-open-world-streaming owns runtime region residency.

## Version notes

Last reviewed 2026-12-26. This is an engine-agnostic process guide, not a claim that one generation API is supported identically across engines. Verify the exact engine version and whether each generator runs in editor, at build time, or in packaged runtime.

## GameForge live tools

Native Agent Skill for Claude Code and Gemini CLI. Local operations run through the shared GameForge MCP server; this file is not an executable program alone.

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
2. Use gameforge_read_project_file for bounded source/config inspection; never request credentials or secrets.
3. Follow this skill's process and define state ownership, interfaces, acceptance checks and rollback.
4. Edit existing files with the coding client's native editor and review its diff. gameforge_create_new_file only creates new files, refuses overwrite and defaults to dry-run.
5. Run gameforge_validate_project and the narrowest gameforge_run_checks profile. Report missing engine tools as not run.
6. Use gameforge_git_status to summarize final branch and working tree.

### Evidence required
- Report actual files changed, behavior, tools/checks run and output.
- Distinguish static review, unit tests, engine build, editor launch and live multi-client testing.
- Verify authoritative state and remote-client convergence separately for multiplayer.
- File creation alone does not prove a feature works.

### Safety boundary
Do not delete or overwrite files, reset saves, deploy, publish or rewrite history through these tools. Destructive operations require explicit approval and a recovery point.