---
name: 020-weather-and-climate-systems
description: >
  Designs gameplay-facing weather and climate simulation: weather states, regional
  conditions, transitions, forecasts, season schedules, environmental modifiers,
  and deterministic event outputs for presentation systems. Use when weather changes
  gameplay or world conditions over time. Not for biome identity, sky rendering,
  water rendering, or ambient audio implementation.
---

# Weather and Climate Systems

## Outcome

Create a believable and controllable weather model whose states, transitions, and gameplay effects are consistent across regions and time. Own weather/climate state and its gameplay-facing data contract. Delegate sky/fog visuals, water rendering, soundscapes, and biome identity to specialist owners.

## When to use

Use for rain, snow, storms, wind, temperature, humidity, seasonal cycles, forecasts, regional weather variation, weather-driven movement/resource effects, and dynamic environmental conditions.

### Not for

- Stable biome classification and ecological suitability: 014-biome-and-ecology-design.
- Sky, cloud, fog, and volumetric appearance alone: 034-lighting-and-exposure and 037-volumetric-rendering.
- Water surface shading/waves: 036-water-rendering.
- Ambient weather sound: 072-environmental-soundscapes.
- Day/night clock implementation when unrelated to weather: assign to the relevant world/time system.

## Required inputs

- Engine/version and existing time-of-day or world-state system.
- Climate zones, biome IDs, elevation/exposure data, and region boundaries.
- Weather types, transition durations, intensity ranges, and season/calendar policy.
- Gameplay effects: visibility, traction, movement, temperature, resource growth, hazards, or AI modifiers.
- Multiplayer authority/determinism needs and whether weather is shared, regional, or client-local.
- Visual/audio system interfaces, target platforms, and performance budgets.

## Workflow

1. **Separate climate from weather.** Climate is the long-term regional envelope; weather is the current time-varying condition. Do not turn a temporary storm into a permanent biome change.
2. **Inspect the world clock and authority.** Determine who owns time, whether time advances offline, and whether multiplayer clients must agree on the same regional weather.
3. **Define weather state data.** Include region ID, weather type, intensity, wind vector/speed, temperature/humidity where relevant, start/end or transition phase, and deterministic event/version identifiers.
4. **Create transition rules.** Define allowed state changes, durations, intensity envelopes, and hysteresis to avoid rapid flicker between nearby conditions.
5. **Choose simulation scale.** Use global, regional, or local weather fields according to gameplay needs. Avoid simulating atmospheric fluid dynamics when a controlled state machine and spatial field are sufficient.
6. **Generate deterministic variation.** Use seeded schedules or server-selected transitions with stable region/time keys. Cosmetic particle randomness may remain local if it cannot alter gameplay.
7. **Define forecasts.** State whether a forecast is exact, probabilistic, or merely a gameplay hint. Ensure the UI does not promise certainty that the simulation does not guarantee.
8. **Publish gameplay modifiers.** Expose bounded values for visibility, friction/traction modifier, movement, temperature exposure, crop growth, and hazard rules. Keep each consumer's authority clear.
9. **Emit presentation events.** Send state changes to sky, cloud, fog, rain/snow particles, wetness, water, lighting, and audio systems through explicit interfaces.
10. **Handle network synchronization.** Replicate compact weather state and transition timing rather than raw particle transforms; clients can render local cosmetic effects.
11. **Handle fast-forward and offline time.** Define how seasons and weather catch up after pause, disconnect, or closed sessions.
12. **Instrument and test.** Record transition reasons, region/time keys, state version, and gameplay modifiers. Test boundary regions, time jumps, server migration, and maximum visual density.

## Weather model contract

Keep stable data separate from presentation:
- Region ID and linked biome/climate profile.
- Current weather type and normalized intensity.
- Wind direction/speed and relevant environmental values.
- Transition start/end, current phase, and stable event ID.
- Gameplay modifier vector with explicit min/max bounds.
- Authority source, schema version, and deterministic seed/sequence.

Do not let a rain particle system determine whether the ground is slippery. The simulation publishes an explicit surface-condition value; material/physics owners consume it under their own rules.

## Transition and sampling rules

- Prefer smooth, bounded transitions with explicit start/end semantics.
- Use hysteresis or minimum dwell times where threshold noise could cause state oscillation.
- Interpolate continuous values, but switch discrete effects at a documented threshold.
- Blend regional conditions across boundaries when abrupt weather walls would be visible.
- Define altitude/exposure adjustments as separate inputs rather than hidden multipliers.
- Keep forecast generation and current-state evaluation on the same rules so predictions remain coherent.
- Clamp gameplay effects and provide safe fallback values when regional data is missing.

## Technical guidance

Separate regional climate baselines, current weather state, transition scheduling, and presentation. Define units and coordinate conventions, use bounded interpolation for transitions, and expose gameplay modifiers through stable data contracts.

## Engine integration

- **Unity:** connect weather state to the project's time, volume, particle, material, and physics systems through explicit adapters; inspect render-pipeline-specific effects for the pinned version.
- **Roblox Studio:** keep shared gameplay weather authoritative on the server; clients may render local precipitation. Validate remote/state update frequency and avoid replicating every particle.
- **Godot:** keep state logic in a service/resource model and drive WorldEnvironment, GPUParticles, and gameplay modifiers from published state changes; verify nodes and properties against the project version.
- **Unreal Engine:** inspect WorldSubsystem/GameState ownership, Niagara, Sky Atmosphere, Volumetric Clouds, and replicated state needs for the pinned release. Visual features do not substitute for gameplay weather data.
- **Three.js/web:** store weather simulation in application state and update shader uniforms/particles as presentation. Account for browser-tab suspension and reconstruct visuals from a snapshot on resume.

## Examples

- A regional forecast schedules rain as a weather-state transition while particle/rain visuals follow the resulting intensity value.
- A storm modifies movement or visibility only through documented gameplay parameters, not through arbitrary visual effect values.

## Validation

- Climate identity remains stable while weather changes.
- Weather transitions follow allowed rules and do not flicker at thresholds.
- Gameplay modifiers are bounded, documented, and applied consistently.
- Regional borders blend or transition as intentionally designed.
- Multiplayer clients agree on authoritative gameplay weather and timing.
- Cosmetic particles/effects can be recreated from the current state without replaying every event.
- Forecast UI semantics match the actual certainty model.
- Pause, fast-forward, offline catch-up, and server restart follow explicit behavior.
- Maximum precipitation/cloud/effect load remains within target performance budgets.

## Gotchas

- **Rain looks active but gameplay is unchanged:** presentation effects are not connected to authoritative surface/gameplay modifiers.
- **Weather flickers between states:** thresholds lack hysteresis or minimum state duration.
- **Clients see different storms:** shared weather was generated independently without a common authority/seed.
- **A forecast is always wrong after a time jump:** forecast timing and simulation clock use different semantics.
- **Weather borders look like hard walls:** regional interpolation or boundary policy is missing.
- **Particle count destroys performance:** the simulation is driving one particle per world unit instead of a bounded visual representation.
- **A storm resumes incorrectly after returning to the game:** weather snapshot/clock catch-up policy is missing.

## Resources

- Unity: [Particle systems](https://docs.unity3d.com/Manual/ParticleSystems.html) — for presentation-side precipitation effects; gameplay weather state remains separate.
- Roblox: [Atmosphere](https://create.roblox.com/docs/reference/engine/classes/Atmosphere) — presentation-side atmospheric controls; gameplay weather state remains separate.
- Godot: [WorldEnvironment](https://docs.godotengine.org/en/stable/classes/class_worldenvironment.html) — environment presentation driven by weather state.
- Unreal: [Sky Atmosphere](https://dev.epicgames.com/documentation/en-us/unreal-engine/sky-atmosphere-component-in-unreal-engine) — atmospheric rendering, distinct from weather simulation.
- Three.js: [Points](https://threejs.org/docs/#api/en/objects/Points) — bounded particle presentation for browser scenes.

## Related skills

- 014-biome-and-ecology-design owns stable biome identity and climate suitability profiles.
- 034-lighting-and-exposure and 037-volumetric-rendering own lighting/atmosphere presentation.
- 036-water-rendering owns water surface appearance and wave rendering.
- 072-environmental-soundscapes owns environmental audio.
- 019-world-state-simulation owns broader persistent world facts and time-driven events.

## Version notes

Last reviewed 2026-12-26. Rendering properties, particle systems, atmosphere features, and replication behavior differ by engine version and pipeline. Verify exact API/property names against the pinned version; do not infer gameplay weather correctness from visual effects alone.

## GameForge live tools

Native Agent Skill for Claude Code and Gemini CLI. Local operations run through the shared GameForge MCP server; this file is not executable by itself.

### Available operations
- gameforge_inspect_project
- gameforge_read_project_file
- gameforge_create_new_file
- gameforge_validate_project
- gameforge_run_checks
- gameforge_git_status

### Execution workflow
1. Call gameforge_inspect_project and verify project root, engine and structure.
2. Use gameforge_read_project_file for bounded source/config inspection; never request secrets.
3. Follow the specialist workflow and define ownership, interfaces, acceptance checks and rollback.
4. Edit existing files with the client's native editor and review the diff. gameforge_create_new_file creates only new files, refuses overwrites and defaults to dry-run.
5. Run gameforge_validate_project and the narrowest suitable gameforge_run_checks profile. Mark unavailable engine tools as not run.
6. Use gameforge_git_status to report the final branch and working tree.

### Evidence required
- Report actual files, behavior, checks run and results.
- Separate static review, unit tests, engine build/editor launch and live multiplayer tests.
- For networking, verify server authority and observer convergence separately.
- File creation alone is not proof of a working feature.

### Safety boundary
No deletion, overwrite, database reset, deployment, publishing or history rewriting through these tools. Destructive actions need approval and a recovery point.