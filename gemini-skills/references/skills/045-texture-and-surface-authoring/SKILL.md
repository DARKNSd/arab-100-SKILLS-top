---
name: 045-texture-and-surface-authoring
description: >
  Creates and validates game-asset surface data: UV layouts, texture sets, PBR maps,
  texel density, baking, channel packing, texture formats, and material assignment
  conventions. Use when surfaces need authored image data or consistent PBR response.
  Not for mesh construction, engine import integration, or custom shader programming.
---

# Texture and Surface Authoring

## Outcome

Deliver a complete, correctly interpreted texture set with documented UV assumptions, texel density, channel packing, color/data formats, bake settings, and material assignment. The surface must read correctly under the target game's lighting and rendering pipeline.

This skill owns surface texture data and UV-to-texture consistency, not mesh topology or renderer shader architecture.

## When to use

- A model needs base color, roughness, metallic, normal, AO, opacity, emission, or stylized texture maps.
- UV seams, stretching, inconsistent texel density, blurry details, or channel interpretation are visible.
- High-to-low detail must be baked into normal/AO/curvature-style maps.
- Texture memory, resolution, mipmaps, compression, or streaming needs planning.
- An asset library needs consistent surface naming and packing conventions.

### Not for

- Mesh shape/topology and geometric LOD: use [044 3D Modeling Pipeline](../044-3d-modeling-pipeline/SKILL.md).
- Engine import settings, asset references, and material-slot assignment: use [043 3D Asset Integration](../043-3d-asset-integration/SKILL.md).
- Custom shader math and material graph logic: use [035 Shader and Material Programming](../035-shader-and-material-programming/SKILL.md).
- Lighting/exposure tuning: use [034 Lighting and Exposure](../034-lighting-and-exposure/SKILL.md).

## Required inputs

- Asset mesh, UV sets, target engine/material model, and texture resolution budget.
- Surface reference, art direction, material family, and expected camera distance.
- Target texel density, object scale, UV tile/UDIM policy, and atlas requirements.
- Required texture channels, bit depth, color-space rules, channel packing, and compression formats.
- High/low mesh pair and bake cage settings when detail baking is needed.
- Target platforms and texture memory/streaming limits.

## Workflow

1. Inspect mesh UVs, material slots, surface references, target engine, and supported texture formats.
2. Define material family and map contract before painting: required maps, channel meanings, color space, bit depth, and naming.
3. Measure texel density and decide between unique UVs, tiling materials, trim sheets, or atlas.
4. Correct UV layout: minimize stretching, manage seams, provide padding, and prevent unintended overlap.
5. Establish bake settings and cage/extrusion distance for high-to-low map baking.
6. Author base color separately from lighting/shadow information unless a stylized baked look is intentional.
7. Author roughness/metalness as linear data; keep values physically plausible or art-directed within a documented range.
8. Bake/paint normal, AO, height, opacity, and emission maps as needed; validate tangent-space convention and channel orientation.
9. Pack channels only after confirming every target engine samples the same channel semantics.
10. Export approved resolutions/bit depths; generate mipmaps and platform compression through the target pipeline.
11. Inspect textures on the asset under neutral and representative game lighting.
12. Document map names, channels, color space, source files, and engine-specific conversion.

## Technical guidance

### UV layout and texel density

- Use UV islands with adequate padding so mipmaps do not bleed neighboring colors.
- Place seams in low-visibility or natural discontinuity regions when practical.
- Avoid extreme texel-density variation on surfaces viewed together.
- Use overlapping/mirrored UVs only when material and bake workflow support them; wear/damage masks may require unique UV space.
- Decide whether a second UV channel is needed for lightmapping; do not assume one UV set serves every bake.
- For tiled materials, document world/object scale and blending behavior to avoid visible scale changes.

### PBR map semantics

- Base color/albedo stores surface reflectance color, not baked highlights or direct-light shading in a standard PBR workflow.
- Roughness controls microsurface spread; metallic describes conductive versus dielectric behavior. Both are linear data.
- Tangent-space normal maps must match the target tangent basis and green-channel convention.
- AO is a local accessibility approximation; it is not a replacement for cast shadows or global illumination.
- Height/displacement, opacity, and emission maps need explicit channel, range, and renderer usage.
- Channel packing saves texture fetches/memory only when import settings preserve linear data and the shader reads intended channels.

### Baking and surface consistency

- Match high/low mesh alignment, smoothing/custom normals, triangulation, and cage direction before baking.
- Diagnose skewed or exploded bake rays before painting over artifacts.
- Keep texture naming stable and encode asset/map/resolution/version when required.
- Test multiple mip levels and compression settings; tiny details may disappear or produce normal-map noise.
- Use trim sheets/atlases for repeated architecture only when texel density and UV layout remain manageable.
- Maintain source textures at sufficient quality for re-export; compressed runtime textures are not master files.

### Engine integration

- **Unity:** set sRGB only for color textures and use linear sampling for data maps. Check texture type, normal-map import, channel packing, mipmaps, and compression.
- **Roblox Studio:** use supported PBR texture workflows and SurfaceAppearance channels. Validate importer requirements, texture limits, and assignment in Studio.
- **Godot:** configure texture import and material slots consistently with the spatial material/shader path. Verify normal-map and roughness/metallic interpretation in the target renderer.
- **Unreal Engine:** use Texture assets and Material inputs with correct sRGB/compression settings. Normal maps and packed masks require appropriate texture settings.
- **Three.js:** set Texture.colorSpace correctly for color maps and keep data maps non-color. Check normal-map conventions, flipY/import behavior, and disposal when replacing textures.

## Examples

### Texture-set specification

~~~text
Asset: SM_WeatheredCopper
UV: unique UV0, consistent texel density, padded islands
BaseColor: 2K sRGB
Normal: 2K tangent-space, target-engine convention
ORM: R=AO, G=Roughness, B=Metallic, linear data
Emission: optional mask, linear
Mips: enabled, inspect distant shimmer
Fallback: lower-resolution set for constrained tier
~~~

The channel packing shown is a project convention, not a universal standard.

## Validation

- UV layout has no unintended overlap, insufficient padding, or severe distortion.
- Texel density is consistent with project policy and asset importance.
- Base color contains no accidental lighting unless deliberately stylized.
- Roughness/metallic maps are linear data with correct channel assignments.
- Normal maps match the target tangent basis and appear correct under moving light.
- Bake artifacts are absent or documented and accepted.
- Mipmaps/compression do not introduce unacceptable bleeding, shimmer, or block artifacts.
- Texture memory/resolution fit target platform budgets.
- Inspect the same asset in a neutral material test scene and representative gameplay environment.

## Gotchas

- **Base color looks too dark** → color/data map color-space settings are wrong → verify sRGB/linear interpretation.
- **Normal-map dents become bumps** → green-channel/tangent convention mismatch → convert to target convention and test under moving light.
- **Seams appear at distance** → UV padding/mip bleed insufficient → increase dilation/padding and inspect mip chain.
- **Metal looks like plastic** → roughness/metalness values or material model are wrong → compare against calibrated references.
- **Bakes show rays or halos** → cage/intersection/smoothing mismatch → validate geometry and bake distances before repainting.
- **Memory spikes** → excessive unique high-resolution maps → use suitable atlases/trim sheets and lower-tier variants.

## Resources

- [Roblox Blender/Maya texture settings](https://create.roblox.com/docs/art/modeling/assign-textures) — supported basic and PBR texture assignment.
- [Blender 5.3 Texture Paint](https://docs.blender.org/manual/en/5.3/sculpt_paint/texture_paint/introduction.html) — UV texture painting workflow.
- [Unity texture import settings](https://docs.unity3d.com/6000.0/Documentation/Manual/class-TextureImporter.html) — texture type, color, mipmap, and compression settings.
- [Godot 4.5 StandardMaterial3D](https://docs.godotengine.org/en/4.5/classes/class_standardmaterial3d.html) — surface map slots and material properties.
- [Unreal Engine textures](https://dev.epicgames.com/documentation/en-us/unreal-engine/textures-in-unreal-engine) — texture import and configuration.
- [Three.js Texture](https://threejs.org/docs/pages/Texture.html) — texture color space, sampling, mapping, and update behavior.

## Related skills

- [044 3D Modeling Pipeline](../044-3d-modeling-pipeline/SKILL.md) owns source mesh and UV geometry revisions.
- [043 3D Asset Integration](../043-3d-asset-integration/SKILL.md) owns engine import and assignment.
- [035 Shader and Material Programming](../035-shader-and-material-programming/SKILL.md) owns shader-side map sampling and material logic.
- [034 Lighting and Exposure](../034-lighting-and-exposure/SKILL.md) owns illumination used to evaluate the surface.

## Version notes

Last reviewed: 2026-12-26. Roblox texture assignment, Blender 5.3 Texture Paint, and Godot 4.5 material references were checked. Compression/import options vary by engine and platform. No texture set was authored or imported during this pass.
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