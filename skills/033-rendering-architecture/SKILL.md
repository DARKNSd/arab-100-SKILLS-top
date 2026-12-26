---
name: 033-rendering-architecture
description: >
  Designs a game's rendering pipeline: frame stages, render-pass dependencies,
  camera composition, render-target ownership, resource lifetimes, synchronization,
  and scalability boundaries. Use when adding features that span passes or diagnosing
  pipeline ordering and resource hazards. Not for individual shaders, lighting art,
  or VFX content.
---

# Rendering Architecture

## Outcome

Deliver a rendering plan or implementation in which frame stages, cameras, render targets, GPU resources, synchronization, and feature ownership are explicit. The pipeline needs understandable dependencies, bounded memory, fallback paths, and measurable validation criteria.

This skill owns how rendering work is scheduled and composed, not the visual math inside a material.

## When to use

- A feature needs depth, normals, motion vectors, scene color, or intermediate render targets.
- Effects must execute in a strict order across opaque, transparent, post-process, UI, and camera stages.
- A target is reused too early, a pass reads unavailable data, or GPU memory rises unexpectedly.
- Multiple cameras, portals, minimaps, or split-screen views need compositing.
- A project needs a rendering backend abstraction, forward/deferred choice, or scalable feature tiers.

### Not for

- Shader code and material behavior: use [035 Shader and Material Programming](../035-shader-and-material-programming/SKILL.md).
- Illumination and exposure: use [034 Lighting and Exposure](../034-lighting-and-exposure/SKILL.md).
- Shadow algorithms: use [038 Shadow Systems](../038-shadow-systems/SKILL.md).
- Particle content and lifecycle: use [040 Particle and VFX Systems](../040-particle-and-vfx-systems/SKILL.md).

## Required inputs

- Engine, renderer/backend, version, target platforms, graphics APIs, and quality tiers.
- Frame target, resolution range, MSAA/HDR requirements, and camera topology.
- Existing stages, custom passes, renderer features, and all consumers of intermediate textures.
- GPU memory budget, format requirements, depth conventions, and async-compute needs.
- Ordering constraints with transparency, shadows, reflections, and post-processing.
- Reproducible capture, frame debugger output, GPU trace, or minimal scene.

## Workflow

1. Inspect the active renderer, pipeline settings, graphics API, frame debugger, and current custom passes.
2. Draw a frame dependency diagram from scene inputs to final presentation; include every resource read/write.
3. Assign an owner and lifetime to each texture, buffer, descriptor, and intermediate resource.
4. Identify resources that can be transient, pooled, aliased, downsampled, or skipped in lower tiers.
5. Specify camera order, viewport size, color/depth formats, sample counts, and resolve points.
6. Select the least invasive supported extension point. Avoid forking the renderer without a real need.
7. Implement one pass at a time with explicit inputs/outputs and clear failure/fallback behavior.
8. Validate resource transitions, resize/recreation, multi-camera execution, and disposal.
9. Compare GPU time and memory against a baseline at representative resolutions and hardware tiers.
10. Document pipeline ownership and update the frame diagram.

## Technical guidance

### Pass graph and data dependencies

- Treat each pass as a unit with declared inputs, outputs, execution conditions, and access type.
- Express dependencies explicitly. Never rely on accidental ordering or a texture left over from a prior frame.
- Separate persistent resources (history buffers/caches) from transient per-frame resources.
- Track dimensions, format, sample count, color space, mip requirements, and read/write access.
- Prevent reads before producers execute and writes before all consumers finish.
- Make resize, device loss, scene reload, and camera destruction release or recreate resources safely.
- Prefer engine-managed render graphs where they provide dependency tracking and lifetime management.

### Frame composition

- Establish where depth is generated and whether consumers need resolved or multisampled depth.
- Define opaque/transparent ordering and whether a pass needs scene color before or after transparency.
- Treat UI and output color conversion as distinct stages; avoid applying display transforms twice.
- For multiple cameras, define depth/color clearing, culling masks, compositing order, and viewport ownership.
- Use reduced resolution for expensive screen-space effects only after testing edge stability and upsampling.

### Performance and portability

- Estimate memory as width × height × bytes-per-pixel × samples × buffers, then include mips/history copies.
- Reduce bandwidth before optimizing tiny shader instructions when a pass is full-screen and texture-heavy.
- Keep optional features switchable by quality tier and graphics capability.
- Never assume a feature in one renderer path exists in every path.
- Use captures to separate CPU submission, GPU execution, synchronization stalls, and presentation waits.

### Engine integration

- **Unity:** prefer supported SRP extension points and the installed URP/HDRP Render Graph workflow where available. Do not mix Built-in pipeline assumptions with SRP code.
- **Roblox Studio:** treat the renderer as managed. Work with supported Lighting, camera, material, post-effect, and content settings; do not promise low-level custom pass access.
- **Godot:** identify Forward+, Mobile, or Compatibility before designing. RenderingDevice is a lower-level abstraction for applicable renderer paths, not a universal assumption.
- **Unreal Engine:** understand Render Dependency Graph conventions before writing engine-level passes. Prefer supported material, post-process, and plugin extension points over engine source modifications.
- **Three.js:** WebGLRenderer owns frame submission. Use render targets and explicit pass orchestration while respecting WebGL capabilities and browser context lifecycle.

## Examples

### Pass contract

~~~text
Pass: SceneDepthPrepass
Reads: mesh transforms and depth state
Writes: depth texture
Lifetime: transient for current camera/frame
Consumers: depth-aware effects and selected post-process passes
Fallback: skip dependent effect when depth is unavailable
~~~

This is a planning format, not an engine API.

## Validation

- Every pass declares reads, writes, dependencies, and execution conditions.
- No pass reads uninitialized, stale, or already-recycled resources.
- Allocation remains stable across repeated scene loads and viewport resizes.
- Validate minimum/maximum resolutions and every supported renderer/quality tier.
- Confirm one-camera and multi-camera behavior, including off-screen views if used.
- Capture frame timings and memory before/after; report CPU and GPU results separately.
- Check transparency, UI, HDR, MSAA resolve, color conversion, and device recreation.
- Distinguish frame-debugger inspection from packaged-build and target-device validation.

## Gotchas

- **Effect is one frame late** → history dependency is implicit → model previous-frame and current-frame resources separately.
- **Pass works in one quality mode** → it relies on a renderer-specific capability → provide a fallback or declare the mode unsupported.
- **GPU memory grows after scene changes** → persistent target is not released → audit ownership and disposal hooks.
- **Transparent objects vanish** → pass samples the wrong scene-color stage → define pre/post-transparency input.
- **Resize stretches output** → cached target dimensions → recreate from current viewport dimensions.
- **GPU time spikes at high resolution** → bandwidth or overdraw dominates → inspect target traffic, downsample, and reduce passes.

## Resources

- [Godot 4.5 internal rendering architecture](https://docs.godotengine.org/en/4.5/engine_details/architecture/internal_rendering_architecture.html) — renderer design and backend boundaries.
- [Godot renderer overview](https://docs.godotengine.org/en/latest/tutorials/rendering/renderers.html) — Forward+, Mobile, Compatibility, and rendering drivers.
- [Unreal Engine Render Dependency Graph](https://dev.epicgames.com/documentation/unreal-engine/render-dependency-graph-in-unreal-engine?lang=en-US) — pass graph, transient resources, barriers, and validation.
- [Three.js WebGLRenderer](https://threejs.org/docs/pages/WebGLRenderer.html) — renderer lifecycle and capabilities.
- [Unity URP Render Graph](https://docs.unity3d.com/6000.0/Documentation/Manual/urp/render-graph.html) — render graph concepts; verify installed Unity release.

## Related skills

- [035 Shader and Material Programming](../035-shader-and-material-programming/SKILL.md) owns shader logic.
- [037 Volumetric Rendering](../037-volumetric-rendering/SKILL.md) owns volume-scattering techniques.
- [042 Post-Processing and Color Pipeline](../042-post-processing-and-color-pipeline/SKILL.md) owns screen presentation and color flow.
- [077 GPU Performance Optimization](../077-gpu-performance-optimization/SKILL.md) owns broader GPU bottleneck analysis.

## Version notes

Last reviewed: 2026-12-26. Godot 4.5, current Unreal RDG, and Three.js renderer references were checked. Unity extension points vary by release. Roblox does not expose a general public low-level render-pass API. No GPU capture or runtime test was available.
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