---
name: 015-city-and-settlement-generation
description: >
  Generates and validates settlement layouts: road networks, blocks, parcels,
  building footprints, districts, service coverage, and readable urban structure.
  Use when villages, towns, cities, outposts, or roads must be laid out procedurally.
  Not for interior dungeon rooms, manual level pacing, or complete world generation.
---

# City and Settlement Generation

## Outcome

Create a settlement layout that is structurally connected, visually legible, functionally zoned, and compatible with terrain and gameplay constraints. Own the street/block/parcel/building layout grammar. Delegate terrain, building interiors, and moment-to-moment level design.

## When to use

Use when generating or systematizing villages, towns, cities, industrial sites, camps, outposts, districts, street grids, road hierarchies, and building placement.

### Not for

- World-scale region placement: 011-procedural-world-generation.
- Terrain geometry and slope/collision: 012-terrain-and-landscape-systems.
- Building interior/dungeon room graphs: 016-dungeon-and-interior-generation.
- Hand-authored encounter and player pacing: 017-level-design-and-spatial-pacing.
- Building mesh/asset creation: 044-3d-modeling-pipeline.

## Required inputs

- Settlement purpose, population/scale target, aesthetic references, and world era/theme.
- Site boundary, terrain slope constraints, water/shoreline access, hazards, and entrances.
- Required district types, landmark buildings, service destinations, and exclusion zones.
- Road width classes, block size, parcel frontage, building size range, and density.
- Pedestrian/vehicle traversal rules, navigation requirements, and accessibility constraints.
- Engine/version, asset kit, target platform, and generation/performance budget.

## Workflow

1. **Inspect the site and content kit.** Confirm boundary, terrain queries, road/building modules, scale convention, entrances, and authored landmarks.
2. **Define functional requirements.** List districts, services, population capacity, main routes, defensive/access constraints, and must-reach destinations.
3. **Choose a settlement grammar.** Select a pattern appropriate to the site: organic radial, riverfront, grid, branching village, linear road, fortified ring, or hybrid.
4. **Generate the primary network.** Place arterial routes and key connections first. Use terrain slope and obstacle constraints to avoid impossible grades or excessive earthwork.
5. **Create blocks and parcels.** Subdivide reachable areas into buildable parcels with frontage, access, minimum separation, and landmark reservations.
6. **Assign districts.** Place compatible uses using adjacency/avoidance rules; keep noisy, hazardous, residential, civic, and commercial zones intentionally related.
7. **Place buildings by footprint.** Fit actual bounding footprints, entrances, service access, roof clearance, and lot orientation; avoid using only pivot points for collision checks.
8. **Validate pedestrian and vehicle connectivity.** Check dead ends, path width, turn radius, slopes, bridges, stairs, and accessible alternatives.
9. **Check service coverage.** Confirm essential destinations are reachable within a chosen distance/time budget, without pretending every procedural settlement needs realistic city planning.
10. **Add authored exceptions.** Place landmarks, plazas, gates, market squares, and story locations after the structure is valid, but reserve their parcels before optional buildings.
11. **Realize modular assets.** Use stable IDs for roads, parcels, buildings, and entrances. Keep layout data separate from scene instances for regeneration.
12. **Review readability.** Inspect from ground level and overhead; fix confusing junctions, repetitive silhouettes, blocked sightlines, and implausible scale.
13. **Verify repeatability and cost.** Test multiple seeds/site shapes and record failed parcel placements and generation timings.

## Layout model

Keep distinct graphs/layers:
- **Road graph:** intersections and segments with width, grade, surface, direction, and access class.
- **Block/parcel layer:** bounded polygons with frontage, buildable area, zoning, and reserved status.
- **Building layer:** footprint, height range, entrance positions, floor count, and archetype.
- **Service graph:** important destination nodes and reachability/distance relationships.
- **District layer:** contiguous or intentionally separated zones with identity and transition rules.

Don't force a single grid over terrain that demands an organic layout. Don't use building placement to hide a broken road graph.

## Technical guidance

- Validate polygons for self-intersection and minimum area before subdividing.
- Keep road junction topology separate from road mesh generation.
- Use terrain samples along road segments, not only at endpoints, to detect slope changes.
- Fit buildings with full footprints and clearance margins; then validate entrance-to-road connectivity.
- Use stable IDs so regenerated decoration does not alter parcel ownership.
- Define density and height envelopes by district; preserve skyline landmarks.
- Reserve plazas/landmarks and service access before filling parcels with optional buildings.

## Engine integration

- **Unity:** use modular prefab kits and data-driven parcel/building definitions; inspect terrain sampling and NavMesh workflow for the pinned version.
- **Roblox Studio:** budget instance counts and replication; consider reusable building models and server-authoritative ownership of interactive buildings.
- **Godot:** use PackedScenes for building modules and data Resources for archetypes; validate NavigationRegion/NavigationServer behavior in the target version.
- **Unreal Engine:** inspect PCG, splines, landscape queries, instancing, and World Partition support; separate editor generation from packaged runtime generation.
- **Three.js/web:** represent road/parcel graphs as logical geometry and batch repeated buildings with instancing; ensure generated collision/navigation is not inferred from decorative meshes.

## Examples

- A village generator creates a connected main road and secondary paths before placing parcels and buildings.
- A building placement pass rejects footprints that intersect protected roads, steep slopes, or required landmarks.

## Validation

- All required districts and landmarks fit inside the site boundary.
- Road graph reaches every required service/building entrance.
- Road grades, widths, turn radii, and building clearances meet declared gameplay limits.
- Parcels do not overlap and buildings fit their parcel footprints.
- District placement follows adjacency/exclusion rules.
- Player-scale review confirms readable junctions and usable entrances.
- Multiple seeds produce coherent variety without broken connectivity.
- Instance, draw-call, collision, and memory costs stay within budget.

## Gotchas

- **Buildings look placed but entrances are blocked:** validate entrance-to-road path, not only footprint overlap.
- **Roads cut through hills:** sample terrain along the full segment and define allowable grade/bridging.
- **Every town becomes a grid:** select settlement grammar from site and fiction rather than applying one template.
- **Service buildings cluster randomly:** include service coverage and district adjacency rules.
- **District boundaries look artificial:** add deliberate transition streets/blocks and compatible mixed-use edges.
- **Regeneration changes story landmarks:** reserve stable parcels and stable IDs before procedural filling.

## Resources

- Unity: [Splines package manual](https://docs.unity3d.com/Packages/com.unity.splines@latest) — road/route curve authoring; pin the package version in the project.
- Roblox: [PivotTo](https://create.roblox.com/docs/reference/engine/classes/Model#PivotTo) — placing modular settlement models with consistent pivots.
- Godot: [Navigation overview](https://docs.godotengine.org/en/stable/tutorials/navigation/navigation_introduction_3d.html) — verify traversable paths.
- Unreal: [PCG framework overview](https://dev.epicgames.com/documentation/en-us/unreal-engine/procedural-content-generation-overview) — procedural placement workflows.
- Three.js: [InstancedMesh](https://threejs.org/docs/#api/en/objects/InstancedMesh) — repeated building/prop rendering at scale.

## Related skills

- 012-terrain-and-landscape-systems supplies reliable ground/slope queries.
- 016-dungeon-and-interior-generation owns interiors and room connectivity.
- 017-level-design-and-spatial-pacing reviews player-facing routes and encounter rhythm.
- 024-navigation-and-pathfinding owns navigation data and runtime path queries.
- 044-3d-modeling-pipeline owns building kit modeling standards.

## Version notes

Last reviewed 2026-12-26. Procedural placement, splines, navigation, and instancing APIs differ by engine release and package version. Pin dependencies and validate generated settlements in the packaged target, not only in editor preview.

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