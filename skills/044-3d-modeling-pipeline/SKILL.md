---
name: 044-3d-modeling-pipeline
description: >
  Defines and reviews game-ready mesh construction: silhouette, topology, polygon
  density, modular pieces, pivots, mesh naming, geometric LOD strategy, and export
  readiness. Use when creating or revising source geometry for props, environments,
  or characters. Not for engine import configuration, texture painting, or skinning.
---

# 3D Modeling Pipeline

## Outcome

Deliver optimized, reusable 3D geometry whose silhouette, topology, scale, pivots, mesh separation, and LOD plan meet target visual and technical requirements. The model must be suitable for UV/texture, rigging where needed, and engine integration.

This skill owns source mesh construction and geometric quality, not downstream import settings or surface texture authoring.

## When to use

- A prop, environment piece, modular kit, or character mesh must be modeled or optimized.
- A model has shading artifacts, poor silhouette, excessive triangles, bad edge flow, or awkward pivots.
- A kit must support snapping, repetition, damage variants, or modular assembly.
- A mesh must be split/combined for animation, materials, visibility, or draw-call control.
- LOD geometry must preserve silhouette and important details at distance.
- Source mesh needs a game-ready review before UV, rig, and engine handoff.

### Not for

- Import settings, asset references, collision/LOD configuration inside an engine: use [043 3D Asset Integration](../043-3d-asset-integration/SKILL.md).
- UV texture painting, PBR maps, and surface authoring: use [045 Texture and Surface Authoring](../045-texture-and-surface-authoring/SKILL.md).
- Skeleton creation and weights: use [046 Character Rigging Pipeline](../046-character-rigging-pipeline/SKILL.md).

## Required inputs

- Asset role, camera distance, target device, art direction, and reference images.
- Scale, units, axis convention, pivot/origin requirement, and modular grid if applicable.
- Triangle/vertex budget, material-slot budget, mesh count, and LOD expectations.
- Deformation needs: static, rigid animated parts, skinned character, or deformable surface.
- UV/lightmap/texture requirements from the surface-authoring owner.
- Export format and downstream engine constraints supplied by asset integration.

## Workflow

1. Define asset screen-space importance, use distance, and whether it is modular or unique.
2. Gather reference views and identify primary, secondary, and tertiary forms.
3. Establish scale, unit system, origin/pivot, axis convention, and grid increments before modeling.
4. Block out primary volumes with simple geometry. Validate silhouette from gameplay camera angles first.
5. Add secondary forms and functional details only where they affect readability, interaction, or close-up views.
6. Choose topology flow for the asset: hard-surface support edges, deforming loops, or efficient static triangulation.
7. Separate mesh objects by motion, material, visibility, collision, and LOD needs—not arbitrary modeling convenience.
8. Inspect normals, smoothing, non-manifold edges, duplicate vertices, internal faces, and zero-area geometry.
9. Plan UV seam access, texel-density requirements, and material boundaries with the texture owner.
10. Create LODs from the same visual intent; remove details by screen-space importance, not a uniform percentage alone.
11. Set meaningful pivots, naming, hierarchy, and export collection.
12. Review wireframe, silhouette, shaded preview, and polygon statistics before handoff.

## Technical guidance

### Shape and silhouette

- Prioritize silhouette at expected gameplay camera distance. Tiny details should not consume geometry unless they affect outline, shadow, or close-up use.
- Use reference dimensions and consistent units. Avoid arbitrary visual guessing when objects must fit gameplay.
- Keep modular pieces aligned to a documented grid and place pivots at assembly points.
- Use bevels and weighted normals for hard-surface readability where supported; do not add dense bevel loops everywhere.
- Ensure repeated assets have consistent dimensions and attachment points.

### Topology and mesh hygiene

- Maintain clean edge flow where deformation or subdivision requires it. Static game meshes may be triangulated for predictable export, but inspect the triangulated result.
- Remove hidden/internal faces unless visible from another side or needed for deformation.
- Avoid non-manifold geometry and zero-area faces that can break baking, collision, or export.
- Control smoothing boundaries and custom normals with final triangulation and normal-map baking in mind.
- Use separate meshes for moving rigid parts when clearer and cheaper than skeletal deformation.
- Do not use polygon count as the only quality metric; silhouette, overdraw, material count, and vertex splits also matter.

### LOD and modularity

- Set LOD transitions based on projected screen size and camera behavior.
- Preserve silhouette and broad shading at lower levels; remove tiny geometry before major forms.
- Keep pivots and object bounds consistent across LODs to avoid popping.
- Ensure LODs share material assignments and UV conventions or provide explicit remaps.
- Modular kits need consistent edge dimensions, snapping points, thickness, and naming.
- Preserve a high-quality source mesh for baking details to lower-resolution targets where supported.

### Engine integration

- **Unity:** treat Blender/Maya or another DCC source as the modeling environment; deliver clean meshes to Model Importer. Coordinate vertex/triangle and material budgets with the active render pipeline and target device.
- **Roblox Studio:** keep mesh complexity and object count appropriate for real-time play. Verify current platform mesh specifications before choosing budgets; importer preview is a separate integration step.
- **Godot:** produce standard mesh assets and validate how the selected interchange format preserves normals, pivots, UVs, and hierarchy.
- **Unreal Engine:** use modeling standards compatible with Static Mesh/Skeletal Mesh workflows; distinguish external DCC geometry from editor Modeling Mode operations.
- **Three.js:** model for GPU-friendly buffers, material grouping, and instancing opportunities. Avoid unnecessarily fragmented meshes and excessive unique materials.

## Examples

### Asset modeling brief

~~~text
Asset: ModularStoneArch
Role: environment kit, repeated in world
Scale: project units, documented height/width
Pivot: bottom-center for placement
Pieces: left pillar, right pillar, lintel, optional trim
Silhouette: readable at target gameplay distance
Geometry: high source mesh + planned LOD0/1/2
Materials: limited slots, handoff to texture author
Collision: proxy shape requested from integration owner
~~~

This is an example brief, not a modeling software preset.

## Validation

- Silhouette is readable from gameplay, close-up, and expected lighting angles.
- Dimensions, units, origin, and modular snap points match the brief.
- Wireframe has no unintended duplicate/internal/non-manifold/degenerate geometry.
- Normals and smoothing do not produce unexplained shading seams.
- Mesh separation supports intended motion, materials, and visibility.
- LODs preserve silhouette and use compatible origins/bounds/material slots.
- Polygon and object counts fit the target budget; record counts rather than guessing.
- Source file opens cleanly and exports to a staging interchange file for review.

## Gotchas

- **Silhouette looks lumpy despite high polygon count** → primary forms are weak → revisit blockout and large shape proportions.
- **Black/shading seams** → normals, smoothing, or triangulation mismatch → inspect face orientation and final topology.
- **LOD pops sideways** → pivots or bounds differ → align origins and bounds across LODs.
- **Modular kit has gaps** → dimensions/grid increments are inconsistent → standardize module sizes and test repeated assembly.
- **Character deforms poorly** → edge loops do not support deformation zones → coordinate topology with rigging before adding detail.
- **Export has hidden faces** → source collection contains unused geometry → isolate export collections and validate output.

## Resources

- [Blender 5.4 mesh structure](https://docs.blender.org/manual/en/5.4/modeling/meshes/structure.html) — vertices, edges, faces, and mesh concepts.
- [Blender modeling manual](https://docs.blender.org/manual/en/latest/modeling/index.html) — mesh and object modeling workflows.
- [Roblox 3D Importer](https://create.roblox.com/docs/studio/importer) — preview and validation of exported geometry in Studio.
- [Godot 4.5 3D import configuration](https://docs.godotengine.org/en/4.5/tutorials/assets_pipeline/importing_3d_scenes/import_configuration.html) — downstream import settings.
- [Unreal Engine static mesh import](https://dev.epicgames.com/documentation/en-us/unreal-engine/importing-static-meshes-using-fbx-in-unreal-engine) — engine integration reference.

## Related skills

- [043 3D Asset Integration](../043-3d-asset-integration/SKILL.md) owns import, collision configuration, and engine-side setup.
- [045 Texture and Surface Authoring](../045-texture-and-surface-authoring/SKILL.md) owns texture creation and surface maps.
- [046 Character Rigging Pipeline](../046-character-rigging-pipeline/SKILL.md) owns skeleton and skin preparation.
- [012 Terrain and Landscape Systems](../012-terrain-and-landscape-systems/SKILL.md) owns terrain representation and landscape geometry.

## Version notes

Last reviewed: 2026-12-26. Blender 5.4 mesh structure and current Roblox/Godot/Unreal import references were checked. Mesh budgets and importer limits vary by platform and engine release. No model was created or exported during authoring.
## GameForge live tools

This specialist is discovered natively by Claude Code and Gemini CLI. Its local executable operations use the shared GameForge MCP server.

### Available operations
- gameforge_inspect_project
- gameforge_read_project_file
- gameforge_create_new_file
- gameforge_validate_project
- gameforge_run_checks
- gameforge_git_status
- gameforge_check_asset_manifest

### Workflow
1. Inspect the selected project with gameforge_inspect_project.
2. Read only relevant bounded files using gameforge_read_project_file; avoid secrets.
3. Follow the specialist's workflow and define ownership, contracts, acceptance tests, and rollback.
4. Edit existing files through the coding client's editor and review the diff. gameforge_create_new_file only creates new files, refuses overwrite, and defaults to dry-run.
5. Run gameforge_validate_project and the smallest relevant gameforge_run_checks profile.
6. Use gameforge_git_status to inspect final changes.

### Evidence
Report actual files, tools, output, test environments, and untested paths. Separate static checks, unit tests, engine builds, editor validation, and live multi-client tests. Never infer success from generated source alone.

### Approval boundary
No deletion, overwriting, data reset, deployment, publishing, or history rewrite through the base tools. Destructive work requires explicit approval and a backup.