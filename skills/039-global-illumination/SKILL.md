---
name: 039-global-illumination
description: >
  Chooses, configures, and validates indirect-lighting workflows: baked lightmaps,
  probes, voxel/signed-distance methods, and real-time radiance approximations.
  Use when bounced light, dynamic/static lighting interaction, or light leaks need
  a dedicated solution. Not for direct-light placement, exposure, or shadow maps.
---

# Global Illumination

## Outcome

Deliver an indirect-lighting strategy that fits the scene's static/dynamic content, world scale, renderer support, bake/runtime budget, and target hardware. Define lighting ownership, update behavior, probe coverage, expected limitations, and validation scenes.

This skill owns indirect light transport and approximation, not direct lighting or camera exposure.

## When to use

- Static interiors need believable bounced light without many dynamic fill lights.
- Dynamic characters need indirect illumination consistent with a baked environment.
- Large or procedural worlds need runtime/realtime indirect lighting.
- Light leaks, blotchy probes, splotchy bakes, or unstable indirect response appear.
- The project must choose between baked lightmaps, probes, voxel GI, SDF/radiance methods, or a hybrid.

### Not for

- Direct light placement and exposure: use [034 Lighting and Exposure](../034-lighting-and-exposure/SKILL.md).
- Shadow-map quality and filtering: use [038 Shadow Systems](../038-shadow-systems/SKILL.md).
- Weather/volumetric scattering: use [037 Volumetric Rendering](../037-volumetric-rendering/SKILL.md).
- General renderer pass ownership: use [033 Rendering Architecture](../033-rendering-architecture/SKILL.md).

## Required inputs

- Engine/version, renderer path, target platforms, scene scale, and memory budget.
- Static, movable, and dynamically generated object categories.
- Lighting change requirements: static, time-of-day, movable lights, destructible geometry, or runtime construction.
- Bake time budget, runtime GPU budget, lightmap UV availability, and probe density needs.
- Required indirect-light quality, reflection expectations, and acceptable update latency.
- Reproducible scene showing the current leak, bake, or dynamic-object mismatch.

## Workflow

1. Classify geometry and lights as static, movable, dynamic, or runtime-generated.
2. Determine whether indirect light must respond at runtime or can be baked.
3. Inventory renderer and platform support for lightmaps, probes, voxel/SDF GI, screen-space GI, or radiance caches.
4. Select a baseline method using scene scale, mobility, quality, memory, and update requirements.
5. Define ownership for baked direct/indirect light, runtime direct lights, probes, reflections, and emissive materials.
6. Prepare geometry, UVs, wall thickness, lightmap resolution, and probe placement according to the selected method.
7. Bake or initialize the solution and inspect coverage, seams, denoising, and light-leak artifacts.
8. Integrate dynamic objects with probes or a supported realtime method and define update cadence.
9. Test lighting changes, moving geometry, occlusion changes, and procedural scene sections.
10. Build a fallback tier for platforms where the selected GI method is unsupported or too expensive.
11. Measure bake duration, runtime GPU time, memory, and content iteration cost.

## Technical guidance

### Method selection

- **Baked lightmaps:** strong runtime efficiency and predictable static results; changes to baked geometry/light usually require rebaking. Dynamic objects need an appropriate probe solution.
- **Light probes:** provide spatially varying indirect samples to moving objects. Sparse or poorly placed probes can create abrupt interpolation or lighting leaks.
- **Voxel GI:** can represent dynamic lighting/occlusion in supported renderers, but voxel resolution and update cost constrain scene scale.
- **SDF/radiance methods:** can suit larger or dynamic worlds, but depend on renderer support, scene representation, and memory/quality settings.
- **Screen-space GI:** sees only available screen data and can miss off-screen contributors or create temporal artifacts. Treat it as an enhancement, not complete world-space transport.
- Hybrid solutions are valid when static and dynamic responsibilities are explicit. Avoid stacking multiple methods without understanding their energy contribution.

### Content preparation

- Ensure lightmap UVs have suitable charts, padding, and no unintended overlap.
- Use sufficient wall thickness and closed geometry where the method relies on surface/voxel representation.
- Set lightmap texel density according to camera distance and surface importance.
- Place probes where dynamic objects move and where lighting changes spatially.
- Keep light units/material response consistent between baked and dynamic paths.
- Check emissive contribution separately; visible emission does not automatically mean it contributes to indirect light.

### Dynamic behavior and energy consistency

- Decide which changes trigger rebakes, probe updates, cache refreshes, or a fallback approximation.
- Avoid applying the same indirect energy twice through both baked lighting and active runtime fill sources.
- Define behavior for day/night transitions: static bake, multiple baked states, dynamic environment, or reduced stylized transition.
- Destructible and procedural geometry need an explicit GI policy; do not imply an immutable bake will update automatically.
- Dynamic characters should sample the environment without receiving unstable jumps at probe boundaries.

### Engine integration

- **Unity:** inspect the active pipeline's baked GI, light probes, and supported realtime GI packages/features. Verify current Unity version and package support rather than assuming feature parity.
- **Roblox Studio:** use engine-managed lighting, supported environment/reflection features, and material controls. Do not promise user-defined realtime GI volumes or lightmap bake controls equivalent to custom engines.
- **Godot:** LightmapGI is a baked workflow; VoxelGI and SDFGI have renderer/platform constraints. Check the installed version and whether the chosen method is available in Forward+, Mobile, or Compatibility.
- **Unreal Engine:** evaluate Lumen and baked/static workflows against project settings, scalability, hardware, and scene requirements. Confirm which geometry/material features are supported by the configured path.
- **Three.js:** core Three.js provides environment lighting and lightmap-capable material workflows, but not a universal built-in realtime GI solution. Use baked data or a project-specific technique and document its limitations.

## Examples

### GI decision record

~~~text
Scene: mostly static interior with moving characters
Chosen method: baked indirect light plus spatial probes
Static ownership: room geometry and fixed lighting
Dynamic ownership: moving character direct light plus probe sampling
Known limits: moved walls require rebake or a temporary approximation
Fallback: ambient/environment lighting on low tier
~~~

This is a decision-record example, not an engine API.

## Validation

- Static surfaces show consistent indirect illumination across UV seams and adjacent objects.
- Probe-lit dynamic objects do not pop or show severe lighting leaks while moving.
- Dynamic and baked direct/indirect energy are not accidentally double-counted.
- Changes to time, lights, and geometry follow the documented update policy.
- Verify renderer/path limitations and unsupported features on every target platform.
- Capture bake time, memory use, runtime GPU cost, and any denoising/quality tradeoff.
- Test both enclosed interiors and outdoor/open scenes if both are supported.
- Confirm low-tier fallback remains readable and visually consistent.

## Gotchas

- **Light leaks through walls** → thin/open geometry, bad UVs, or insufficient voxel/SDF thickness → close geometry and inspect representation.
- **Dynamic character changes brightness abruptly** → sparse probes or poor interpolation → improve probe coverage and transitions.
- **Baked scene ignores a moved light** → expected static bake limitation → rebake or use a supported dynamic method.
- **Scene becomes too bright** → direct and indirect contributions are counted twice → audit energy ownership and bake settings.
- **Realtime GI costs too much** → scene scale/quality exceeds method budget → reduce range/resolution or choose a baked/hybrid tier.
- **Emissive object does not light nearby surfaces** → emission is visual only in that path → use supported GI/emissive contribution or dedicated light.

## Resources

- [Godot 4.5 LightmapGI](https://docs.godotengine.org/en/4.5/classes/class_lightmapgi.html) — baked lighting and probe behavior.
- [Godot 4.5 Environment](https://docs.godotengine.org/en/4.5/classes/class_environment.html) — SDFGI controls and renderer restrictions.
- [Godot GI feature overview](https://docs.godotengine.org/en/4.5/about/list_of_features.html) — LightmapGI, VoxelGI, SDFGI, and screen-space options.
- [Unreal Engine Lumen](https://dev.epicgames.com/documentation/en-us/unreal-engine/lumen-global-illumination-and-reflections-in-unreal-engine) — realtime GI and reflection system.
- [Unity Lighting](https://docs.unity3d.com/6000.0/Documentation/Manual/LightingOverview.html) — lighting workflows and baked data; verify installed release.

## Related skills

- [034 Lighting and Exposure](../034-lighting-and-exposure/SKILL.md) owns direct lighting and camera exposure.
- [038 Shadow Systems](../038-shadow-systems/SKILL.md) owns direct-visibility shadows.
- [033 Rendering Architecture](../033-rendering-architecture/SKILL.md) owns render-pass scheduling.
- [043 3D Asset Integration](../043-3d-asset-integration/SKILL.md) will own asset import preparation when authored.

## Version notes

Last reviewed: 2026-12-26. Godot 4.5 LightmapGI/Environment references were checked. GI support and performance vary sharply by renderer, engine release, and hardware. No GI bake or runtime benchmark was performed.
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