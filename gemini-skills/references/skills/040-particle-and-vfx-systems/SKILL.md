---
name: 040-particle-and-vfx-systems
description: >
  Builds reusable gameplay visual effects using particle emitters, GPU simulations,
  trails, sub-emitters, mesh effects, and event-driven effect orchestration. Owns
  effect lifecycle, pooling, attachment, LOD, and budgets. Not for audio systems,
  volumetric fog, or full fluid simulation.
---

# Particle and VFX Systems

## Outcome

Deliver reusable, event-driven visual effects with explicit ownership, lifecycle, attachment, simulation mode, quality tiers, and performance budgets. Effects must spawn, update, stop, and clean up predictably without leaking objects or overwhelming the frame.

This skill owns gameplay VFX orchestration and particle behavior, not sound design or physical fluid simulation.

## When to use

- Impacts, dust, sparks, magic, trails, teleportation, pickups, weather accents, or environmental ambience need reusable effects.
- Effects must respond to gameplay events and attach to moving characters or objects.
- Particle bursts need sub-emitters, trails, collision, or GPU simulation.
- Many simultaneous effects cause frame-time spikes, memory growth, or excessive draw calls.
- Effects need LOD, distance culling, pooling, deterministic cleanup, or accessibility options.

### Not for

- Volumetric fog and participating-media rendering: use [037 Volumetric Rendering](../037-volumetric-rendering/SKILL.md).
- Fluid simulation and liquid behavior: use [009 Fluid Simulation](../009-fluid-simulation/SKILL.md).
- Audio events, mixers, and sound lifecycle: use [067 Game Audio Architecture](../067-game-audio-architecture/SKILL.md) when authored.
- General post-processing and color pipeline: use [042 Post-Processing and Color Pipeline](../042-post-processing-and-color-pipeline/SKILL.md) when authored.

## Required inputs

- Engine/version, renderer, target platforms, and expected concurrent player/effect count.
- Gameplay event sources, event payloads, effect ownership, and network replication requirements.
- Art reference, color/size/speed/lifetime ranges, attachment points, and camera visibility.
- Particle count, simulation mode, collision requirements, trail requirements, and sorting constraints.
- Quality tiers, accessibility settings, memory/CPU/GPU budgets, and pooling expectations.
- Existing effect prefabs/assets and a reproducible performance capture if one exists.

## Workflow

1. Inspect the current VFX assets, event system, renderer, pooling utilities, and lifecycle owners.
2. Define each effect as a visual response to a named gameplay event; do not let the effect become gameplay authority.
3. Specify spawn transform, attachment mode, duration, stop condition, cleanup owner, and optional network relevance.
4. Choose emitter type and simulation location: CPU, GPU, mesh/instanced sprites, trails, or a hybrid.
5. Define particle lifetime, emission rate/burst count, velocity, acceleration, size/color curves, and maximum capacity.
6. Use sub-emitters and trails only where they add clear visual information; avoid uncontrolled particle multiplication.
7. Add collision or attraction only when required. Set collision masks and simulation bounds.
8. Create distance, screen-size, visibility, and quality-tier rules. Provide a low-cost fallback for critical feedback.
9. Add pooling or reuse for frequently spawned short-lived effects, with a reset checklist for all mutable state.
10. Validate stop/disable behavior, scene unload, ownership changes, and network relevance.
11. Profile worst-case bursts and sustained ambience; record CPU/GPU time, particle count, overdraw, and memory.

## Technical guidance

### Effect architecture

- Separate effect definition (asset/configuration) from effect instance (runtime state) and gameplay event (cause).
- Prefer stable event payloads: world transform, surface/material category, strength, direction, color theme, and source identity where needed.
- Keep gameplay state changes independent from particle simulation. A missing effect must never cancel a valid gameplay outcome.
- Use named attachment points and define whether the effect follows, inherits initial velocity, or detaches after spawning.
- Give every instance a maximum lifetime or explicit stop/cleanup condition.
- Keep one-shot bursts and continuous emitters distinct; continuous emitters need a clear enable/disable owner.

### Simulation and visual design

- Choose CPU particles for low counts or when per-particle logic is essential; choose GPU systems for large visual counts when supported.
- GPU particle state may not be readable by gameplay code. Do not depend on individual visual particles for authoritative collision or scoring.
- Size lifetime and emission together. High rate multiplied by long lifetime creates a large steady-state population.
- Use sub-emitters with a strict multiplier/budget. A burst that spawns another burst can grow unexpectedly.
- Use trails for motion readability, with a cap on segment count and history length.
- Use soft particles/depth fade where supported to reduce hard intersections, but test transparent sorting and depth access.
- Match particle coordinate space to intent: local for attached effects, world for detached debris, and custom simulation space only when justified.

### Lifecycle, pooling, and budgets

- Pool only when creation/destruction cost is measurable. Reset emission, time, transforms, colors, references, trails, and pending callbacks on reuse.
- Do not return an instance to the pool while particles still need to finish unless the effect explicitly supports detached particle state.
- Apply independent budgets for particle count, overdraw, lights, shadows, trails, and collision.
- Cull by distance and screen size, but preserve critical player feedback such as hit confirmation and objective state.
- Stagger expensive ambient updates and randomize cosmetic spawn intervals to avoid synchronized bursts.
- Use deterministic seeds for reproducible visual tests where supported. Do not assume cross-device GPU simulation is bit-identical.

### Engine integration

- **Unity:** Particle System and Visual Effect Graph serve different use cases. Verify package availability, render pipeline compatibility, and VFX Graph platform support.
- **Roblox Studio:** ParticleEmitter can be attached to a BasePart or Attachment and supports automatic emission or explicit Emit bursts. Budget Rate, Lifetime, and simultaneous emitters.
- **Godot:** GPUParticles3D and CPUParticles3D have different performance/capability tradeoffs. Verify process material, trails, collision, and renderer support for the target version.
- **Unreal Engine:** Niagara systems use emitters, modules, and scalability controls. Keep spawn sources, user parameters, system lifetime, and effect budgets explicit.
- **Three.js:** core options include Points/PointsMaterial, sprites, instanced meshes, and custom shader systems. Build explicit pooling and lifecycle management; do not assume a full editor-driven VFX graph is included in core.

## Examples

### Effect specification

~~~text
Effect: GroundImpact
Trigger: confirmed gameplay impact event
Attach: world-space at contact point
Inputs: direction, strength, surfaceType, palette
Lifecycle: burst, optional short trail, auto-cleanup
Budget: maximum particles and screen-space coverage
LOD: full / reduced count / simple sprite / disabled
Fallback: low-cost visual pulse for critical feedback
~~~

This is an authoring contract, not an engine-specific data format.

## Validation

- Effect triggers exactly once for the intended gameplay event and never drives authoritative outcomes.
- Attached effects follow the correct transform; detached effects retain their intended world motion.
- Every instance stops and cleans up after its lifetime, scene unload, or owner destruction.
- Pool reuse resets all mutable state and does not duplicate particles or callbacks.
- Maximum burst and sustained ambience remain within particle, overdraw, memory, and frame-time budgets.
- LOD changes are not abrupt or inconsistent with critical feedback.
- Test transparency sorting, camera clipping, low frame rates, and multiple simultaneous sources.
- In multiplayer, validate event replication and ensure local cosmetic effects do not duplicate server-confirmed events.

## Gotchas

- **Particle count grows continuously** → lifetime/rate mismatch or missing stop owner → calculate steady-state count and cap continuous emission.
- **Pooled effect reappears with old particles** → reset lifecycle is incomplete → clear/restart simulation and reset all per-instance state.
- **GPU VFX cannot detect gameplay collisions** → visual simulation is not authoritative → use gameplay physics/query events and trigger cosmetics from results.
- **Effect is invisible on mobile** → unsupported renderer feature or excessive particle cost → provide a supported fallback and test device quality.
- **Large transparent cloud is expensive** → overdraw dominates → reduce screen coverage, layer count, and opacity overlap.
- **Effects duplicate in multiplayer** → both local prediction and replicated confirmation spawn full effect → define prediction/confirmation ownership and deduplicate event IDs.

## Resources

- [Roblox ParticleEmitter](https://create.roblox.com/docs/reference/engine/classes/ParticleEmitter) — emitter attachment, rate, lifetime, and burst behavior.
- [Godot 4.5 GPUParticles3D](https://docs.godotengine.org/en/4.5/classes/class_gpuparticles3d.html) — GPU particle node and configuration.
- [Unity Visual Effect Graph](https://docs.unity3d.com/Packages/com.unity.visualeffectgraph@latest) — GPU-oriented visual effects authoring; verify package and platform support.
- [Unreal Engine Niagara](https://dev.epicgames.com/documentation/en-us/unreal-engine/niagara-overview-for-unreal-engine) — Niagara system and emitter concepts.
- [Three.js Points](https://threejs.org/docs/pages/Points.html) — point-based particle rendering primitive.

## Related skills

- [037 Volumetric Rendering](../037-volumetric-rendering/SKILL.md) owns volumetric media and light scattering.
- [009 Fluid Simulation](../009-fluid-simulation/SKILL.md) owns liquid simulation.
- [035 Shader and Material Programming](../035-shader-and-material-programming/SKILL.md) owns custom material/shader logic.
- [067 Game Audio Architecture](../067-game-audio-architecture/SKILL.md) will own sound event and mixer architecture when authored.

## Version notes

Last reviewed: 2026-12-26. Roblox ParticleEmitter, Godot 4.5, and current Unreal Niagara documentation links were checked. Unity VFX Graph and Godot particle capabilities vary by package/renderer/platform. No VFX scene was runtime-tested or benchmarked.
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