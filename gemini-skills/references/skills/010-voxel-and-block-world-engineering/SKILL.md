---
name: 010-voxel-and-block-world-engineering
description: >
  Builds voxel and block-based worlds: chunk storage, block IDs, world coordinates,
  mesh generation, face culling, greedy meshing, edits, lighting data, collision
  updates, save format, and streaming boundaries. Use when implementing Minecraft-like
  terrain, editable block maps, chunk seams, slow rebuilds, or large block worlds.
  Not for generic procedural terrain heightmaps, cave layout design, or asset import
  pipelines.
---

# Voxel and Block-World Engineering

## Outcome

Build a block-world data model that can be edited, rendered, saved, and streamed without making the visible mesh the source of truth. Keep voxel data, chunk generation, mesh building, collision, and persistence as separate stages.

## When to use

Use for block grids, voxel terrain, editable cubes, chunked worlds, block placement/removal, chunk meshing, and persistent block changes.

### Not for

Do not own generic heightmap terrain, cave/dungeon layout design, asset import, or open-world service streaming. Use the relevant specialists for those separate deliverables.

## Required inputs

- Engine/version, graphics backend, and any voxel/mesh packages.
- Voxel dimensions, world scale, chunk dimensions, vertical bounds, and coordinate convention.
- Block catalog and rules: solidity, transparency, render layer, collision, emission, and durability-like game data.
- Required edit operations and whether edits must persist or replicate.
- Target world size, view distance, memory budget, device class, and expected edit rate.
- Current chunk data format, mesher, collision representation, and reproduction case if debugging.

## Workflow

1. **Define the data model first.** Choose a compact block ID representation and a separate definition table for block properties. Reserve an explicit empty/air value and version the data schema.
2. **Choose coordinate rules.** Document world-to-chunk and world-to-local conversion, negative-coordinate behavior, axis order, and boundary ownership. Use floor division for negative positions; integer truncation toward zero can assign negative coordinates to the wrong chunk.
3. **Design chunk storage.** Choose dense arrays for predictable access or sparse storage only when the world is genuinely sparse. Define dimensions, indexing order, serialization format, and memory layout.
4. **Separate generation from editing.** Use deterministic seeds and a repeatable generation pipeline. Player edits should be stored as deltas or authoritative edits rather than silently mutating the generator's base output.
5. **Build the simplest correct mesher.** Start with face culling: emit a face only when the neighboring block does not occlude it under the material rules. Confirm winding, normals, UVs, material groups, and chunk boundary neighbors.
6. **Optimize after correctness.** Add greedy meshing or other merging only after profiling. Merge faces only when material, orientation, lighting, transparency, and UV requirements are compatible.
7. **Handle chunk borders.** Mesh a chunk with access to the required neighbor data. When a boundary block changes, mark the owning chunk and affected neighbor chunks dirty.
8. **Separate render and collision meshes.** Collision can update less frequently or use coarser geometry when allowed. Do not rebuild every collider for a cosmetic change that does not alter collision.
9. **Schedule work safely.** Build chunk data on workers only when the engine permits it; create or mutate engine GPU/scene resources on the required thread. Attach a generation/version token so stale asynchronous mesh results are discarded.
10. **Implement lighting data deliberately.** Define whether light is baked, propagated, sampled from a voxel grid, or handled by engine lighting. Avoid an unbounded per-block recursive update.
11. **Persist edits, not necessarily the whole regenerated world.** Store seed, schema version, and changed block records when deterministic reconstruction is possible. Add migration rules when block IDs or dimensions change.
12. **Stream and unload.** Define load priority, in-flight request cancellation, chunk ownership, memory caps, and safe unload conditions. Do not unload a chunk still referenced by a physics query or active edit.
13. **Verify.** Test negative coordinates, boundary edits, cross-chunk faces, save/reload, stale async builds, and maximum concurrent chunk rebuilds.

## Coordinate and chunk rules

Use one explicit conversion contract:

```text
chunk = floor_divide(world_block, chunk_size)
local = world_block - chunk * chunk_size
```

This is pseudocode. The result must satisfy `0 <= local < chunk_size` even for negative world coordinates.

A block index function must be a single shared helper, not reimplemented differently by meshing, saving, lighting, and editing. Document the chosen axis order, for example X-fastest, then Z, then Y, and test it with known corner coordinates.

## Meshing rules

- Omit internal faces only when the neighbor's occlusion rule says the face is hidden.
- Treat transparent and semi-transparent blocks separately from opaque occlusion.
- Preserve per-face material assignment and UV orientation.
- Emit consistent triangle winding and normals.
- Include neighbor samples at chunk boundaries.
- Mark neighboring chunks dirty when an edit changes a border face.
- Use a meshing revision/token to reject results computed from stale block data.

Greedy meshing is not automatically correct for every material. Do not merge faces across incompatible transparency, texture, lighting, or per-face metadata.

## Engine integration

- **Unity:** inspect the target version's Mesh APIs and threading rules for mesh data creation and upload. Keep block arrays as the source of truth; generated Mesh objects are rebuildable output.
- **Roblox Studio:** verify current EditableMesh availability, permissions, asset limits, and runtime constraints before choosing it. If the target cannot support the required dynamic mesh workload, use chunked part/mesh assets or reduce edit granularity.
- **Godot:** inspect ArrayMesh/SurfaceTool and thread-safety rules for the pinned version. Create render resources only through the supported engine path and keep voxel data independent.
- **Unreal Engine:** verify the project's chosen runtime mesh component/plugin and collision cooking constraints. Separate chunk data generation from component updates and asynchronous collision work.
- **Three.js/web:** use BufferGeometry or the chosen voxel library for rendering, and keep typed block data in ordinary arrays/buffers. If workers build mesh buffers, transfer or copy results using a version token and update GPU attributes on the main thread as required by the renderer.

## Technical guidance

Keep voxel data as the source of truth and treat render/collision meshes as rebuildable outputs. Centralize world-to-chunk conversion, define negative-coordinate behavior, version edit data, dirty neighboring chunks after border edits, and reject stale asynchronous mesh results with revision tokens.

## Examples

- Removing a boundary block marks its owning chunk and adjacent chunk dirty so both sides rebuild the shared face correctly.
- A background mesher returns a revision-tagged buffer; the main thread applies it only if no newer block edit has occurred.

## Validation

- Known positive and negative world coordinates map to the expected chunk/local positions.
- The six faces of an isolated solid block render with correct winding and no duplicate internal faces.
- Adjacent full chunks have no seam gaps or missing boundary faces.
- Changing a border block updates every affected neighboring chunk.
- Transparent blocks follow explicit occlusion/material rules.
- Save/reload restores both generated base world and player edits.
- An outdated background mesh result cannot overwrite a newer edit.
- Chunk generation, mesh rebuilds, collision updates, and memory stay within the target budget.

## Gotchas

- **Negative blocks appear in the wrong chunk:** integer division truncates toward zero instead of using floor division.
- **Cracks appear between chunks:** meshing did not sample neighbor blocks or one side rebuilt without the other.
- **Faces disappear on transparent blocks:** the occlusion rule treats all non-air blocks as fully opaque.
- **A stale mesh overwrites a recent edit:** asynchronous builds need revision tokens checked before applying results.
- **Edits vanish after reload:** persist edit deltas and schema version, not only the generation seed.
- **Chunk rebuild hitches the game:** separate data generation, mesh construction, GPU upload, and collision cooking; budget each stage.
- **Collision lags behind visual edits:** define collision invalidation separately and prevent player interaction with stale collision state.

## Resources

- Unity: [Mesh scripting API](https://docs.unity3d.com/ScriptReference/Mesh.html) — read for mesh data and generated geometry.
- Roblox: [EditableMesh reference](https://create.roblox.com/docs/reference/engine/classes/EditableMesh) — read only after verifying current availability and permissions for the target experience.
- Godot: [ArrayMesh](https://docs.godotengine.org/en/stable/classes/class_arraymesh.html) — read for generated mesh surfaces.
- Unreal: [Procedural Mesh Component](https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Plugins/ProceduralMeshComponent) — read if the project uses that plugin; verify plugin availability and collision constraints.
- Three.js: [BufferGeometry](https://threejs.org/docs/#api/en/core/BufferGeometry) — read for custom chunk geometry and buffer updates.

## Related skills

- `011-procedural-world-generation` — generates world layout and seeded content.
- `012-terrain-and-landscape-systems` — heightfield and landscape terrain, not block voxels.
- `013-cave-and-underground-generation` — cave topology and navigable cave layouts.
- `018-open-world-streaming` — world-region streaming and lifetime policy.
- `088-asset-pipeline-automation` — import and processing pipelines.

## Version notes

Last reviewed 2026-12-26. Dynamic mesh APIs, runtime mesh permissions, worker support, collision cooking, and GPU upload rules vary considerably by engine and platform. Verify the exact version and target device before committing to a chunk/mesher design.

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