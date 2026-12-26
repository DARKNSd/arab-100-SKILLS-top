---
name: 014-biome-and-ecology-design
description: >
  Defines biome identity and ecological rules: climate suitability, surface and
  vegetation palettes, resource distributions, transition zones, habitat niches,
  and lightweight ecosystem constraints. Use when regions need coherent environmental
  identity and compatible content distribution. Not for generating the world map,
  terrain geometry, or simulating a complete creature population.
---

# Biome and Ecology Design

## Outcome

Define a consistent set of biome rules that makes world regions feel distinct while keeping resource, vegetation, and habitat placement coherent. Own biome classification, environmental profiles, and transition logic. Delegate geometry, world topology, and full creature population simulation.

## When to use

Use when a world needs distinct forest, desert, tundra, marsh, volcanic, alpine, coastal, or fantastical regions; when vegetation, resources, ambient conditions, and habitat must follow regional rules; when biome borders look abrupt; or when designers need data-driven regional identity.

### Not for

- Creating macro world layout: 011-procedural-world-generation.
- Heightfield/terrain geometry: 012-terrain-and-landscape-systems.
- Population-level creature behavior and food-web simulation: 097-ecosystem-and-creature-simulation.
- Weather state simulation: 020-weather-and-climate-systems.
- Decorative foliage asset import alone: 043-3d-asset-integration.

## Required inputs

- World climate inputs or authored masks (temperature, moisture, altitude, latitude, exposure).
- Biome list, visual identity, gameplay purpose, and transition style.
- Resource types, rarity targets, vegetation/prop families, and habitat requirements.
- Terrain surface/material capabilities and world-generation data contract.
- Whether biome rules are static, seasonal, or influenced by world state.
- Performance constraints for sampling, placement, and runtime updates.

## Workflow

1. **Define biome identity in data.** Give every biome a stable ID, display name, climate envelope, allowed surfaces, signature features, and gameplay role.
2. **Choose classification inputs.** Use explicit climate or authored fields; do not infer biome solely from color or arbitrary random choice.
3. **Build a suitability function.** For each candidate biome, calculate whether local conditions fall inside its valid range. Define deterministic tie-breaking where ranges overlap.
4. **Design transitions.** Blend neighboring biome weights across a defined width or use curated transition bands. Keep hard boundaries only when fiction/gameplay calls for them.
5. **Separate biome from current weather.** A desert remains a desert during rain; current weather modifies conditions but does not silently rewrite biome identity.
6. **Define placement rules.** Set spawn masks for vegetation, rocks, resources, animals' habitat suitability, and points of interest. Use spacing, slope, elevation, and surface constraints from terrain queries.
7. **Define resource budgets.** Specify minimum/maximum density per area, rarity tiers, replenishment policy, and protection against accidental duplication at chunk borders.
8. **Preserve readable silhouettes.** Establish signature color/value ranges, vegetation height profiles, landmark motifs, and distance readability for each biome.
9. **Support seasonal or world-state variation.** Keep stable biome ID separate from seasonal palette/foliage state and world events.
10. **Expose designer tuning.** Store curves, ranges, palette references, and density settings in validated data assets/configuration.
11. **Visualize debug overlays.** Show biome IDs, weights, climate samples, resource masks, and transition bands.
12. **Verify boundary cases.** Test high altitude, coastlines, rain shadows, overlapping suitability ranges, rare resources, and deterministic chunk edges.

## Biome data contract

Each biome definition should include:
- Stable identifier and schema version.
- Climate suitability ranges/curves and priority/tie-break rule.
- Surface/material constraints and transition behavior.
- Vegetation, prop, resource, and habitat profiles.
- Visual identity references and optional seasonal overrides.
- Placement density, spacing, and exclusion rules.

A location may have one dominant biome plus normalized secondary weights for a transition. Do not create contradictory ownership where terrain, weather, and biome all independently decide the same surface material.

## Ecology rules

- Treat habitat suitability as a filter, not a guarantee that an animal population exists.
- Keep resource availability and replenishment explicit; visual density must not imply infinite gameplay resources.
- Use stable region/chunk identifiers for deterministic placement.
- Avoid sharp distribution discontinuities at chunk borders.
- Ensure rare content has a world-level budget or deterministic cap if rarity matters to progression.
- Treat player modifications (burned forest, drained wetland) as world-state overlays, not mutations to the base biome definition.

## Technical guidance

Define biome identity through a validated data profile and a placement/suitability model. Use gradual transition zones where appropriate, keep resource and vegetation rules consistent with climate inputs, and hand population dynamics to the ecosystem specialist.

## Engine integration

- **Unity:** use the project's data-asset pattern (for example, ScriptableObjects) for biome definitions; keep sampling and placement rules independent of scene objects.
- **Roblox Studio:** keep authoritative resource/population decisions on the server; avoid replicating large numbers of per-instance random decisions when clients can render deterministic local decoration.
- **Godot:** use Resources or project data files for biome definitions, and keep the classifier as a testable script/service rather than a node per sample.
- **Unreal Engine:** inspect PCG, Landscape layers, data assets, and World Partition integration for the pinned version. Keep biome tags/data separate from generated actor counts.
- **Three.js/web:** represent biome masks and profiles as data textures, arrays, or region metadata according to scale; don't require per-frame expensive classification of static terrain.

## Examples

- A high-altitude region blends from forest to alpine profiles across an ecotone instead of changing abruptly at a single tile.
- A resource placement validator rejects combinations that violate the biome's authored suitability rules.

## Validation

- Every biome has a distinctive, documented visual and gameplay identity.
- Climate samples classify deterministically and tie-break consistently.
- Transition widths produce no unintended hard seams.
- Resource and vegetation placement respects slope, surface, density, and habitat constraints.
- Chunk borders do not duplicate or omit resources.
- Weather changes do not overwrite stable biome identity.
- Seasonal/world-state overlays can change presentation without corrupting base rules.
- Debug overlays can explain why a location received its biome and content profile.

## Gotchas

- **A forest randomly appears in a desert:** placement is random rather than suitability-driven.
- **Borders look like stripes:** transition blending or neighboring sample continuity is missing.
- **Rare items cluster or duplicate at chunk edges:** placement has no stable world-level budget or deterministic ID.
- **Animals spawn in unsuitable regions:** habitat filter is disconnected from creature spawn logic.
- **Rain changes biome identity:** weather and biome state have been conflated.
- **All regions look the same:** biome profile lacks signature silhouettes, palette, and gameplay resources.

## Resources

- Unity: [ScriptableObject manual](https://docs.unity3d.com/Manual/class-ScriptableObject.html) — reusable biome data assets.
- Roblox: [Attributes](https://create.roblox.com/docs/scripting/attributes) — lightweight authored region metadata where appropriate.
- Godot: [Resources](https://docs.godotengine.org/en/stable/tutorials/scripting/resources.html) — reusable biome definitions.
- Unreal: [PCG framework overview](https://dev.epicgames.com/documentation/en-us/unreal-engine/procedural-content-generation-overview) — procedural placement context.
- Three.js: [DataTexture](https://threejs.org/docs/#api/en/textures/DataTexture) — sampled biome/region masks when a GPU representation is useful.

## Related skills

- 011-procedural-world-generation owns macro world layout and generation orchestration.
- 012-terrain-and-landscape-systems owns terrain data and ground queries.
- 020-weather-and-climate-systems owns current weather and climate simulation.
- 097-ecosystem-and-creature-simulation owns population dynamics and creature feedback loops.
- 043-3d-asset-integration owns external asset import and validation.

## Version notes

Last reviewed 2026-12-26. Biome classification is data-driven and engine-neutral. Validate each engine's data-asset, procedural placement, and server/client execution rules for the exact project version.

## GameForge live tools

Native Agent Skill for Claude Code and Gemini CLI. Local operations run through the shared GameForge MCP server; this file is not an executable program alone.

### Available operations
- gameforge_inspect_project
- gameforge_read_project_file
- gameforge_create_new_file
- gameforge_validate_project
- gameforge_run_checks
- gameforge_git_status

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