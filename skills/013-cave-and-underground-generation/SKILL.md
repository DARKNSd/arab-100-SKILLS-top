---
name: 013-cave-and-underground-generation
description: >
  Designs underground world topology: cave graphs, tunnels, chambers, shafts,
  entrances, loops, branching, clearance, connectivity, and cave-specific validation.
  Use when caves must be generated or authored as traversable connected spaces. Not
  for generic outdoor terrain, room-based dungeon encounter layouts, or voxel meshing.
---

# Cave and Underground Generation

## Outcome

Create an underground network that is spatially connected, traversable, readable, and compatible with the chosen ground representation. Own cave topology and its geometric constraints. Delegate the underlying voxel/mesh implementation, terrain, and encounter-room design to their specialists.

## When to use

Use for natural cave systems, tunnel networks, underground rivers as route features, cave entrances, vertical shafts, chambers, branching routes, and multi-level subterranean traversal.

### Not for

- Block/voxel chunk data and meshing: 010-voxel-and-block-world-engineering.
- Outdoor landforms and terrain collision: 012-terrain-and-landscape-systems.
- Dungeon room/encounter grammar: 016-dungeon-and-interior-generation.
- General world seed orchestration: 011-procedural-world-generation.

## Required inputs

- Engine/version and chosen geometry representation (heightfield, mesh, voxel, signed-distance volume, or authored modules).
- Cave bounds, vertical range, world units, minimum clearance, player capsule/vehicle dimensions, and climb/fall rules.
- Target style: naturalistic, stylized, maze-like, linear, or hub-and-spoke.
- Required entrances/exits, gameplay landmarks, hazards, resource pockets, and traversal loops.
- Density, tunnel width/height ranges, chamber sizes, slope limits, and performance/memory budget.
- Whether caves are generated once, generated per seed, edited at runtime, or streamed.

## Workflow

1. **Read traversal constraints first.** Record character dimensions, camera clearance, step height, slope limits, jump/fall rules, and accessibility requirements.
2. **Build a logical graph.** Represent entrances, chambers, junctions, shafts, and exits as nodes; tunnels and passages as edges with length, width, elevation change, and traversal metadata.
3. **Define connectivity goals.** Decide whether the network is a tree, looped graph, hub-and-spoke, or layered graph. Guarantee required destinations are reachable before producing geometry.
4. **Generate macro topology.** Place major nodes and connect them under distance, vertical, and separation constraints. Reserve critical routes before optional branches.
5. **Shape tunnel paths.** Use bounded spline/curve paths or centerline samples; enforce curvature, slope, width, and ceiling clearance. Avoid sharp turns that create self-intersections.
6. **Create chambers.** Expand selected graph nodes into rooms with explicit entrances. Ensure chamber floors, ceilings, and tunnel transitions have no pinch points.
7. **Check geometric validity.** Test segment intersections, minimum wall thickness, self-overlap, unreachable pockets, and connection continuity. Keep a fallback/repair strategy for invalid edges.
8. **Realize geometry.** Send the logical network to the chosen terrain/voxel/mesh representation. Keep topology IDs attached to generated surfaces for navigation, quest placement, and diagnostics.
9. **Add navigational readability.** Use landmarks, lighting zones, color/value contrast, distinctive silhouettes, and loops that help players maintain orientation.
10. **Integrate gameplay.** Mark safe routes, hazards, resource nodes, encounter pockets, and one-way drops using explicit metadata; do not bury these rules in mesh names.
11. **Test navigation.** Run reachability checks and representative character traversal at worst-case dimensions/speeds. Include backtracking and intended shortcuts.
12. **Profile and stream.** Measure mesh/physics cost and provide chunk boundaries/ownership to the open-world streaming system if needed.

## Graph contract

A cave node should carry a stable ID, position, type, room bounds, and required clearance. An edge should carry stable ID, endpoints, centerline or curve data, width/height profile, maximum slope, traversal direction, and generation version.

Pseudocode reachability check:

~~~text
reachable = graph_search(entranceNode)
for each requiredExit:
    assert requiredExit in reachable
~~~

This is pseudocode. It checks graph connectivity, not collision clearance; both graph and realized geometry must be validated.

## Geometric and traversal rules

- Use the actual character/vehicle collision envelope plus a safety margin when checking tunnel width and ceiling height.
- Check slope and step transitions along the full centerline, not only at endpoints.
- Set minimum wall thickness where carving can expose the outside world or adjacent tunnels.
- Prevent coincident or near-parallel tunnel branches from creating paper-thin walls.
- Give every chamber a clear connection to at least one passage unless it is intentionally a dead-end reward area.
- Distinguish graph connectivity from physical connectivity: overlapping node bounds do not guarantee a walkable tunnel join.
- Define safe handling for vertical drops, ladders, climbing, swimming, and one-way traversal.

## Technical guidance

Represent cave connectivity separately from the final mesh. Enforce minimum passage clearance, reachable entrances, bounded slope/step transitions, and explicit vertical connections; validate graph reachability before expensive geometry construction.

## Engine integration

- **Unity:** inspect terrain, mesh, or voxel implementation already in the project. Keep cave graph data separate from generated mesh/collider assets and respect physics cooking constraints.
- **Roblox Studio:** select a representation appropriate to instance and terrain limits. A cave graph can be generated server-side while clients receive validated geometry/content.
- **Godot:** use the project's chosen mesh/voxel/add-on strategy; verify collision generation and static-body updates for the pinned version.
- **Unreal Engine:** inspect Landscape holes, mesh/volume tools, PCG integration, and World Partition needs. Validate packaged runtime behavior separately from editor generation.
- **Three.js/web:** use a mesh/voxel/implicit-surface generator suitable for the target browser. Keep cave graph generation independent so it can be tested without GPU resources.

## Examples

- A generated cave graph guarantees every required chamber is reachable from an entrance before corridors are meshed.
- A narrow branch that violates the configured player-clearance rule is regenerated or removed before finalization.

## Validation

- Every required entrance and exit is connected according to the intended graph.
- Realized geometry has continuous floor/ceiling joins and no accidental gaps.
- All critical routes meet player clearance, slope, and traversal rules.
- Optional branches do not cut through critical routes or create invalid wall thickness.
- Every generated room/passage has a stable ID for diagnostics and gameplay placement.
- A seed corpus includes dead ends, vertical transitions, loops, narrow branches, and maximum-size maps.
- Cave geometry and collision remain within declared memory and frame budgets.

## Gotchas

- **Graph says connected but player cannot pass:** connection nodes overlap logically but realized geometry has a blocking lip or pinch point.
- **Tunnels puncture nearby rooms:** minimum separation and wall thickness were not checked.
- **Cave generation traps the player:** critical exits were not validated against actual traversal rules.
- **Every cave looks like a random tube maze:** topology lacks hierarchy, landmarks, and deliberate route pacing.
- **Cave collision differs from visuals:** visual and collision representations are generated from inconsistent source data.
- **Large networks become unmanageable:** attach stable IDs and partition cave graph/geometry into bounded regions.

## Resources

- Unity: [Mesh API](https://docs.unity3d.com/ScriptReference/Mesh.html) — generated cave geometry and collider workflows.
- Roblox: [Terrain](https://create.roblox.com/docs/parts/terrain) — inspect terrain voxel options when carving cave spaces.
- Godot: [ArrayMesh](https://docs.godotengine.org/en/stable/classes/class_arraymesh.html) — mesh-based cave surfaces.
- Unreal: [Procedural Content Generation framework](https://dev.epicgames.com/documentation/en-us/unreal-engine/procedural-content-generation-overview) — generation workflows; verify runtime/editor scope.
- Three.js: [BufferGeometry](https://threejs.org/docs/#api/en/core/BufferGeometry) — generated surface geometry.

## Related skills

- 010-voxel-and-block-world-engineering owns voxel storage and meshing.
- 012-terrain-and-landscape-systems owns outdoor terrain representation.
- 016-dungeon-and-interior-generation owns artificial room/corridor encounter layouts.
- 024-navigation-and-pathfinding owns runtime navigation queries.
- 018-open-world-streaming owns cave-region residency when caves span streamed regions.

## Version notes

Last reviewed 2026-12-26. Cave carving, mesh generation, collision cooking, and runtime terrain editing are implementation-dependent. Verify chosen engine/plugin support and packaged target behavior before relying on dynamic carving.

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