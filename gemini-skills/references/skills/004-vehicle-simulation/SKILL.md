---
name: 004-vehicle-simulation
description: >
  Designs, implements, and tunes game vehicle handling: chassis dynamics, wheel
  contact, suspension, steering, traction, braking, drivetrain, mass distribution,
  and stable vehicle-state updates. Use when a car feels floaty, flips too easily,
  cannot turn or brake predictably, wheels clip or hover, or a game needs drivable
  vehicle physics. Covers engine-provided and custom vehicle models.
  Not for player character locomotion, general rigid-body interactions, or vehicle AI.
---

# Vehicle Simulation

## Outcome

Build a vehicle model that produces controllable and consistent game behavior. Choose the simplest simulation that meets the game's feel and fidelity target; a robust arcade model is often better than an unstable attempt at full physical realism.

## When to use

Use for cars, trucks, bikes, carts, boats, and other player-drivable vehicles when the task concerns motion, handling, suspension, traction, steering, braking, drivetrain, or contact with terrain.

### Not for

Do not own vehicle AI/path following, player character controllers, general object physics, destruction, or network transport. Coordinate with those specialists through explicit vehicle inputs and authoritative state.

## Required inputs

- Engine/version and current physics or vehicle plugin.
- Vehicle type, desired handling style (arcade, simcade, simulation), and camera perspective.
- Mass, dimensions, wheelbase/track width, wheel radius, center of mass, and coordinate axes if known.
- Drive layout, steering wheels, brake behavior, reverse behavior, and gear/torque requirements.
- Target surface types, speed range, slopes, jumps, multiplayer requirements, and performance budget.
- Reproduction clips/logs and the current vehicle configuration.

Do not invent real-world physical units for an unknown engine scale. Confirm project units and axis conventions first.

## Workflow

1. **Inspect the existing model.** Determine whether the engine has a supported vehicle implementation or the project uses custom rigid bodies/constraints. Inspect collision shapes, mass, inertia, center of mass, wheel pivots, physics timestep, and input ownership.
2. **Choose fidelity intentionally.** Decide whether the game needs arcade steering, tire-force approximation, or a more detailed wheel/tire model. Record what is deliberately simplified.
3. **Establish coordinate and unit conventions.** Verify forward/up/right axes, length scale, mass units, angular units, and whether values are normalized or physical.
4. **Build the chassis baseline.** Stabilize mass distribution, inertia, center of mass, drag, and collision geometry before adding complex handling.
5. **Model wheel contact.** For each wheel, define suspension attachment, travel, spring/damper response, contact query, compression, normal, and grounded state. Avoid using the visible wheel mesh as the only collision representation.
6. **Tune suspension.** Separate spring force from damping. Test static sag, compression/rebound, bottoming, curb response, and airborne extension. Apply forces at physically meaningful points when the engine supports that model.
7. **Tune steering.** Map input to steering angle, account for speed-dependent steering only when desired, and define front/rear steering policy. Clamp and smooth input without introducing excessive delay.
8. **Tune traction and tire response.** Define longitudinal drive/brake force and lateral cornering response. Use a bounded grip model and surface-dependent parameters. Avoid multiplying unrelated friction coefficients without checking the combined result.
9. **Add drivetrain and braking.** Define torque delivery, gear/reverse transitions, engine braking, service brake, and handbrake as distinct behaviors. Prevent simultaneous conflicting forward/reverse commands.
10. **Handle stability and edge cases.** Test airborne wheels, one-wheel contact, steep slopes, low-speed steering, rollover, moving platforms, and respawn/reset. Define what happens after a vehicle is upside down or detached.
11. **Integrate input and authority.** Read input at the appropriate boundary and apply simulation forces in the physics step. In multiplayer, define which side owns simulation and how remote visuals are interpolated; hand networking to the networking specialist.
12. **Verify.** Run a repeatable vehicle test course, collect speed/acceleration/yaw/slip/compression metrics, and compare target handling across the supported frame rates and surfaces.

## Model decomposition

Keep these concerns separately tunable:
- Chassis: mass, inertia, center of mass, aerodynamic/rolling resistance.
- Suspension: rest length, travel, spring rate, damping, bump/rebound limits.
- Steering: input curve, maximum angle, steering response, optional speed influence.
- Tires: longitudinal grip, lateral grip, slip response, surface modifiers.
- Drivetrain: engine/motor output, gears, differential behavior, drive wheels.
- Brakes: service brake, parking brake, reverse/engine braking.
- Assist systems: traction control, stability assist, steering aid, optional arcade correction.

Do not encode all of these in one opaque "handling" number. Use named units and ranges.

## Tuning sequence

Tune in this order because later systems depend on earlier stability:
1. Static chassis rests on level ground without bouncing or sinking.
2. Suspension reacts predictably to a single bump.
3. Vehicle travels straight under moderate drive input.
4. Steering produces expected yaw without abrupt roll or flip.
5. Braking reduces speed predictably and remains stable.
6. Grip changes coherently across surfaces.
7. Jumps and landings remain controlled.
8. Assist systems are tuned last and can be disabled independently.

## Engine integration

- **Unity:** inspect the installed vehicle implementation and project version before tuning wheel and suspension properties. Do not layer a second custom force solver over a built-in wheel model without a clear reason.
- **Roblox Studio:** inspect whether the vehicle uses constraints, assemblies, seats, or a custom chassis. Keep network ownership and server validation explicit; client ownership must not become permission to award game outcomes.
- **Godot:** inspect the exact built-in vehicle node/body support and its documented limitations for the pinned version before committing to it. Custom vehicle dynamics should define wheel queries and forces explicitly.
- **Unreal Engine:** determine whether the project uses Chaos Vehicles or a custom physics setup. Preserve the existing vehicle framework unless migration is requested and justified.
- **Three.js/web:** Three.js handles rendering, not vehicle dynamics. Select and document a physics engine or implement a bounded custom model; synchronize rendered transforms from simulation state instead of treating meshes as physics.

## Technical guidance

Establish axes, scale, mass, and timestep before adjusting handling. Tune chassis stability before suspension, steering, grip, drivetrain, and assists; keep visual wheel meshes separate from contact queries and collision state.

## Examples

- A handling prototype is compared in a repeatable course with fixed acceleration, constant-radius turns, braking, and surface changes; measurements are recorded before tuning assists.

## Validation

Create fixed test scenes or track segments for:
- Static suspension sag on flat ground.
- Straight-line acceleration and top-speed behavior.
- Constant-radius turns at several speeds.
- Braking from defined speeds.
- Split-friction surface where left/right grip differs.
- Bump, curb, slope, and jump/landing response.
- One-wheel lift and full rollover.
- Reverse and low-speed maneuvering.
- Respawn/reset with no residual force or stale input.

Record repeatable measurements and a short capture. A subjective "feels good" check is useful but not sufficient for regressions.

## Gotchas

- **Vehicle bounces while parked:** inspect spring rate, damping, force application point, contact filtering, and timestep before adding arbitrary drag.
- **Vehicle flips during steering:** check center of mass, track width, lateral tire forces, steering angle at speed, and force application height.
- **Wheels hover or clip:** compare wheel radius, suspension travel, contact query origin, collision layers, and visual mesh offset.
- **Vehicle slides despite high grip:** inspect axis signs, lateral velocity calculation, surface material selection, and whether tire forces are applied in the correct local/world frame.
- **Brakes accelerate in reverse:** separate drive, reverse, and brake state logic; verify sign conventions.
- **Handling changes with frame rate:** force integration is likely occurring outside the physics step or time scaling is applied twice.
- **A helper hides bad physics:** disable assists during diagnosis and fix the baseline model first.

## Resources

- Unity: [Wheel Collider manual](https://docs.unity3d.com/Manual/class-WheelCollider.html) — read when using the built-in wheel collider workflow.
- Roblox: [Constraint documentation](https://create.roblox.com/docs/physics) — read when the chassis is assembled from constraints.
- Godot: [Physics introduction](https://docs.godotengine.org/en/stable/tutorials/physics/physics_introduction.html) — read for the project's physics-body and force integration model.
- Unreal: [Chaos Vehicles](https://dev.epicgames.com/documentation/en-us/unreal-engine/vehicles-in-unreal-engine) — read when using Unreal's vehicle framework.
- Web: [Three.js physics guidance](https://threejs.org/manual/pages/physics.html) — read to understand the separation between Three.js rendering and external physics simulation.

## Related skills

- `003-character-controller-engineering` — player locomotion.
- `005-physics-interaction-engineering` — general physical objects and constraints.
- `058-multiplayer-networking-architecture` — transport and simulation authority.
- `076-cpu-performance-optimization` — measured simulation bottlenecks.

## Version notes

Last reviewed 2026-12-26. Vehicle APIs, physics defaults, and plugin support are version-sensitive. Inspect installed packages and the pinned engine manual before changing the vehicle model.

## GameForge live tools

Native Agent Skill for Claude Code and Gemini CLI. Local project operations are executed by the shared GameForge MCP server; this Markdown file is not an executable program alone.

### Available operations
- gameforge_inspect_project
- gameforge_read_project_file
- gameforge_create_new_file
- gameforge_validate_project
- gameforge_run_checks
- gameforge_git_status

### Execution workflow
1. Call gameforge_inspect_project and verify the project root, detected engine, and sampled structure.
2. Use gameforge_read_project_file for bounded source/config inspection; never request credentials or secrets.
3. Follow this specialist's workflow. Define state ownership, interfaces, acceptance checks, and rollback before editing.
4. Use the coding client's native editor for existing-file changes and review the diff. gameforge_create_new_file creates new files only, refuses overwrite, and defaults to dry-run.
5. Run gameforge_validate_project and the narrowest suitable gameforge_run_checks profile. Report unavailable engine tools as not run.
6. Use gameforge_git_status to report the final branch and working tree.

### Evidence required
- Report exact files changed, observed behavior, tools/checks actually run, and their output.
- Distinguish static checks, unit tests, engine builds, editor launches, and live multi-client tests.
- For networked work, test authoritative state and remote-client convergence separately.
- A generated file is not proof that a feature works.

### Safety boundary
Do not delete or overwrite files, reset saves, deploy, publish, or rewrite history through these tools. Destructive operations require explicit approval and a recovery point.