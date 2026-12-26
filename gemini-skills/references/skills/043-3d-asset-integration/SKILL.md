---
name: 043-3d-asset-integration
description: >
  Integrates externally created 3D assets into an existing game project: formats,
  import settings, scale/axis conversion, hierarchy, pivots, materials, collision
  proxies, LODs, dependencies, and reimport safety. Use when a model arrives from
  an art tool or asset source and must become a reliable engine asset. Not for
  creating the mesh, painting textures, or authoring its character rig.
---

# 3D Asset Integration

## Outcome

Deliver a reusable, correctly scaled, correctly oriented, and project-compliant engine asset with validated hierarchy, materials, collisions, LODs, naming, dependencies, and reimport behavior. Preserve the source asset and make engine-side adjustments traceable.

This skill owns the handoff from external asset to usable project asset, not creation of the source mesh or its textures.

## When to use

- A downloaded or artist-produced model must be imported into a game engine.
- A model is rotated, scaled, missing materials, split incorrectly, or has broken hierarchy after import.
- Collision, pivots, LODs, mesh compression, or material slots need project-specific setup.
- Reimport overwrites manual changes or creates duplicate objects/assets.
- A large asset library needs consistent validation and dependency tracking.

### Not for

- Mesh construction, topology, and modeling decisions: use [044 3D Modeling Pipeline](../044-3d-modeling-pipeline/SKILL.md).
- Texture painting and PBR map authoring: use [045 Texture and Surface Authoring](../045-texture-and-surface-authoring/SKILL.md).
- Character skeleton and skin-weight creation: use [046 Character Rigging Pipeline](../046-character-rigging-pipeline/SKILL.md).
- General automated content processing: use [088 Asset Pipeline Automation](../088-asset-pipeline-automation/SKILL.md) when authored.

## Required inputs

- Engine/version, import pipeline, project folder conventions, and target platforms.
- Original source file, source application/version, interchange format, and export settings.
- Expected world scale, unit convention, forward/up axes, pivot/origin contract, and hierarchy needs.
- Mesh/material/texture/animation dependencies and intended asset roles.
- Collision requirements, LOD distances, lightmap/UV needs, and rendering tier.
- Whether changes must survive reimport and how source files are versioned.

## Workflow

1. Preserve the original source file and inspect file type, hierarchy, units, axes, names, materials, and dependencies.
2. Compare the asset against project conventions: scale, origin/pivot, orientation, naming, folder path, and allowed format.
3. Select interchange format based on required features. No format preserves every application feature.
4. Inspect import preview/settings before committing the asset to the shared project.
5. Import into a temporary/test location first; do not overwrite a production asset with an unverified revision.
6. Validate hierarchy, transforms, material slots, texture references, normals/tangents, UV channels, and animation/skeleton data if present.
7. Configure engine-side materials without changing source art unless required; record overrides.
8. Add or verify collision proxies, LODs, lightmap settings, and platform-specific compression/mesh options.
9. Check dependencies and ensure no source file references an unavailable local path.
10. Reimport the source and confirm approved overrides remain or are reapplied deterministically.
11. Place the asset in a representative scene and inspect scale, shading, collision, and performance.
12. Promote from staging to production only after acceptance checks pass.

## Technical guidance

### Interchange and source preservation

- Choose FBX, glTF/GLB, or another supported format based on the data actually required; no format preserves every DCC feature.
- Prefer glTF/GLB for supported scene/material/animation handoff where it fits the engine pipeline; check importer limitations.
- Keep source files separate from generated engine assets. Do not treat an imported object as the only editable source.
- Record exporter version, axis/scale options, triangulation rules, and texture packing assumptions.
- Avoid editing generated import outputs directly when the engine regenerates them.

### Transform, hierarchy, and naming

- Define units and axes once at the pipeline boundary. Detect meters-versus-centimeters scale before placement.
- Place pivots at meaningful points: floor contact, hinge, wheel axle, grip, socket, or character root.
- Preserve hierarchy when child parts animate independently; merge only when draw-call benefit does not break material/LOD needs.
- Use predictable names for root, mesh parts, collision proxies, sockets, and LOD groups.
- Apply transforms in the source application when that is the canonical workflow; avoid stacking compensating transforms in multiple engines.
- Check negative/mirrored and non-uniform scale because they can affect normals, culling, and physics.

### Engine-side configuration

- Separate visual mesh from collision proxy when render topology is too dense or concave for runtime physics.
- Select collision complexity according to use: simple primitives/convex proxies for dynamic objects; complex collision only when justified and supported.
- Validate LOD transitions and material-slot consistency. A missing slot on lower LODs creates visible popping.
- Confirm mesh compression, lightmap UV channel, and shadow participation for static assets.
- Keep texture references inside the project or a documented delivery location.

### Engine integration

- **Unity:** use Model Import Settings and inspect Model, Rig, Animation, and Materials tabs as applicable. Keep source assets in version control; use presets only for asset classes sharing settings.
- **Roblox Studio:** the 3D Importer supports model preview and configurable file/rig/geometry settings. Inspect warnings, scale, materials, and rig before upload/publishing.
- **Godot:** configure imported scenes through the Import dock/advanced settings and prefer modifying source data when practical. Formats have different feature fidelity.
- **Unreal Engine:** use the FBX/static or skeletal mesh import path appropriate to the asset. Confirm import options, material/texture creation, collision, and LOD settings before reimporting.
- **Three.js:** load through the chosen loader, commonly GLTFLoader for glTF. Validate scene graph, material support, texture color spaces, animation clips, and GPU resource disposal.

## Examples

### Asset handoff manifest

~~~text
Asset: SM_AncientGate
Source: source/ancient_gate.blend
Interchange: ancient_gate.glb
Units: meters
Forward/Up: documented exporter convention
Origin: center at hinge pivot
Hierarchy: GateRoot > LeftLeaf, RightLeaf
Materials: Stone, Bronze, EmissiveRunes
Collision: simplified static proxies
LOD: 0/1/2 with matching material slots
Reimport: source file is canonical; overrides recorded separately
~~~

This is a sample manifest, not an engine serialization format.

## Validation

- Imported dimensions and orientation match the approved source reference.
- Pivot/origin supports expected placement, attachment, or animation.
- Hierarchy and material-slot count are correct and stable after reimport.
- Textures resolve without missing-file warnings and use intended color/data interpretation.
- Normals, tangents, winding, UV sets, and mesh visibility are correct.
- Collision behaves as intended and is not unnecessarily complex.
- LODs switch without obvious popping, missing materials, or severe silhouette loss.
- Reimport does not silently overwrite approved settings or duplicate assets.
- Record import-preview/editor checks separately from packaged build and target-device checks.

## Gotchas

- **Model is 100 times too large/small** → source and engine units differ → fix scale convention at export/import boundary.
- **Model faces backward** → forward/up axis mismatch → correct exporter preset and avoid extra runtime rotations.
- **Material is missing** → source material/texture path is not portable → package dependencies and reassign in engine.
- **Pivot is inconvenient** → source origin was not designed for placement → correct origin in source and reimport.
- **Collision is too expensive** → render mesh is used as dynamic collision → create simplified proxies.
- **Reimport resets edits** → generated data was modified directly → move overrides into supported settings or source data.

## Resources

- [Roblox Studio Importer](https://create.roblox.com/docs/studio/importer) — preview, format support, rig/geometry settings, and asset import flow.
- [Godot 4.5 import configuration](https://docs.godotengine.org/en/4.5/tutorials/assets_pipeline/importing_3d_scenes/import_configuration.html) — import dock and non-destructive scene configuration.
- [Godot available 3D formats](https://docs.godotengine.org/en/4.5/tutorials/assets_pipeline/importing_3d_scenes/available_formats.html) — glTF and other formats with limitations.
- [Unity asset importing](https://docs.unity3d.com/6000.0/Documentation/Manual/ImportingAssets.html) — general import workflow; use the model-specific manual section for detailed options.
- [Unreal Engine static mesh FBX import](https://dev.epicgames.com/documentation/en-us/unreal-engine/importing-static-meshes-using-fbx-in-unreal-engine) — static mesh import options.
- [Three.js GLTFLoader](https://threejs.org/docs/pages/GLTFLoader.html) — loading glTF/GLB content.

## Related skills

- [044 3D Modeling Pipeline](../044-3d-modeling-pipeline/SKILL.md) owns source mesh creation and geometry standards.
- [045 Texture and Surface Authoring](../045-texture-and-surface-authoring/SKILL.md) owns texture sets and surface maps.
- [046 Character Rigging Pipeline](../046-character-rigging-pipeline/SKILL.md) owns source skeleton/skin preparation.
- [088 Asset Pipeline Automation](../088-asset-pipeline-automation/SKILL.md) will own broad batch import automation when authored.

## Version notes

Last reviewed: 2026-12-26. Roblox Importer, Godot 4.5 import configuration, and current Unreal/Three.js references were checked. Supported formats and import properties vary by engine release. No asset was imported in an engine during authoring.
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