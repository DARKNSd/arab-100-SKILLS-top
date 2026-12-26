---
name: 009-fluid-simulation
description: >
  Designs real-time liquid and fluid-like gameplay simulation: water volumes,
  flow fields, buoyancy, splashes, surface motion, particles, and simulation-to-render
  coupling. Chooses between stylized rules, shallow-water approximations, particles,
  and engine/plugin solvers. Use when water must flow, react, carry objects, or change
  gameplay state. Not for cloth/soft bodies, water rendering alone, or ordinary
  rigid-body collision handling.
---

# Fluid Simulation

## Outcome

Build a fluid model that delivers the required gameplay and visual response within a measured simulation budget. Use the least complex model that can produce the required interactions. A visually convincing water surface does not automatically require a full 3D fluid solver.

## When to use

Use for rivers, pools, flowing liquid, buoyancy, splashes, fluid obstacles, pressure-like game mechanics, and liquid simulation that influences gameplay.

### Not for

Do not own water shader/material design alone, cloth/soft-body dynamics, general collision plumbing, or ambient sound design. Hand off the surface rendering, audio, and ordinary prop physics to their specialists.

## Required inputs

- Engine/version and installed fluid or physics plugins.
- Fluid type and intended abstraction: decorative, interactive, or gameplay-authoritative.
- World scale, gravity, target fluid area/depth, and number of simulated objects.
- Required behavior: flow, waves, buoyancy, viscosity-like drag, splash, fill/drain, or volume transfer.
- Target platforms, simulation budget, network/persistence requirements.
- Whether the result must be deterministic or merely visually plausible.

## Workflow

1. **Define the actual requirement.** Separate surface appearance, volume occupancy, flow, force on objects, and gameplay rules. List which of these are required and which are visual approximations.
2. **Choose a model.**
   - Rule/volume model: best for simple swimming zones, fill levels, and scripted current.
   - Shallow-water or height-field model: useful for broad surfaces with limited vertical complexity.
   - Particle model: useful for splashes, droplets, and localized effects.
   - Grid/voxel model: useful for bounded volumetric interactions when the budget allows.
   - Engine/plugin solver: use only after validating availability, platform support, and runtime limits.
3. **Define fluid state and units.** Record density-like gameplay parameters, flow velocity, surface height, bounds, viscosity/drag abstraction, and update frequency. Do not mix render units with simulation units implicitly.
4. **Separate simulation domain from rendering.** The simulation owns fluid state; shaders and meshes visualize samples from that state. Rendering must not become the sole source of truth for whether an object is submerged.
5. **Define coupling to rigid bodies.** Choose how submerged fraction, drag, buoyancy, and flow influence are estimated. Apply forces at controlled update points and clamp extreme results.
6. **Handle boundaries.** Define container walls, open edges, drains, sources, obstacles, moving boundaries, and what happens when liquid crosses cell/volume borders.
7. **Set stability controls.** Limit timestep, velocity, force, particle count, solver iterations, and simulation domain. Use substeps only when measurement shows they improve stability enough to justify cost.
8. **Create visual feedback.** Derive surface displacement, foam/splash events, particles, and audio cues from simulation outputs. Use LOD and event thresholds to avoid emitting effects for every tiny numerical change.
9. **Optimize spatially.** Simulate only active regions, sleep settled areas, reduce resolution with distance, and pool transient particles. Ensure optimization does not change gameplay outcomes unexpectedly.
10. **Integrate gameplay.** Treat swimming, current resistance, floating pickups, and fill/drain as explicit rule interfaces. Persist only compact state required to reconstruct the game world.
11. **Verify.** Test conservation-like expectations appropriate to the chosen model, boundary behavior, buoyancy, stability under maximum load, and visual synchronization.

## Model selection

| Requirement | Practical starting point |
|---|---|
| Detect whether player is in water | Bounded volume/area with enter/exit state |
| Water current pushes a player | Sample a flow vector and apply a bounded force or movement modifier |
| Objects float at a convincing level | Buoyancy samples or a simplified submerged-volume approximation |
| Small splash on contact | Event-driven pooled particles |
| River with visible direction | Flow field plus surface shader/mesh |
| Pouring/filling container | Grid/particle model with explicit volume accounting |
| Complex waves around obstacles | Evaluate a dedicated solver/plugin; profile before committing |

Do not implement a high-resolution 3D solver for a requirement that can be represented by a volume and flow vector.

## Engine integration

- **Unity:** inspect the installed water, VFX, and physics packages. Treat water rendering and fluid forces as separate systems unless the package explicitly couples them.
- **Roblox Studio:** use volumes and game-side flow rules for common gameplay water. Verify platform physics and performance limits before representing fluids as large numbers of independently simulated parts.
- **Godot:** use Area/physics queries and custom state for basic water interactions; a full volumetric solver requires a separately verified implementation or addon.
- **Unreal Engine:** inspect the enabled fluid/Chaos-related plugins and their documented runtime support. Treat a cinematic or editor fluid tool as distinct from a shipping gameplay solver.
- **Three.js/web:** Three.js renders the fluid surface but does not itself provide a general fluid simulation. Choose a separate physics/numerics library or an explicit approximation and synchronize its outputs with the render scene.

## Technical guidance

Choose the least complex simulation that satisfies the interaction: bounded volumes for occupancy, flow fields for currents, simple samples for buoyancy, and particles for splashes. Keep simulation state independent from render meshes, define boundary/source behavior, and clamp forces and update costs.

## Examples

- A river uses a flow vector to influence swimming and floating objects while a separate surface mesh/shader presents waves.
- A splash effect is emitted from a thresholded contact event and pooled; it does not determine whether the player is submerged.

## Validation

- Fluid boundaries detect enter/exit without flicker at edges.
- Buoyancy and drag do not create unbounded acceleration or oscillation.
- Flow direction and speed match the defined coordinate convention.
- Sources, drains, and containers follow the model's declared quantity/volume rules.
- Simulation remains stable at the maximum target area and object count.
- Rendered surface and gameplay occupancy do not visibly disagree.
- LOD and sleeping reduce cost without changing critical gameplay outcomes.
- Repeated scene load/unload does not retain solver resources or stale body references.

## Gotchas

- **Objects bounce uncontrollably at the surface:** buoyancy is too discontinuous, the timestep is too large, or force is applied at unstable sample points.
- **Player enters and exits water repeatedly at the boundary:** use a stable volume test with hysteresis or a small tolerance band.
- **Water looks correct but does not affect objects:** surface rendering and the fluid state/force model are not connected.
- **Performance collapses when the whole map is wet:** restrict the active simulation domain and represent distant/static water analytically.
- **The solver loses volume at open boundaries:** define source/drain and boundary conditions explicitly; do not assume a closed-system rule for an open map.
- **A plugin works in editor preview but not on target:** verify packaged runtime support and platform compatibility early.

## Resources

- Unreal: [Physics in Unreal Engine](https://dev.epicgames.com/documentation/en-us/unreal-engine/physics-in-unreal-engine) — read to inspect the current Chaos feature family and plugin boundaries.
- Godot: [Physics introduction](https://docs.godotengine.org/en/stable/tutorials/physics/physics_introduction.html) — read when coupling fluid-like forces to physics bodies.
- Roblox: [Physics](https://create.roblox.com/docs/physics) — read for the rigid-body behavior that fluid interactions must integrate with.
- Three.js: [Physics](https://threejs.org/manual/pages/physics.html) — read for the simulation/render synchronization boundary.

## Related skills

- `007-cloth-and-soft-body-simulation` — deformable solids and fabrics.
- `005-physics-interaction-engineering` — rigid-body interaction and collision contracts.
- `036-water-rendering` — surface appearance, reflections, and water shading.
- `040-particle-and-vfx-systems` — splash and foam presentation.

## Version notes

Last reviewed 2026-12-26. Full fluid solver availability is highly engine-, plugin-, and platform-dependent. Verify the exact runtime support and packaging constraints before making fluid simulation a core gameplay dependency.

## GameForge live tools

Native Agent Skill for Claude Code and Gemini CLI. Local operations run through the shared GameForge MCP server; this file is not an executable program alone.

### Available operations
- gameforge_inspect_project
- gameforge_read_project_file
- gameforge_create_new_file
- gameforge_validate_project
- gameforge_run_checks
- gameforge_git_status

### Execution workflow
1. Call gameforge_inspect_project and verify project root, engine and structure.
2. Use gameforge_read_project_file for bounded source/config inspection; never request credentials or secrets.
3. Follow this skill's process and define state ownership, interfaces, acceptance checks and rollback.
4. Edit existing files with the coding client's native editor and review its diff. gameforge_create_new_file only creates new files, refuses overwrite and defaults to dry-run.
5. Run gameforge_validate_project and the narrowest gameforge_run_checks profile. Report missing engine tools as not run.
6. Use gameforge_git_status to summarize final branch and working tree.

### Evidence required
- Report actual files changed, behavior, tools/checks run and output.
- Distinguish static review, unit tests, engine build, editor launch and live multi-client testing.
- Verify authoritative state and remote-client convergence separately for multiplayer.
- File creation alone does not prove a feature works.

### Safety boundary
Do not delete or overwrite files, reset saves, deploy, publish or rewrite history through these tools. Destructive operations require explicit approval and a recovery point.