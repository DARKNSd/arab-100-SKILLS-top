---
name: 077-gpu-performance-optimization
description: >
  Profile and reduce GPU frame cost in rendering, shaders, overdraw, bandwidth, geometry, and synchronization. Not CPU simulation or resource residency.
---

# GPU Performance Optimization
## Outcome
Meet GPU frame-time and visual-quality targets by measuring render workload, identifying bottlenecks, and validating targeted rendering changes.
## When to use
- Diagnose GPU-bound frame rate, shader stalls, overdraw, bandwidth pressure, or render-pass spikes.
- Optimize materials, geometry, shadows, transparency, post effects, and render resolution.
- Create GPU budgets and reproducible graphics stress tests.
### Not for
CPU simulation and script cost belong to 076; memory/resource residency belongs to 078; mobile-wide thermal planning belongs to 079.
## Required inputs
- GPU models, graphics API, engine version, resolution, quality settings, and target frame budget.
- Representative scenes and worst-case camera angles, lighting, effects, and transparency.
- GPU profiler captures, frame debugger output, shader variants, and draw/dispatch counts where available.
- Visual quality constraints and supported hardware feature tiers.
## Workflow
1. Capture GPU timings on target hardware using a repeatable scene and camera path.
2. Determine whether the frame is GPU-bound or waiting on CPU/present/synchronization.
3. Inspect pass timings and isolate geometry, raster, pixel shading, compute, bandwidth, and post-processing costs.
4. Check resolution scaling and dynamic-resolution behavior before changing asset quality.
5. Inspect overdraw and transparent layers; reduce unnecessary full-screen and overlapping effects.
6. Audit shader complexity, divergent branches, texture samples, precision, and variant count.
7. Review draw/dispatch count, batching, instancing, state changes, and material fragmentation.
8. Tune shadow distance, cascade count, map resolution, update frequency, and caster selection.
9. Use LOD, occlusion, culling, impostors, and visibility bounds with correctness checks.
10. Inspect texture formats, mipmaps, compression, and bandwidth; coordinate residency changes with 078.
11. Evaluate post-processing order and resolution; avoid expensive full-resolution effects when lower resolution is acceptable.
12. Change one major cost center at a time and preserve a visual comparison capture.
13. Re-profile the same camera path, device, and settings; record GPU frame-time distribution.
14. Test low/high feature tiers and verify fallbacks on unsupported hardware.
## Technical guidance
- Draw-call count is not a universal proxy for GPU cost; inspect actual GPU timing and workload.
- A lower triangle count may not help if pixel shading or bandwidth dominates.
- Transparency and layered particles can be fill-rate limited even with simple shaders.
- Shader simplification should be checked for visual and temporal artifacts.
- Dynamic resolution changes pixel workload but can affect UI and sharpness; define minimum/maximum and transition policy.
- Avoid synchronous GPU readbacks in hot paths.
- Treat render-thread and GPU timings separately; queued work can obscure the frame where cost originated.
- Unity Frame Debugger/Profiler, Unreal GPU Visualizer/Insights, Godot rendering monitors, Roblox MicroProfiler, and browser GPU tooling vary; confirm target-version support.
## Examples
- A particle-heavy scene is fill-rate bound; reduce overlapping translucent layers and introduce distance LOD.
- Shadow cost is high; update distant shadows less often and reduce unnecessary casters after visual review.
- A shader variant explosion increases build and runtime costs; consolidate features while retaining required material behavior.
## Validation
- GPU-bound target scenes meet frame-time budgets on minimum supported hardware.
- Captures use identical camera, resolution, quality, and device conditions.
- Visual comparison shows no unacceptable popping, shadow loss, aliasing, or material changes.
- Unsupported GPU features use tested fallback paths.
- CPU/GPU synchronization and readbacks are not introducing hidden stalls.
## Gotchas
- Reduce polygons while pixel cost dominates → no meaningful gain → identify bottleneck first.
- Remove shadows globally → visual quality collapses → tune distance, update, and caster budgets.
- Add aggressive culling → objects disappear incorrectly → validate bounds and occlusion edge cases.
- Optimize only at one resolution → misses scaling behavior → test the supported resolution range.
- Trust editor GPU timing → inaccurate device result → capture on target hardware.
## Resources
- Unity GPU profiling: https://docs.unity3d.com/Manual/ProfilerGPU.html
- Unreal GPU profiling: https://dev.epicgames.com/documentation/en-us/unreal-engine/gpu-profiling-in-unreal-engine
- Godot rendering diagnostics: https://docs.godotengine.org/en/stable/tutorials/performance/index.html
- Roblox MicroProfiler: https://create.roblox.com/docs/performance-optimization/microprofiler
## Related skills
- 033 Rendering Architecture — owns render-pass and pipeline design.
- 035 Shader and Material Programming — owns shader implementation.
- 076 CPU Performance Optimization — owns CPU-side frame work.
- 078 Memory and Resource Optimization — owns GPU/CPU resource residency.
## Version notes
Last reviewed: 2026-12-26. GPU counters and render-debug tools depend on graphics API, driver, device, and engine version.
## GameForge live tools

Native Agent Skill discovered by Claude Code and Gemini CLI, backed by the shared local MCP server.

### Available operations
- gameforge_inspect_project
- gameforge_read_project_file
- gameforge_create_new_file
- gameforge_validate_project
- gameforge_run_checks
- gameforge_git_status

### Workflow
1. Inspect the selected project and engine using gameforge_inspect_project.
2. Read only necessary bounded files with gameforge_read_project_file; do not read credentials.
3. Follow this skill's workflow and define ownership, interface, performance budget, validation and rollback.
4. Edit existing files through native editor tools and review the diff. gameforge_create_new_file creates only missing files and refuses overwrite.
5. Run project validation and the narrowest relevant gameforge_run_checks profile.
6. Report repository changes using gameforge_git_status.

### Evidence and limitations
Report exactly what ran and what it showed. Static validation, profiling plans, unit tests, editor builds and device measurements are different. Do not claim frame-rate, memory, battery or loading improvement without a baseline and measurement.

### Approval
No delete/overwrite, arbitrary shell, deployment, publishing, data reset or history rewriting is available through the MCP tools.