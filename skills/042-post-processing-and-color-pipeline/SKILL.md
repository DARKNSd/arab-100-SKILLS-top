---
name: 042-post-processing-and-color-pipeline
description: >
  Designs the post-render image pipeline: tone/display transforms, color grading,
  bloom, depth of field, motion blur, vignette, distortion, and effect ordering.
  Use when the final image looks inconsistent, clipped, washed out, or effects
  conflict. Not for direct lighting/exposure ownership or render-pass architecture.
---

# Post-Processing and Color Pipeline

## Outcome

Deliver a predictable post-render image pipeline with documented color-space assumptions, effect order, camera/volume scope, quality tiers, and output transform. The final image must preserve readability, avoid double transforms, and remain consistent across supported displays and renderer paths.

This skill owns screen-space image treatment and output color flow. Scene illumination and exposure policy remain with the lighting owner.

## When to use

- Bloom, depth of field, motion blur, vignette, lens distortion, or color grading need tuning.
- Colors differ between editor/game view, platforms, cameras, or render pipelines.
- Multiple effects conflict, are applied twice, or change UI colors unexpectedly.
- HDR output, tone mapping, LUTs, screenshots, or platform display transforms need validation.
- Post-processing cost needs quality tiers or effect culling.

### Not for

- Direct lighting, environment illumination, and exposure policy: use [034 Lighting and Exposure](../034-lighting-and-exposure/SKILL.md).
- Render-pass dependency/resource scheduling: use [033 Rendering Architecture](../033-rendering-architecture/SKILL.md).
- Individual material shader implementation: use [035 Shader and Material Programming](../035-shader-and-material-programming/SKILL.md).
- Camera movement and composition: use [041 Cinematic Camera Systems](../041-cinematic-camera-systems/SKILL.md).

## Required inputs

- Engine/version, renderer/pipeline, graphics API, HDR/LDR output modes, and target displays.
- Existing post-process volumes, camera effects, custom passes, LUTs, and project color-space settings.
- UI composition stage and whether UI should be affected by scene post-processing.
- Desired art reference, effect priority, intensity ranges, and visual readability requirements.
- Frame-time budget, resolution range, and supported quality tiers.
- Screenshots or captures showing differences between expected and actual output.

## Workflow

1. Inspect project color management, output color space, tone mapping, camera settings, and every active post-process stack.
2. Draw the image path: scene-linear render, exposure owner, post effects, display transform, UI composition, and output.
3. Identify which effects need HDR values and which should operate after tone mapping.
4. Choose one authoritative owner for each effect; avoid duplicate global, camera, and local volume overrides.
5. Define effect order and scope: global, area/volume, camera, cutscene, or menu.
6. Calibrate with neutral color patches, grayscale ramps, saturated colors, highlights, characters, and UI swatches.
7. Add effects one at a time and compare against baseline using matching camera/exposure references.
8. Ensure temporal effects invalidate history on camera cuts, resolution changes, and scene transitions.
9. Add low-quality fallbacks and disable nonessential effects on constrained devices.
10. Validate screenshots, HDR output, UI composition, and packaged builds on target displays.
11. Record per-effect GPU time, memory, resolution scale, and interaction with dynamic resolution.

## Technical guidance

### Color pipeline and transform ownership

- Distinguish input texture color spaces, scene-linear lighting values, tone mapping, display-referred color, and UI colors.
- Apply sRGB/linear conversions exactly once at intended boundaries. Never compensate for a wrong input space with arbitrary grading.
- Choose a tone/display transform deliberately and keep its owner centralized.
- Do not duplicate exposure controls here; consume the exposure result defined by the lighting/camera policy.
- LUTs must declare input/output domain, size, interpolation assumptions, and scene/display-referred intent.
- Preserve a neutral bypass path so artifacts can be diagnosed one effect at a time.

### Effect ordering and scope

- Bloom generally needs HDR highlights before the final display transform; confirm the engine pipeline order.
- Depth of field and motion blur depend on correct depth/motion data and can be unreliable around transparency or particles.
- Vignette, grain, chromatic aberration, and distortion should be subtle and controllable; do not hide readability issues with them.
- Decide whether effects apply before or after UI. Critical text and interaction indicators must not become blurred or color-shifted accidentally.
- Use local volumes with explicit priority/blend behavior; avoid overlapping volumes that continuously fight.
- Camera cuts and teleports should reset temporal history to prevent trails or ghosting.

### Performance and accessibility

- Full-screen effects scale with render resolution and samples; downsample only after checking edge quality.
- Limit multiple blur passes and repeated screen-color reads.
- Profile effects individually; a visually subtle effect may still execute an expensive pass.
- Provide toggles or reduced intensity for motion blur, flashes, chromatic distortion, and other comfort-sensitive effects.
- Effects must not remove contrast needed for objectives, text, or interaction feedback.

### Engine integration

- **Unity:** post-processing is pipeline-specific. URP uses Volume/profile workflows for supported effects; HDRP has a different and broader set. Verify package compatibility and overrides.
- **Roblox Studio:** use supported effects such as ColorCorrectionEffect, BloomEffect, and DepthOfFieldEffect in their documented scopes. Do not assume arbitrary custom full-screen shader injection.
- **Godot:** Environment and CameraAttributes expose supported effects; custom post-processing can use screen-reading shaders/CanvasLayer techniques. Check renderer and screen-texture restrictions.
- **Unreal Engine:** use Post Process Volumes and camera/component overrides with documented priority and blend weights. Keep project defaults and local overrides understandable.
- **Three.js:** use EffectComposer and explicit pass ordering. Ensure resize updates render targets and distinguish linear intermediate buffers from display output.

## Examples

### Post-process stack contract

~~~text
Scene render: linear/HDR
Exposure: supplied by lighting/camera policy
Bloom: enabled before display transform, bounded threshold/intensity
Color grade: named LUT and documented domain
Depth of field: camera-scoped, gameplay-safe limits
UI: composited at documented stage
Output: one display transform, one target color space
Fallback: tone transform + restrained grade, no expensive blur
~~~

This is a planning contract, not an engine API.

## Validation

- Neutral colors and grayscale ramps remain neutral through the documented output path.
- No effect or display transform is unintentionally applied twice.
- UI readability and intended color are preserved in gameplay, menus, and cutscenes.
- Camera cuts, teleports, resolution changes, and scene transitions do not leave temporal ghosts.
- Bloom does not wash out highlights or merge adjacent silhouettes.
- Blur/distortion effects remain within readability and accessibility limits.
- Test supported HDR/LDR paths and multiple aspect ratios.
- Measure GPU cost at target resolutions and confirm lower-tier fallbacks.

## Gotchas

- **Image looks washed out** → double tone transform or mismatched color-space conversion → inspect each boundary and bypass stages one by one.
- **UI becomes blurry** → UI is composed before a blur pass → move UI to intended composition stage or mask it.
- **Ghost trails after teleport** → temporal history persists → reset/reject history on camera discontinuity.
- **Bloom erases detail** → threshold/intensity or prefilter is too broad → constrain bright contribution and validate highlight range.
- **Effects differ across renderer paths** → effect order/features differ → document renderer-specific pipeline and fallback.
- **Frame time rises at high resolution** → full-screen bandwidth dominates → reduce resolution/sample count and remove redundant passes.

## Resources

- [Godot 4.5 custom post-processing](https://docs.godotengine.org/en/4.5/tutorials/shaders/custom_postprocessing.html) — screen-reading shaders and full-screen effect setup.
- [Godot 4.5 environment and post-processing](https://docs.godotengine.org/en/4.5/tutorials/3d/environment_and_post_processing.html) — built-in environment effects.
- [Unity URP post-processing integration](https://docs.unity3d.com/6000.0/Documentation/Manual/urp/integration-with-post-processing.html) — URP post-process integration; confirm package release.
- [Unreal Engine post-process effects](https://dev.epicgames.com/documentation/en-us/unreal-engine/post-process-effects-in-unreal-engine) — volume/camera post-process behavior.
- [Three.js EffectComposer](https://threejs.org/docs/pages/EffectComposer.html) — ordered post-processing passes.

## Related skills

- [034 Lighting and Exposure](../034-lighting-and-exposure/SKILL.md) owns light energy and camera exposure.
- [033 Rendering Architecture](../033-rendering-architecture/SKILL.md) owns pass graph and resource lifetimes.
- [035 Shader and Material Programming](../035-shader-and-material-programming/SKILL.md) owns material shader logic.
- [041 Cinematic Camera Systems](../041-cinematic-camera-systems/SKILL.md) owns shot composition and lens behavior.

## Version notes

Last reviewed: 2026-12-26. Godot 4.5 custom post-processing and Unreal 5.9 post-process references were checked. Unity URP/HDRP support depends on installed package; Roblox offers managed effects rather than arbitrary custom passes. No image pipeline was runtime-tested.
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