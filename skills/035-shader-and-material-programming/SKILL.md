---
name: 035-shader-and-material-programming
description: >
  Authors and debugs GPU shader programs and material systems for surface appearance,
  deformation, stylized rendering, and custom shading. Use when a material compiles
  incorrectly, renders differently across platforms, or needs a model beyond built-in
  materials. Not for render-pass graph design or scene-lighting planning.
---

# Shader and Material Programming

## Outcome

Deliver a maintainable shader/material implementation with an explicit shading model, coordinate-space contract, parameter schema, render-state policy, platform assumptions, and visual/performance validation. It must behave predictably with the project's renderer and color pipeline.

This skill owns shader logic and material data, not the renderer's pass scheduling.

## When to use

- A surface needs custom vertex deformation, stylized bands, dissolve, distortion, or procedural detail.
- A shader has incorrect normals, UVs, tangents, color, depth, transparency, or platform-specific output.
- A project needs reusable parameters, variants, or shared material conventions.
- Material count, shader compilation, variant explosion, or GPU cost needs analysis.
- An imported asset must be adapted to a documented material model.

### Not for

- Render-pass scheduling and render-target lifetime: use [033 Rendering Architecture](../033-rendering-architecture/SKILL.md).
- Lighting layout and exposure: use [034 Lighting and Exposure](../034-lighting-and-exposure/SKILL.md).
- Water/volumetric rendering systems: use [036 Water Rendering](../036-water-rendering/SKILL.md) or [037 Volumetric Rendering](../037-volumetric-rendering/SKILL.md).
- Particle lifecycle: use [040 Particle and VFX Systems](../040-particle-and-vfx-systems/SKILL.md).

## Required inputs

- Engine/version, renderer, shader language/graph tool, and target GPUs/platforms.
- Material reference, desired appearance, lighting conditions, and transparency requirements.
- Mesh attributes: normals, tangents, UV channels, vertex colors, skinning, and custom data.
- Parameter names, ranges, defaults, animation sources, and material sharing requirements.
- Precision, texture formats, variant constraints, and fallback requirements.
- Reproducible scene, compile error, GPU capture, or shader source.

## Workflow

1. Inspect the active render pipeline, material assets, mesh vertex layout, shader includes, and color-space settings.
2. State the shading goal. Prefer built-in materials or a shader graph before custom code.
3. Define coordinate spaces for positions, normals, tangents, view direction, and custom inputs.
4. Define parameter names, units, ranges, defaults, and ownership.
5. Implement the smallest shader path; keep optional features behind deliberate, bounded variants.
6. Validate opaque, cutout, and blended paths separately. Set depth, culling, and blending intentionally.
7. Compile for every supported graphics API/platform and inspect warnings as well as errors.
8. Compare under neutral, bright, dim, grazing-angle, and moving-camera conditions.
9. Profile GPU instructions, texture fetches, overdraw, precision, and variant count.
10. Package a fallback material and document unsupported platforms/features.

## Technical guidance

### Coordinates and data

- Name coordinate spaces in variables or comments. Never combine world positions with object-space normals without an explicit transform.
- Transform normals with the appropriate normal matrix when non-uniform scaling is possible.
- Define tangent-space handedness and tangent availability before using normal maps.
- Validate UV seams, mirrored UV islands, vertex colors, and mesh import settings.
- Distinguish color textures from data textures. Color textures follow project color-space conversion; normal/roughness/metallic/mask maps are data.
- Normalize vectors only when required and avoid repeated work in inner calculations.

### Material model and render state

- Start with a documented PBR model for realistic response; use custom stylization for a clear visual reason.
- Keep albedo, metalness, roughness, normal strength, emission, and opacity semantics consistent.
- Alpha clipping, blending, and dithering have different sorting, depth, and overdraw costs.
- Define back-face culling and two-sided behavior deliberately; do not disable culling to hide bad mesh normals.
- Check whether the shader receives shadows, fog, GI, and probes from the active pipeline.
- Do not add screen-space refraction/depth sampling without checking scene-color/depth access.

### Performance and reliability

- Avoid unbounded loops and unnecessary expensive operations on mobile/web GPUs.
- Reduce texture samples and screen-space overdraw before micro-optimizing a few arithmetic operations.
- Use instancing/shared material data when it reduces state changes, but do not force unrelated objects into one material.
- Bound keyword/variant combinations. Prefer data-driven parameters when specialization is unnecessary.
- Keep optional texture inputs safe for streaming/hot reload and missing attributes.
- Validate lower precision paths where supported; avoid precision loss in large-world calculations.

### Engine integration

- **Unity:** Shader Graph and HLSL/custom shader paths differ by render pipeline. Check URP/HDRP/Built-in compatibility and package versions.
- **Roblox Studio:** use supported materials, SurfaceAppearance, material variants, and documented properties. Roblox does not expose arbitrary user-authored GLSL/HLSL shaders like a custom engine.
- **Godot:** shader types include spatial, canvas_item, particles, sky, and fog. Select the correct type and consult renderer-specific render modes.
- **Unreal Engine:** Material Editor graphs and custom HLSL nodes run within the material pipeline. Respect material domain, blend mode, shading model, and feature level.
- **Three.js:** ShaderMaterial is a custom GLSL path associated with WebGLRenderer. Keep built-in materials as the default when suitable; verify other renderer compatibility separately.

## Examples

### Parameter contract

~~~text
Material: StylizedStone
BaseColor: sRGB color from texture or tint
Roughness: linear scalar in [0, 1]
NormalScale: bounded non-negative scalar
EdgeTint: linear color, optional feature
WorldScale: documented units per repeat
Fallback: built-in opaque material without edge tint
~~~

This is an example schema, not an engine serialization format.

## Validation

- Shader compiles without errors on every supported target and renderer path.
- Coordinate transforms are validated on rotated, scaled, mirrored, and skinned meshes.
- Parameters remain in documented ranges and have predictable effects.
- Opaque, cutout, and transparent paths are tested separately for sorting and depth behavior.
- Inspect grazing angles, UV seams, normal maps, backfaces, and animated deformation.
- Compare reference screenshots under the same exposure and lighting.
- Record GPU time, texture bandwidth, overdraw, variant count, and build impact.
- Verify missing-texture and lower-feature fallback behavior.

## Gotchas

- **Lighting appears inverted** → normal space or handedness mismatch → inspect tangent basis and transform normals correctly.
- **Material is dark only on scaled objects** → incorrect normal transform → use the renderer's normal-matrix convention.
- **Transparent surface sorts incorrectly** → blend/depth limitations → consider clipping, sorting strategy, or separate passes.
- **Works in editor but not device build** → unsupported feature level or stripped variant → compile target APIs and preserve needed variants.
- **Build time grows rapidly** → excessive keyword combinations → reduce variant dimensions.
- **Roblox arbitrary shader request is unsupported** → platform exposes curated material/effect controls → redesign using supported properties.

## Resources

- [Godot 4.5 introduction to shaders](https://docs.godotengine.org/en/4.5/tutorials/shaders/introduction_to_shaders.html) — shader types, render modes, and stages.
- [Three.js ShaderMaterial](https://threejs.org/docs/pages/ShaderMaterial.html) — custom GLSL materials and renderer constraints.
- [Unity Shader Graph](https://docs.unity3d.com/Packages/com.unity.shadergraph@latest) — node-based shader authoring; verify package compatibility.
- [Unreal Engine materials](https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-engine-materials) — material domains and shading workflows.
- [Roblox SurfaceAppearance](https://create.roblox.com/docs/art/modeling/surface-appearance) — supported PBR surface maps.

## Related skills

- [033 Rendering Architecture](../033-rendering-architecture/SKILL.md) owns pass order and GPU resource scheduling.
- [034 Lighting and Exposure](../034-lighting-and-exposure/SKILL.md) owns illumination and camera exposure.
- [036 Water Rendering](../036-water-rendering/SKILL.md) owns specialized water-surface appearance.
- [042 Post-Processing and Color Pipeline](../042-post-processing-and-color-pipeline/SKILL.md) owns final display transform and screen effects.

## Version notes

Last reviewed: 2026-12-26. Godot 4.5 shader types and Three.js ShaderMaterial references were checked. Shader Graph, Unreal material features, Roblox material capabilities, and renderer compatibility vary by release/platform. No shaders were compiled or benchmarked in an engine.
## GameForge live tools

This is a native specialist Agent Skill for Claude Code and Gemini CLI. Real local operations are provided by the shared GameForge MCP server.

### Available operations
- gameforge_inspect_project
- gameforge_read_project_file
- gameforge_create_new_file
- gameforge_validate_project
- gameforge_run_checks
- gameforge_git_status

### Required workflow
1. Inspect the target with gameforge_inspect_project and confirm the root and engine.
2. Read relevant bounded files with gameforge_read_project_file; do not request credentials or secrets.
3. Apply the specialist workflow after defining state ownership, interface boundaries, acceptance criteria and rollback.
4. Use native editor tools for existing-file edits and inspect the diff. gameforge_create_new_file only creates new files, refuses overwrite and defaults to dry-run.
5. Run gameforge_validate_project and the narrowest relevant gameforge_run_checks profile.
6. Check final branch and changes with gameforge_git_status.

### Proof of completion
Report exact changes, actual tool calls, test output, and untested runtime cases. Static review, unit testing, engine builds, editor launch, and live multiplayer are separate evidence levels. Do not claim a feature works because its file exists.

### Approval boundary
Do not delete, overwrite, publish, deploy, reset data, or rewrite history through the base MCP tools. Ask for approval and preserve a rollback point for destructive work.