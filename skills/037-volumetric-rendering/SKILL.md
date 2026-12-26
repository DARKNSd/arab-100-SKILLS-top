---
name: 037-volumetric-rendering
description: >
  Designs rendering techniques for fog, clouds, smoke, light shafts, and other
  participating media. Owns volume density, light scattering, ray integration,
  temporal stability, and quality scaling. Not for weather simulation or ordinary
  non-volumetric fog and color grading.
---

# Volumetric Rendering

## Outcome

Deliver a controllable volumetric rendering effect with a clear density representation, lighting model, camera integration, temporal strategy, and performance budget. The result must remain stable during camera movement and degrade predictably across quality tiers.

This skill owns how participating media are rendered, not how weather or smoke behavior is simulated.

## When to use

- Fog volumes need to respond to lights, depth, or local density fields.
- God rays, shafts, smoke volumes, clouds, or mist need depth-aware visual integration.
- A scene needs global/local volume blending or animated density.
- Raymarching shows banding, noise, temporal trails, or excessive GPU cost.
- An effect must scale from desktop quality to mobile or browser constraints.

### Not for

- Weather state, wind, precipitation, and climate logic: use [020 Weather and Climate Systems](../020-weather-and-climate-systems/SKILL.md).
- Non-volumetric depth/height fog or general exposure: use [034 Lighting and Exposure](../034-lighting-and-exposure/SKILL.md).
- Water surface shading: use [036 Water Rendering](../036-water-rendering/SKILL.md).
- Particle emitter lifecycle and event wiring: use [040 Particle and VFX Systems](../040-particle-and-vfx-systems/SKILL.md).

## Required inputs

- Engine/version, active renderer, target hardware, resolution, and frame budget.
- Volume type, shape, spatial bounds, density range, albedo/scattering tint, and animation inputs.
- Light sources that should affect the medium and whether shadows are required.
- Camera near/far range, depth convention, projection type, and temporal AA/upscaling path.
- Existing fog, atmosphere, post-processing, and transparency systems.
- Required quality tiers and acceptable noise/detail level.

## Workflow

1. Identify the renderer path and confirm whether native volumetric support exists for the target tier.
2. Define the medium: global fog, bounded local volume, layered atmosphere, or effect-specific density field.
3. Choose representation: engine volume, froxel grid, 3D texture, raymarched density field, or a cheaper screen-space approximation.
4. Establish the scattering model and density units. Separate extinction, scattering albedo, emission, and phase anisotropy.
5. Define sampling range and step budget based on camera depth and volume scale.
6. Add light contribution deliberately. Decide whether to include shadowing and how it is filtered.
7. Integrate scene depth correctly and handle opaque/transparent composition as a separate design decision.
8. Add temporal filtering only with a defined history validity/rejection policy.
9. Create fallback modes: reduced slices/steps, lower resolution, unlit fog, or non-volumetric approximation.
10. Test camera movement, disocclusion, moving lights, volume boundaries, and rapid density changes.
11. Profile GPU cost at multiple resolutions and document platform-specific limits.

## Technical guidance

### Medium representation

- Model extinction (light removed from a ray), scattering (light redirected), and emission (light added) as distinct terms.
- Define density scale and falloff in world units. Do not tune density without recording the camera range and scene scale.
- Use height fields, 3D textures, procedural noise, or analytic shapes only when they serve a specific volume need.
- Keep density fields band-limited and avoid high-frequency noise that cannot be sampled at the chosen step size.
- Blend local volumes with explicit priorities or additive/subtractive rules. Avoid undefined overlap behavior.

### Ray integration and sampling

- Raymarching cost grows with screen pixels, steps, and participating lights. Bound all three.
- Use adaptive step lengths or depth-aware termination when distant empty space does not need equal detail.
- Choose a stable jitter pattern to reduce structured banding, then filter the noise without blurring silhouettes excessively.
- Integrate transmittance consistently; avoid treating every sample as an independent opacity layer.
- Stop or attenuate integration using opaque scene depth. Validate near-plane intersections and far-depth precision.
- Use lower-resolution buffers only with deliberate upsampling and edge handling.

### Lighting and temporal stability

- Choose isotropic or anisotropic phase behavior based on the desired look. Avoid extreme forward scattering without stable light/view geometry.
- Shadowed volumetrics need a budgeted shadow lookup strategy; do not multiply full-resolution shadow work by every ray step.
- Temporal reprojection requires valid motion/depth history. Reject history at disocclusions, volume boundaries, camera cuts, and changing density.
- A moving camera must not leave ghost trails. Tune history weight alongside jitter and rejection thresholds.
- Keep animated noise time coherent across adjacent frames and clients; avoid discontinuous texture-coordinate resets.

### Engine integration

- **Unity:** native volumetric fog is associated with HDRP workflows; verify the installed HDRP package and camera/volume settings. URP needs a supported custom approach or fallback.
- **Roblox Studio:** Atmosphere provides managed atmospheric effects, while custom local volumetric raymarching is not a general public shader workflow. Use supported atmosphere, lighting, and particles for localized approximations.
- **Godot:** Godot 4.5 volumetric fog and FogVolume support are renderer-dependent; the documented volumetric path is Forward+ only, not Mobile or Compatibility.
- **Unreal Engine:** Exponential Height Fog can enable Volumetric Fog with global and local controls. Test participating-light settings and target scalability.
- **Three.js:** implement custom volumes with a shader and explicit depth inputs/render targets where supported. Budget WebGL sampling carefully and offer a non-volumetric fallback.

## Examples

### Volume profile

~~~text
VolumeProfile
Bounds: world-space region or global
Density: base value and spatial modulation
ScatteringColor: medium tint
Extinction: attenuation coefficient
Anisotropy: bounded phase preference
Lighting: selected lights and shadow policy
Steps: maximum sample count and adaptive rule
Fallback: depth fog or low-resolution unlit volume
~~~

This is a project profile example, not an engine API.

## Validation

- Density and extinction behave monotonically and remain stable across documented camera ranges.
- Opaque geometry correctly occludes volumes; transparent composition follows the selected policy.
- Camera movement and disocclusion do not leave persistent ghost trails.
- Local volume boundaries do not show harsh seams or unexplained density jumps.
- Moving lights/shadows update at the intended cadence.
- Validate near objects, far objects, camera cuts, narrow shafts, and overlapping local volumes.
- Measure GPU time at target resolutions and step counts.
- Confirm fallback mode is visually acceptable on unsupported renderers/devices.

## Gotchas

- **Banding in fog** → too few samples or regular sampling pattern → jitter sampling and filter carefully.
- **Ghost trails behind camera motion** → stale temporal history → reject history on disocclusion/camera cuts.
- **Volumetrics disappear on mobile renderer** → native feature unavailable in that path → use a documented fallback.
- **Scene becomes washed out** → density/scattering/exposure interaction is uncontrolled → calibrate medium separately from camera exposure.
- **Light shafts are too expensive** → too many shadowed light samples → restrict participating lights and lower volume resolution.
- **Volume edge is visible** → discontinuous bounds or density falloff → soften the boundary and test overlap rules.

## Resources

- [Godot 4.5 Environment](https://docs.godotengine.org/en/4.5/classes/class_environment.html) — volumetric fog parameters and renderer limitations.
- [Godot internal rendering architecture](https://docs.godotengine.org/en/4.5/engine_details/architecture/internal_rendering_architecture.html) — froxel-based volumetric fog notes.
- [Unreal Engine Volumetric Fog](https://dev.epicgames.com/documentation/en-us/unreal-engine/volumetric-fog-in-unreal-engine) — Exponential Height Fog integration.
- [Unity HDRP global fog](https://github.com/Unity-Technologies/Graphics/blob/master/Packages/com.unity.render-pipelines.high-definition/Documentation~/create-a-global-fog-effect.md) — HDRP volume-based fog and its volumetric grid.
- [Three.js ShaderMaterial](https://threejs.org/docs/pages/ShaderMaterial.html) — custom shader foundation for project-owned volume effects.

## Related skills

- [020 Weather and Climate Systems](../020-weather-and-climate-systems/SKILL.md) owns weather state and environmental drivers.
- [034 Lighting and Exposure](../034-lighting-and-exposure/SKILL.md) owns scene lighting and exposure.
- [036 Water Rendering](../036-water-rendering/SKILL.md) owns water surface rendering.
- [040 Particle and VFX Systems](../040-particle-and-vfx-systems/SKILL.md) owns emitter and effect lifecycle.

## Version notes

Last reviewed: 2026-12-26. Godot 4.5 and current Unreal volumetric references were checked. The Unity HDRP reference points to the official Graphics documentation; confirm package behavior against the installed HDRP release. Roblox custom local volume rendering is restricted compared with full shader engines. No volume effect was runtime-tested.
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