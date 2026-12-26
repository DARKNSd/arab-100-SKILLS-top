---
name: 036-water-rendering
description: >
  Designs the visual rendering of water surfaces, including waves, normals,
  reflection, refraction, depth coloration, shoreline foam, and underwater
  transitions. Use when water must look and respond visually like a coherent
  surface. Not for simulating fluid volumes, buoyancy, or fluid dynamics.
---

# Water Rendering

## Outcome

Deliver a performant, visually coherent water-surface system with documented wave representation, shading inputs, reflection/refraction strategy, depth behavior, shoreline treatment, and quality tiers. The visual surface must match the game's water interaction and scene scale.

This skill owns surface appearance and rendering, not the simulation of fluid forces or liquid volumes.

## When to use

- Oceans, lakes, rivers, pools, magical liquid, or stylized water surfaces need a consistent visual model.
- Water needs animated waves, surface normals, reflections, refraction, depth coloration, or foam.
- The shoreline shows hard intersections, objects appear cut off, or water transparency behaves incorrectly.
- A water surface must transition to underwater rendering without a visible discontinuity.
- Reflection cost or transparent overdraw is too high for target devices.

### Not for

- Liquid flow, buoyancy, currents, and fluid-state simulation: use [009 Fluid Simulation](../009-fluid-simulation/SKILL.md).
- Weather fronts, rain, and climate states: use [020 Weather and Climate Systems](../020-weather-and-climate-systems/SKILL.md).
- General custom shader authoring: use [035 Shader and Material Programming](../035-shader-and-material-programming/SKILL.md).
- Volumetric fog or underwater participating media: use [037 Volumetric Rendering](../037-volumetric-rendering/SKILL.md).

## Required inputs

- Engine/version, renderer, target platforms, water body type, and camera range.
- Surface dimensions, depth profile, shoreline shape, scene scale, and wave scale.
- Desired art style and references for wave height, frequency, color, roughness, and transparency.
- Available reflection/depth/scene-color inputs and renderer extension points.
- Expected number of water bodies, moving objects, and underwater camera cases.
- Gameplay interaction contract: which objects affect waves/foam and which system owns physical response.

## Workflow

1. Inspect the active renderer, transparency pipeline, available depth/scene-color inputs, and existing water assets.
2. Define surface representation: plane, tiled mesh, terrain-following mesh, spline strip, or patch-based surface.
3. Choose wave representation appropriate to scale and budget: layered analytic waves, vertex displacement, normal animation, or a hybrid.
4. Define coordinate spaces, tiling scale, time source, wave amplitude/frequency ranges, and seam behavior.
5. Select reflection strategy per tier: environment probe/cubemap, planar reflection, screen-space reflection, or authored fallback.
6. Decide whether refraction is real scene-color sampling, distortion-only, or a stylized approximation.
7. Implement depth color and shoreline intersection using available scene depth or authored masks.
8. Add foam from a bounded combination of wave crest, shore depth, object interaction, or authored masks.
9. Define underwater camera transition, color/fog policy, and surface-crossing behavior.
10. Test multiple bodies, overlapping water surfaces, transparent objects, moving platforms, and camera angles.
11. Profile reflection updates, overdraw, shader cost, and mesh resolution; define mobile/desktop tiers.

## Technical guidance

### Surface and wave model

- Separate geometric displacement from shading normals. Small ripples usually need not increase mesh vertex density.
- Use a small number of controlled wave components with distinct directions/scales rather than unbounded layers.
- For large bodies, use continuous world-space or camera-relative coordinates to avoid visible tiling and phase resets.
- Define a world-space scale contract so amplitude and wavelength remain meaningful at every body size.
- Prevent cracks at tile boundaries. Neighboring patches must agree on shared edge positions and displacement.
- Avoid excessive vertex displacement near the camera when collision/gameplay uses a different water surface; document the visual/physical separation.
- Add a stable low-frequency base wave before high-frequency ripple detail.

### Reflection, refraction, and depth

- Reflection quality is a choice between coverage, update cost, and accuracy. Planar reflections are view-dependent and expensive; screen-space methods cannot show off-screen content.
- Probe/cubemap reflections are inexpensive but may not represent current moving objects.
- Refraction requires scene-color access and may be unavailable or restricted in some renderer paths. Use distortion or authored coloration as a fallback.
- Depth coloration should be driven by a meaningful thickness/depth estimate, not by arbitrary screen distance alone.
- Transparency interacts with sorting, depth writes, particles, and multiple water layers. Define render order and avoid relying on accidental sorting.
- Use roughness to soften reflections and avoid a mirror-like surface except where the art direction requires it.

### Shoreline, foam, and underwater

- Derive shoreline foam from a water/scene intersection, depth gradient, or authored shore mask.
- Fade foam using distance, slope, and wave phase so it does not become a uniform white border.
- Avoid sampling scene depth at unstable silhouettes without filtering; temporal flicker is especially visible at thin geometry.
- Define how camera crossing the surface changes fog, color, distortion, and post-processing.
- Underwater rendering must not rely solely on a screen tint if the scene needs depth-dependent visibility.

### Engine integration

- **Unity:** implement through the project's active render pipeline and supported shader/renderer extension points. Water assets from one pipeline may not be portable to another.
- **Roblox Studio:** use supported Terrain water, meshes, materials, and documented visual properties. Do not assume arbitrary scene-color/depth sampling or custom shader access.
- **Godot:** use a spatial shader and mesh/geometry suited to the project. Check depth texture availability and render-mode constraints for the selected renderer.
- **Unreal Engine:** evaluate the Water system/plugin and material workflow in the installed version. Confirm plugin availability, scalability, and interaction with translucent materials.
- **Three.js:** combine mesh geometry, material/shader inputs, render targets, and a reflection approach appropriate to WebGL limits. Explicitly manage render-target size and update cadence.

## Examples

### Water material contract

~~~text
WaterBody
SurfaceScale: world units per repeat
WaveSet: bounded amplitudes, directions, and frequencies
DepthTint: shallow/deep colors and thickness range
ReflectionMode: probe | planar | screen-space | fallback
FoamSources: shore mask, crest mask, optional interaction mask
UnderwaterPolicy: camera crossing threshold and fog profile
QualityTier: mesh detail and reflection update frequency
~~~

This describes project data, not a built-in engine resource.

## Validation

- Adjacent mesh patches meet without cracks or phase discontinuities.
- Wave amplitude and wavelength remain consistent with scene scale.
- Reflections behave predictably when reflected objects leave the screen or move.
- Depth tint and shoreline foam remain stable on thin geometry and shallow slopes.
- Transparent objects, particles, and multiple water bodies render in the documented order.
- Camera crossing the surface does not cause a one-frame flash or abrupt color discontinuity.
- Compare reflection cost, overdraw, vertex count, and shader cost at target resolutions.
- Validate low-end fallback behavior on actual target hardware where available.

## Gotchas

- **Water tiles show seams** → local wave phase or edge displacement differs → use shared world coordinates and matching edge evaluation.
- **Reflection disappears off-screen** → screen-space method limitation → blend with probes or an authored fallback.
- **Foam forms a solid outline** → depth threshold is too broad or lacks wave modulation → narrow the intersection band and vary opacity.
- **Water looks opaque at every depth** → thickness/depth input is wrong or unavailable → validate scene depth and use an explicit fallback.
- **Objects seem to float or sink visually** → rendered waves differ from gameplay water height → align shared parameters or document the visual offset.
- **Frame time rises sharply** → planar reflection or transparent overdraw is too expensive → reduce resolution/update rate and simplify layers.

## Resources

- [Unreal Engine Water system](https://dev.epicgames.com/documentation/en-us/unreal-engine/water-system-in-unreal-engine) — water bodies and system integration; verify plugin/version requirements.
- [Godot 4.5 shader introduction](https://docs.godotengine.org/en/4.5/tutorials/shaders/introduction_to_shaders.html) — spatial shader foundation.
- [Three.js WebGLRenderTarget](https://threejs.org/docs/pages/WebGLRenderTarget.html) — off-screen render-target configuration.
- [Unity Shader Graph](https://docs.unity3d.com/Packages/com.unity.shadergraph@latest) — material graph authoring; water-specific examples may depend on packages.
- [Roblox Terrain](https://create.roblox.com/docs/parts/terrain) — supported terrain and water authoring.

## Related skills

- [009 Fluid Simulation](../009-fluid-simulation/SKILL.md) owns liquid behavior and fluid interaction.
- [035 Shader and Material Programming](../035-shader-and-material-programming/SKILL.md) owns reusable shader logic.
- [037 Volumetric Rendering](../037-volumetric-rendering/SKILL.md) owns volumetric fog and participating media.
- [034 Lighting and Exposure](../034-lighting-and-exposure/SKILL.md) owns scene illumination and exposure.

## Version notes

Last reviewed: 2026-12-26. Engine-specific water features are highly version- and pipeline-dependent. Confirm plugin/package status and depth/reflection support in the installed release. No water scene was executed or benchmarked during authoring.
## GameForge live tools

This specialist is discovered natively by Claude Code and Gemini CLI. Its local executable operations use the shared GameForge MCP server.

### Available operations
- gameforge_inspect_project
- gameforge_read_project_file
- gameforge_create_new_file
- gameforge_validate_project
- gameforge_run_checks
- gameforge_git_status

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