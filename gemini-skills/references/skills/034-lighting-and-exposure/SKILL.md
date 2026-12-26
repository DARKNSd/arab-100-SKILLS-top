---
name: 034-lighting-and-exposure
description: >
  Designs scene illumination, light placement, environment contribution, exposure,
  adaptation, and display-referred consistency. Use when scenes look washed out,
  too dark, inconsistent between locations, or unstable as the camera moves between
  bright and dark areas. Not for shadow-map implementation or GI algorithms.
---

# Lighting and Exposure

## Outcome

Deliver a readable, art-directed lighting and exposure setup with predictable results across scenes, camera conditions, and target quality tiers. Distinguish light energy, environment contribution, exposure, and output color transforms.

This skill owns illumination and camera exposure decisions, not shadow algorithms or indirect-light implementation.

## When to use

- A scene is too dark, overexposed, flat, muddy, or visually inconsistent.
- Moving between an interior and exterior causes distracting exposure jumps.
- Materials look different under different lights or color temperatures.
- Day/night transitions need coherent ambient and key-light behavior.
- Mobile and desktop need different lighting budgets without losing visual intent.
- A project needs a calibrated test scene or repeatable lighting reference.

### Not for

- Shadow maps, bias, filtering, or contact-shadow algorithms: use [038 Shadow Systems](../038-shadow-systems/SKILL.md).
- Baked/realtime indirect-light algorithms and probes: use [039 Global Illumination](../039-global-illumination/SKILL.md).
- Volumetric scattering and fog volumes: use [037 Volumetric Rendering](../037-volumetric-rendering/SKILL.md).
- Shader implementation: use [035 Shader and Material Programming](../035-shader-and-material-programming/SKILL.md).

## Required inputs

- Engine/version, renderer, color-space/HDR settings, and target platforms.
- Reference images or intended mood, time of day, and visibility requirements.
- Scene scale, light types/intensities/temperatures, and environment sources.
- Whether illumination is baked, dynamic, mixed, or stylized.
- Camera exposure mode, adaptation speed, compensation, and output transform.
- Target brightness range, display assumptions, and performance limits.

## Workflow

1. Inspect color management, renderer, environment, tone mapping, and active camera exposure controls.
2. Create a neutral calibration scene with reference materials and controlled lighting.
3. Separate key, fill, rim/accent, sky/environment, emissive contribution, and exposure. Change one category at a time.
4. Choose a lighting model appropriate to the art direction: physical units where supported, or documented relative values.
5. Establish baseline exposure that preserves important highlights and readable dark regions.
6. Choose fixed or automatic exposure. Define bounds, metering region, adaptation speed, and overrides.
7. Align lighting transitions with time, weather, indoor/outdoor zones, and gameplay readability.
8. Validate representative materials, characters, UI, emissive objects, and bright/dark transitions.
9. Profile light counts, shadow-casting lights, environment sources, and platform-specific limits.
10. Store tested presets and record the calibration scene, camera, exposure, and renderer.

## Technical guidance

### Lighting structure

- Assign clear roles: key establishes form/direction, fill controls contrast, rim separates silhouettes, environment supplies broad ambient response.
- Use physical units only when the renderer/workflow supports them. Otherwise define a consistent project-relative scale.
- Match color temperature and tint deliberately; avoid independently randomizing each light.
- Separate emissive appearance from actual light contribution. A bright surface does not necessarily illuminate nearby objects.
- Use environment lighting to prevent unreadable shadows, but do not raise ambient until all surfaces look flat.
- Validate light range, attenuation, and scale against scene dimensions.
- Check roughness, metalness, and albedo before compensating for material problems with brighter lights.

### Exposure and adaptation

- Exposure is a camera/display control, not a substitute for correct scene lighting.
- Fixed exposure gives stable authored presentation. Automatic exposure can handle broad brightness changes but may pump or hunt.
- Define minimum, maximum, compensation, metering region, and adaptation time as one policy.
- Use separate gameplay/menu/cinematic policies only when their transitions are designed and tested.
- Avoid allowing one bright particle, emissive sign, or flash to dominate metering unless intended.
- Test cuts and camera teleports; adaptation must not hide critical gameplay information.
- Define whether UI is scene-referred or display-referred.

### Engine integration

- **Unity:** inspect the active pipeline and Volume overrides, including exposure and color adjustments. HDRP and URP feature sets differ.
- **Roblox Studio:** use Lighting and supported post-processing effects with explicit ownership of global versus local changes. Test on representative devices.
- **Godot:** inspect WorldEnvironment/Environment, active renderer, camera, and tonemapping. Availability differs between Forward+, Mobile, and Compatibility.
- **Unreal Engine:** coordinate lights, sky/environment, exposure, and post-process volumes. Check default settings and volume priority/blend behavior.
- **Three.js:** establish color management, tone mapping, output color space, environment maps, and light intensity conventions consistently.

## Examples

### Scene calibration checklist

- Neutral gray material under a known key light.
- White reference object to inspect highlight clipping.
- Dark material with readable surface detail.
- Metallic and rough reference objects.
- Emissive surface to separate visible emission from illumination.
- Interior/exterior transition and slow camera pan.
- UI overlay tested independently from scene exposure.

## Validation

- Reference objects retain intended appearance under the documented baseline.
- Highlights are not unintentionally clipped and dark regions retain required readability.
- Exposure does not oscillate when small bright/dark objects enter the view.
- Indoor/outdoor transitions follow a documented response time.
- Day/night changes remain coherent across key, fill, environment, and exposure.
- Validate HDR and non-HDR output paths where supported.
- Compare low/high quality tiers on target devices and record visible differences and frame time.
- Save screenshots with identical camera, exposure, and output settings for repeatable review.

## Gotchas

- **Everything looks flat** → ambient/fill overwhelms key contrast → reduce fill and inspect material response.
- **Exposure shifts when an emissive object appears** → metering is dominated by a small highlight → bound metering or use fixed exposure.
- **Interior is dark despite bright fixtures** → light range/attenuation or environment is inadequate → inspect illumination and scale before changing exposure.
- **Materials vary across scenes** → inconsistent exposure/environment/color management → centralize a baseline and document overrides.
- **UI becomes unreadable** → UI is affected by scene exposure unexpectedly → define its compositing stage.
- **Mobile frame time rises** → too many dynamic or shadowed lights → reduce count, range, update rate, or tier.

## Resources

- [Godot 4.5 Environment](https://docs.godotengine.org/en/4.5/classes/class_environment.html) — environment, exposure, tonemapping, and fog settings.
- [Godot environment and post-processing](https://docs.godotengine.org/en/4.5/tutorials/3d/environment_and_post_processing.html) — practical environment setup.
- [Unreal Engine lighting](https://dev.epicgames.com/documentation/en-us/unreal-engine/lighting-the-environment-in-unreal-engine) — scene lighting fundamentals.
- [Unity HDRP exposure](https://docs.unity3d.com/Packages/com.unity.render-pipelines.high-definition@latest/manual/Post-Processing-Exposure.html) — exposure controls; confirm HDRP package version.
- [Three.js Color Management](https://threejs.org/manual/#color-management) — color-space and tone-mapping context.

## Related skills

- [037 Volumetric Rendering](../037-volumetric-rendering/SKILL.md) owns fog and participating-media rendering.
- [038 Shadow Systems](../038-shadow-systems/SKILL.md) owns shadow-map quality and filtering.
- [039 Global Illumination](../039-global-illumination/SKILL.md) owns indirect light and probe/lightmap workflows.
- [042 Post-Processing and Color Pipeline](../042-post-processing-and-color-pipeline/SKILL.md) owns the broader output transform.

## Version notes

Last reviewed: 2026-12-26. Godot 4.5 Environment references were checked. Unity HDRP and Unreal controls change by release; inspect installed versions. No scene calibration or device performance test was run.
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