---
name: 012-terrain-and-landscape-systems
description: >
  Engineers terrain and landscape representation: heightfields, sculpting data,
  terrain materials, chunked terrain, level of detail, erosion-like shaping,
  traversability, and terrain collision. Use when landforms, hills, cliffs, ground
  surfaces, or terrain performance/collision must be built or debugged. Not for
  whole-world placement, cave networks, or water surface rendering.
---

# Terrain and Landscape Systems

## Outcome

Deliver a terrain representation that is visually coherent, traversable, editable when required, and affordable on the target device. Own ground geometry, terrain data, terrain LOD, and terrain collision. Do not take ownership of world-scale content distribution or underground topology.

## When to use

Use for heightmaps, terrain chunks, sculpting, landscape materials, terrain holes where supported, terrain collision, terrain LOD, terrain streaming boundaries, and ground sampling.

### Not for

- Macro world layout and seeded placement: 011-procedural-world-generation.
- Cave/tunnel topology and underground rooms: 013-cave-and-underground-generation.
- Biome identity and ecological rules: 014-biome-and-ecology-design.
- Water surface appearance: 036-water-rendering.
- Runtime loading policy across world regions: 018-open-world-streaming.

## Required inputs

- Engine/version, terrain system/plugin, graphics pipeline, and target device.
- World dimensions, vertical range, unit scale, height resolution, and coordinate orientation.
- Editable versus static terrain requirements; runtime edit frequency and persistence needs.
- Surface/material layers, texture budget, vegetation/prop handoffs, and expected slope classes.
- Collision fidelity, player/vehicle speed, maximum drop/step, and navigation requirements.
- Camera distance range, frame budget, memory budget, and existing terrain assets.

## Workflow

1. **Inspect the existing ground system.** Identify built-in terrain, custom meshes, heightmap formats, collision providers, terrain materials, and version-specific limitations.
2. **Define the terrain contract.** State coordinate scale, height range, sample spacing, normals, holes, material IDs, collision behavior, and terrain query semantics.
3. **Choose representation.** Use a heightfield for mostly single-valued ground surfaces. Use mesh or volumetric terrain when overhangs, caves, bridges, or multiple vertical surfaces are required.
4. **Set resolution from gameplay scale.** Sample spacing must represent the smallest relevant landform without creating unnecessary triangles or texture memory.
5. **Separate source data from render output.** Store height/material data independently of generated meshes so LOD, collision, and rebuilds can be derived consistently.
6. **Design materials.** Define slope/height masks, material transitions, UV/world-scale rules, texture tiling, and mobile fallback. Prevent visible seams between chunks.
7. **Build collision intentionally.** Match collision resolution to movement speed and gameplay. Keep collision stable while render LOD changes; do not let visual tessellation create a changing physics surface unexpectedly.
8. **Add LOD.** Use distance/error thresholds and neighboring-level seam handling. Avoid abrupt topology cracks or material shifts at LOD boundaries.
9. **Support edits safely.** For sculpt/dig operations, define dirty regions, dependency radius, collision invalidation, undo/redo, and save deltas before enabling arbitrary runtime deformation.
10. **Integrate navigation.** Expose reliable ground-height, normal, slope, and clearance queries; hand navigation mesh generation to the navigation specialist.
11. **Profile worst cases.** Measure visible terrain chunks, draw calls, triangles, texture memory, collision cooking, and edit latency.
12. **Validate on target hardware.** Test steep slopes, chunk edges, holes, maximum view distance, low-memory devices, and fast-moving players.

## Terrain representation choices

| Representation | Good fit | Important limitation |
|---|---|---|
| Heightfield | Hills, valleys, rolling ground | Cannot represent caves or overhangs in one vertical column |
| Chunked mesh | Arbitrary cliffs, arches, custom topology | Requires explicit LOD, collision, and seam management |
| Voxel/volume | Overhangs and editable volumetric ground | Higher storage and meshing complexity |
| Engine landscape system | Large authored outdoor maps | Runtime edit and platform behavior varies by engine/version |

Do not select a heightfield simply because it is easy to sample; first check whether the design contains overhangs, tunnels, vertical walls, or stacked walkable surfaces.

## Technical guidance

- Use one canonical world-to-sample conversion function for rendering, collision, save data, and gameplay queries.
- Define edge sampling and border ownership so neighboring chunks agree on shared vertices.
- Generate normals consistently; avoid per-chunk normal recalculation that produces lighting seams.
- Keep terrain material IDs and collision flags in source data, not inferred from shader color.
- For runtime sculpting, mark only affected data tiles dirty and coalesce repeated edits before rebuilding.
- Separate render LOD from collision LOD; choose collision updates based on gameplay risk and physics budget.
- Treat vegetation placement and biome masks as consumers of terrain queries, not as terrain-owned state.

## Engine integration

- **Unity:** inspect the pinned Terrain/mesh workflow and render pipeline. Check TerrainData resolution, texture-layer limits, holes, and collider update costs for the exact version and platform.
- **Roblox Studio:** inspect the current Terrain API and material/voxel resolution. Use region edits carefully; benchmark replication and server/client cost before frequent runtime terrain modification.
- **Godot:** core projects may use meshes, height data, or third-party terrain tools. Validate add-on maintenance, collision behavior, and editor/runtime support before adopting one.
- **Unreal Engine:** inspect Landscape, Nanite compatibility/limitations for the project version, collision settings, and World Partition integration. Do not assume every landscape feature is available on every target platform.
- **Three.js/web:** terrain is usually represented by BufferGeometry or a heightfield library; build explicit chunk LOD, skirt/seam strategy, ray/physics integration, and typed-data memory budgets.

## Examples

- A terrain chunk changes LOD while retaining a stable ground query and avoiding visible cracks at neighbor boundaries.
- A sculpted hill updates its collision representation without rebuilding unrelated distant terrain.

## Validation

- Terrain samples return consistent height, normal, material, and coordinate values at chunk edges.
- Adjacent render chunks show no cracks, flipped faces, or unexpected normal seams.
- Collision remains stable as render LOD changes.
- Required slopes, steps, cliffs, holes, and traversal regions match gameplay constraints.
- Runtime edits update render and collision only in the affected region.
- Save/reload preserves terrain edits when editing is supported.
- Worst-case visible terrain meets the declared frame, memory, and loading budgets.
- Tests include low-end target hardware or a documented substitute profile.

## Gotchas

- **Lighting seams between chunks:** normals or edge samples are computed differently at each chunk.
- **Player falls through after sculpting:** collision invalidation was not synchronized with changed terrain data.
- **Distant terrain pops:** LOD thresholds, morphing, or neighbor-level constraints are missing.
- **Heightmap cannot model the required map:** an overhang or multi-level area needs mesh/volume geometry.
- **Terrain edits cause full-map rebuilds:** dirty-region boundaries are too broad or data ownership is not chunked.
- **Roads float or sink:** terrain sampling and road placement use different coordinate or deformation rules.

## Resources

- Unity: [Terrain manual](https://docs.unity3d.com/Manual/terrain-GettingStarted.html) — terrain data, tools, and target-version capabilities.
- Roblox: [Terrain](https://create.roblox.com/docs/parts/terrain) — voxel terrain editing and material behavior.
- Godot: [HeightMapShape3D](https://docs.godotengine.org/en/stable/classes/class_heightmapshape3d.html) — heightmap collision; pair with a separately chosen visual terrain system.
- Unreal: [Landscape overview](https://dev.epicgames.com/documentation/en-us/unreal-engine/landscape-outdoor-terrain) — landscape authoring and runtime constraints.
- Three.js: [BufferGeometry](https://threejs.org/docs/#api/en/core/BufferGeometry) — generated terrain mesh buffers.

## Related skills

- 011-procedural-world-generation supplies macro placement and terrain-generation requests.
- 013-cave-and-underground-generation owns cave geometry and connections.
- 014-biome-and-ecology-design defines biome surface rules and ecological placement.
- 018-open-world-streaming owns region residency and load priority.
- 024-navigation-and-pathfinding owns navigation data and route queries.

## Version notes

Last reviewed 2026-12-26. Terrain tools, texture limits, runtime editing, collision cooking, and LOD behavior vary by engine release and target platform. Check the exact version's documentation and profile the actual packaged build.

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