---
name: 073-audio-performance-optimization
description: >
  Measure and reduce runtime audio CPU, voice, decode, streaming, memory, and latency costs under representative load. Not general audio architecture or soundscape authoring.
---

# Audio Performance Optimization
## Outcome
Keep audio responsive and stable within measured CPU, memory, voice, streaming, and latency budgets across target devices.
## When to use
- Diagnose audio dropouts, delayed starts, excessive voice counts, decode spikes, or memory growth.
- Set concurrency, virtualization, streaming, compression, and DSP budgets.
- Profile audio under crowded gameplay and low-end device conditions.
### Not for
System-wide routing and lifecycle architecture belong to 067; environmental composition belongs to 072; whole-device optimization belongs to 079.
## Required inputs
- Target platforms/devices, engine version, audio middleware/version, and frame/audio update model.
- Asset inventory with duration, channels, sample rate, codec, import settings, and load mode.
- Expected peak simultaneous voices, streaming sources, DSP effects, and latency requirements.
- Profiling captures from representative gameplay, including worst-case scenes.
## Workflow
1. Capture a baseline in a repeatable scene and record CPU, memory, voice count, decode load, underruns, and start latency.
2. Reproduce the symptom with a controlled workload; avoid optimizing from intuition alone.
3. Attribute cost to source count, decode, resampling, effects, spatialization, mixing, streaming I/O, or script scheduling.
4. Build per-platform budgets for active voices, real voices, virtual voices, streaming channels, effects, and resident audio memory.
5. Classify assets by use: short transient, frequent loop, long dialogue, music, ambience, or rare event.
6. Choose compressed-in-memory, decompressed, or streamed loading based on measured access patterns and platform support.
7. Audit sample rates, channel counts, bit depth, codec, and compression quality against actual audible needs.
8. Set priority and concurrency groups so critical dialogue/gameplay sounds displace low-value ambience predictably.
9. Use distance/importance virtualization where supported; verify that virtualized sources resume without timing or phase surprises.
10. Reduce expensive DSP and spatial processing only after listening tests confirm acceptable quality.
11. Pool or reuse playback objects only if profiling shows creation/destruction overhead and lifecycle remains safe.
12. Batch asset conversion with recorded settings and preserve source masters for rollback.
13. Test cold start, warm start, scene transition, rapid emitter churn, and memory-pressure behavior.
14. Compare captures against baseline and report both improvements and quality regressions.
15. Add a repeatable stress scene and automated checks for voice-budget violations where engine tooling permits.
## Technical guidance
- Separate decoded sample memory from compressed file size; a small file may expand substantially when decoded.
- Streaming reduces resident sample memory but can add I/O, buffering, and startup constraints.
- Voice count alone is not a complete cost metric; include real/virtual status, channel count, effects, and spatial processing.
- Avoid changing global sample-rate settings without measuring resampling and quality implications.
- Define voice stealing by category, priority, age, and audibility; do not rely on unspecified engine ordering.
- Treat audio-thread safety as a hard boundary; do not perform blocking file I/O or unsafe object mutation from callbacks.
- Record profiler version, device, scene, duration, and workload with every comparison.
- Unity, Unreal, Godot, Roblox, and web runtimes expose different audio profiling and import controls; use official target-version documentation.
## Examples
- A crowd scene exceeds its voice budget; low-priority distant loops are virtualized while dialogue and critical cues retain priority.
- Long music tracks move to streaming after cold-start and transition tests confirm acceptable latency.
- A repeated short UI sound uses a resident asset after profiling shows streaming overhead is unnecessary.
## Validation
- Peak and sustained workloads remain inside documented platform budgets.
- No audible underruns, missing critical cues, or unacceptable start delays occur in stress tests.
- Memory reaches a stable plateau after repeated scene load/unload cycles.
- Voice stealing and virtualization follow documented priority rules.
- Before/after profiler captures use the same scene, device, duration, and workload.
- Listening QA confirms compression and DSP changes remain acceptable.
## Gotchas
- Optimize file size only → decoded memory remains high → measure resident and decoded footprint.
- Stream every sound → short cues start late → classify by access pattern.
- Lower voice cap blindly → important cues disappear → define category priority and test.
- Disable effects globally → mix quality regresses → profile per effect and platform.
- Compare different workloads → false gains → preserve a reproducible benchmark scene.
## Resources
- Unity Audio Profiler: https://docs.unity3d.com/Manual/ProfilerAudio.html
- Unreal audio profiling: https://dev.epicgames.com/documentation/en-us/unreal-engine/audio-insights-in-unreal-engine
- Godot audio optimization: https://docs.godotengine.org/en/stable/tutorials/audio/index.html
- Roblox performance optimization: https://create.roblox.com/docs/performance-optimization
## Related skills
- 067 Game Audio Architecture — owns audio system structure and voice lifecycle.
- 072 Environmental Soundscapes — supplies layered ambient workloads.
- 078 Memory and Resource Optimization — owns cross-system resource budgets.
- 079 Mobile Game Optimization — owns device-wide thermal and battery constraints.
## Version notes
Last reviewed: 2026-12-26. Profiler counters and audio import options differ by engine/version; no universal numeric budget is assumed.
## GameForge live tools

Native Agent Skill for Claude Code and Gemini CLI. Real local helper operations run through the shared MCP server.

### Available operations
- gameforge_inspect_project
- gameforge_read_project_file
- gameforge_create_new_file
- gameforge_validate_project
- gameforge_run_checks
- gameforge_git_status

### Workflow
1. Inspect project root and engine with gameforge_inspect_project.
2. Read bounded relevant files using gameforge_read_project_file; avoid secrets.
3. Execute this specialist's workflow with explicit ownership, interfaces, budgets, acceptance checks, and rollback.
4. Edit existing source with the coding client's native editor and inspect the diff. gameforge_create_new_file creates only new paths and refuses overwrite.
5. Run gameforge_validate_project and the most focused gameforge_run_checks profile.
6. Check the final repository state with gameforge_git_status.

### Evidence
Report actual file changes, checks, output and untested platform/runtime cases. Static checks do not prove engine rendering or gameplay. Do not claim a performance improvement without measurements.

### Approval
No delete/overwrite, arbitrary shell, data reset, deployment, publishing or history rewrite is exposed. Ask before destructive changes.