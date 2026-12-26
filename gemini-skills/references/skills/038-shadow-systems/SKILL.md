---
name: 038-shadow-systems
description: >
  Designs and tunes shadow rendering: shadow-map coverage, cascades, bias,
  filtering, caching, contact shadows, and per-light budgets. Use when shadows
  are blocky, acne-prone, detached, unstable, too expensive, or inconsistent
  across distance. Not for general lighting art direction or indirect illumination.
---

# Shadow Systems

## Outcome

Deliver a stable shadow configuration with intentional quality/performance tradeoffs for each light class and platform. The solution must define map coverage, resolution, filtering, bias, update policy, and fallback behavior.

This skill owns shadow visibility and shadow-map quality, not the lighting design or indirect-light transport.

## When to use

- Directional shadows lose detail with distance or show visible cascade boundaries.
- Surfaces display shadow acne, peter-panning, detached contact, or shimmering.
- Point/spot lights need shadow budgeting or selective shadow updates.
- Moving objects need stable dynamic shadows alongside baked static lighting.
- Shadow cost causes GPU spikes or exceeds mobile quality budgets.

### Not for

- Scene light placement and exposure: use [034 Lighting and Exposure](../034-lighting-and-exposure/SKILL.md).
- Indirect bounce, probes, or lightmaps: use [039 Global Illumination](../039-global-illumination/SKILL.md).
- Render-pass graph or render-target ownership: use [033 Rendering Architecture](../033-rendering-architecture/SKILL.md).

## Required inputs

- Engine/version, renderer, graphics API, camera projection, and target platforms.
- Light types, count, range, shadow-casting status, and update frequency.
- Camera near/far range, scene scale, object bounds, and expected viewing distances.
- Shadow map sizes, cascade count/splits, filter mode, bias, normal bias, and contact-shadow settings.
- Static/dynamic object categories and any baked shadow/lightmap masks.
- GPU capture, frame debugger, or reproducible scene showing the artifact.

## Workflow

1. Inspect which lights cast shadows, the active renderer path, quality tier, map resolution, and filter settings.
2. Capture the issue from a fixed camera and identify whether it is coverage, precision, bias, filtering, or update cost.
3. Separate directional, spot, and point-light shadow requirements; do not apply one global solution to every light.
4. Fit directional shadow coverage to useful camera range and world bounds.
5. Choose cascade count/splits or equivalent coverage partitioning based on scene depth and target.
6. Tune constant and normal bias with grazing-angle and thin-geometry test cases.
7. Select filtering appropriate to map format, softness, and cost; validate variance/bleeding artifacts.
8. Set per-light shadow budgets, distance fades, update cadence, and cache invalidation rules.
9. Add baked/static fallback or disable shadows for low-priority lights on constrained tiers.
10. Validate camera motion, moving casters, large objects crossing cascade boundaries, and dynamic scene changes.
11. Profile shadow render passes separately from main scene rendering.

## Technical guidance

### Coverage and cascades

- Shadow resolution is useful only when it covers the relevant world region. Oversized frusta waste texels.
- Fit directional maps to camera frusta or stable bounds; avoid per-frame bounds that cause visible shimmering.
- Balance cascade splits for near detail versus distant coverage. More cascades add draw work and management cost.
- Stabilize map projections to texel increments where supported.
- Avoid giant caster bounds that force unnecessarily broad directional coverage.
- Set maximum shadow distance according to gameplay visibility, not merely the camera far plane.

### Bias and filtering

- Constant/depth bias moves depth comparison thresholds; too much produces peter-panning, too little produces acne.
- Normal bias can reduce self-shadow artifacts but may detach shadows on thin geometry.
- Tune bias against surface angle, scale, and light direction using the same assets that ship.
- PCF-style filtering compares multiple depth samples. Larger kernels soften edges but increase sample cost.
- Variance-based approaches can blur efficiently but may introduce light bleeding; clamp/warp strategy depends on implementation.
- Contact shadows can restore local grounding but should supplement, not replace, a well-configured shadow map.

### Dynamic and cached shadows

- Decide whether each light needs per-frame, periodic, on-movement, or static shadow updates.
- Cache only when the caster/light/camera conditions make reuse valid.
- Invalidate cached maps when relevant transforms, geometry, lighting, or visibility bounds change.
- Reduce shadow casters using layers/masks and distance rules.
- Use baked shadows/lightmaps for static geometry where the engine workflow supports them.

### Engine integration

- **Unity:** inspect active pipeline shadow settings and per-light controls. URP/HDRP/Built-in have different features and quality controls; confirm the installed package.
- **Roblox Studio:** use supported light shadow settings and engine-managed quality behavior. Focus on limiting shadow-casting lights and validating real device output.
- **Godot:** inspect DirectionalLight3D, OmniLight3D, SpotLight3D, renderer mode, and documented bias/filter controls. PSSM and filtering choices vary by renderer.
- **Unreal Engine:** distinguish shadow-map, virtual shadow map, and project-specific shadow paths before tuning. Use supported scalability and light settings rather than assuming one universal shadow method.
- **Three.js:** shadow maps require renderer shadow support and explicit light/object cast/receive configuration. The scene may be redrawn from each shadow-casting light, so budget lights carefully.

## Examples

### Shadow-light budget

~~~text
Sun: directional shadow, stable cascades, longest useful distance
Gameplay spotlight: shadow only while relevant and within range
Decorative point lights: no shadow or very limited update budget
Static environment: baked lighting/shadows where supported
Low tier: fewer shadow lights, lower map size, shorter distance
~~~

This is a budget example, not an engine configuration.

## Validation

- Shadow acne and peter-panning are controlled on grazing and thin surfaces.
- Cascade transitions are not distracting during slow and fast camera movement.
- Small objects retain sufficient near-camera detail without wasting distant resolution.
- Moving casters update at the documented cadence and invalidate caches correctly.
- Shadow filtering does not create unacceptable bleeding or softness.
- Low-tier shadow behavior remains readable and consistent.
- Capture GPU time and draw work for each shadow-casting light separately.
- Validate representative indoor, outdoor, foliage, and large-scale scenes.

## Gotchas

- **Shadows detach from feet** → excessive bias or normal offset → reduce bias and inspect thin contact geometry.
- **Acne persists on sloped surfaces** → depth precision or bias mismatch → inspect light projection and tune against surface normals.
- **Cascade seams shimmer** → unstable projection/splits → stabilize coverage and test camera movement.
- **Distant shadow becomes blocky** → map covers too much distance → shorten useful range or improve cascade distribution.
- **One light causes a large GPU spike** → shadow map resolution/update/caster count too high → narrow its range and caster set.
- **Cached shadow is stale** → invalidation misses a moved caster/light → enumerate cache dependencies and test changes.

## Resources

- [Godot 4.5 lights and shadows](https://docs.godotengine.org/en/4.5/tutorials/3d/lights_and_shadows.html) — light types, PSSM, and shadow mapping.
- [Godot 4.5 feature list](https://docs.godotengine.org/en/4.5/about/list_of_features.html) — renderer shadow techniques and limits.
- [Three.js shadows manual](https://threejs.org/manual/pages/shadows.html) — shadow-map setup and redraw cost.
- [Unity URP shadows](https://docs.unity3d.com/Packages/com.unity.render-pipelines.universal@latest/manual/shadows-in-universalrp.html) — URP shadow settings; verify installed package.
- [Unreal Engine shadow overview](https://dev.epicgames.com/documentation/en-us/unreal-engine/shadows-in-unreal-engine) — supported shadow approaches and configuration.

## Related skills

- [034 Lighting and Exposure](../034-lighting-and-exposure/SKILL.md) owns light placement and exposure.
- [039 Global Illumination](../039-global-illumination/SKILL.md) owns indirect lighting.
- [033 Rendering Architecture](../033-rendering-architecture/SKILL.md) owns render scheduling and resource lifetime.
- [077 GPU Performance Optimization](../077-gpu-performance-optimization/SKILL.md) owns broad GPU profiling.

## Version notes

Last reviewed: 2026-12-26. Godot 4.5 and Three.js shadow references were checked. Unity and Unreal shadow implementations/settings vary by renderer and release. No shadow benchmark or engine scene test was run.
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