---
name: 005-physics-interaction-engineering
description: >
  Implements and diagnoses interactive physics objects: rigid-body motion, collision
  filtering, triggers, contact callbacks, impulses, joints, constraints, push/pull
  interactions, attachment, and stable object sleep/wake behavior. Use when props
  pass through walls, triggers fail, objects jitter, constraints stretch, or player
  interactions with physical objects need reliable rules. Covers common game engines
  and external web physics libraries. Not for vehicle dynamics, cloth/fluid solvers,
  or destruction simulation.
---

# Physics Interaction Engineering

## Outcome

Make physical interactions predictable, debuggable, and consistent with the game's rules. Treat collision detection, physical response, and gameplay permission as separate concerns: a collision callback is evidence of contact, not automatic authorization to change game state.

## When to use

Use for movable props, doors with physical hinges, pushable objects, pickup/drop physics, buttons and pressure plates, collision layers, triggers, joints, and physics callback bugs.

### Not for

Do not own vehicle tire/suspension simulation, cloth or fluid simulation, destructible structures, character locomotion, or network transport. Hand off those domains while keeping interaction contracts clear.

## Required inputs

- Engine/version and actual physics backend.
- Body type and ownership for each interacting object.
- Collision shapes, layers/masks, materials, mass, gravity, and timestep.
- Expected behavior for contact, trigger entry/exit, grabbing, constraints, and release.
- Relevant physics callbacks, logs, and a minimal reproduction scene.
- Whether interaction must be deterministic, networked, persisted, or accessible to AI.

## Workflow

1. **Build a minimal reproduction.** Reduce the scene to the involved bodies, shapes, layers, and one interaction. Preserve the failing collision geometry.
2. **Identify body roles.** Classify each object as static, dynamic, kinematic/character-controlled, trigger/area, or an engine-specific equivalent. Do not rely on node names alone.
3. **Audit collision filtering.** Check both objects' layer/mask/group settings and query filters. Verify that the intended pair can actually generate contacts or overlaps.
4. **Validate collision geometry.** Compare visible mesh and collision shape dimensions, offsets, scale, convexity, thickness, and transform hierarchy. Prefer simple stable collision shapes where the design allows it.
5. **Choose the correct response.** Use physical forces/impulses for physical motion, a kinematic move for controlled motion, and trigger overlap for detection. Do not mix these response models on the same body without a defined owner.
6. **Define interaction semantics.** Separate contact detection from gameplay intent. A pressure plate needs a rule for qualifying bodies, debouncing, multi-body overlap counts, and exit handling; a pickup needs eligibility and ownership checks.
7. **Handle timestep and force units.** Apply forces through the engine's prescribed physics step. Distinguish force, impulse, velocity change, and direct transform changes. Confirm the engine's time-step and unit conventions.
8. **Configure constraints deliberately.** Define connected bodies, anchors, axes, allowed motion, limits, break behavior, and collision-between-connected-bodies policy. Start with a simple constraint before adding motors or complex limits.
9. **Manage sleeping and lifecycle.** Ensure moving interactions wake bodies when needed. Remove stale overlap references on exit, despawn, scene unload, and owner deletion.
10. **Add safety and authority checks.** Validate who may grab, activate, attach, or move an object. For multiplayer, the trusted authority commits ownership and gameplay consequences.
11. **Verify.** Run tests with varied masses, speeds, angles, frame rates, object counts, and repeated enter/exit cycles. Test on target devices when physics behavior differs by platform.

## Interaction contracts

### Collision vs trigger

- Collision/contact: use when the physical response matters.
- Trigger/overlap: use when presence or crossing matters without a physical blocking response.
- Query/raycast/sweep: use for explicit spatial questions such as line of sight, reachability, or predicted obstruction.

A trigger callback may fire more than once or for multiple child colliders. Track qualifying entities by stable identity and maintain overlap counts where needed.

### Force semantics

Before applying a value, identify whether the API expects:
- Force over time.
- Impulse applied once.
- Direct velocity change.
- Torque or angular impulse.
- Target velocity/kinematic displacement.

Never copy a force constant between engines without checking units, mass handling, and timestep semantics.

### Constraint checklist

- Both bodies exist and are in the same physics world.
- Anchor positions are expressed in the expected coordinate space.
- Constraint axes are normalized and aligned with the intended joint.
- Limits are within documented ranges and use the correct angle units.
- Connected-body collision behavior is intentional.
- Constraint lifecycle matches the objects' spawn/despawn lifecycle.
- Break thresholds and failure handling are defined if breakable.

## Engine integration

- **Unity:** inspect Rigidbody/Collider body roles, collision matrix, trigger flags, interpolation, collision detection mode, and fixed-step behavior. Do not move a dynamic Rigidbody by repeatedly writing its Transform.
- **Roblox Studio:** inspect BasePart anchoring, assembly behavior, collision groups, constraints, network ownership, and server/client authority before writing physical state.
- **Godot:** inspect physics body type, collision layer/mask, Area overlap configuration, contact reporting, and the exact physics backend/version.
- **Unreal Engine:** inspect component collision presets, object channels, simulation flags, constraint setup, and whether callbacks run on the intended actor/component.
- **Three.js/web:** Three.js is a rendering library, not a physics solver. Identify the installed physics library and its version; keep simulation bodies/shapes separate from render meshes and sync transforms in one documented direction.

## Debugging order

When an object does not behave:
1. Is the relevant callback/query occurring?
2. Do the layers/masks permit the interaction?
3. Are shapes aligned and sized correctly?
4. Is the body type capable of the requested response?
5. Is a second script overwriting velocity or transform?
6. Are forces applied in the intended coordinate space and timestep?
7. Are sleep, despawn, ownership, or replication lifecycle rules interfering?

Do not begin by increasing force magnitude. First verify the interaction path.

## Technical guidance

Separate contact detection, physical response, and permission to change gameplay state. Verify collision filtering and shape alignment before changing force values, apply forces in the documented physics step, and keep multiplayer authority explicit.

## Examples

- A pressure plate counts overlapping entity identities, activates on the first qualifying entrant, and releases only after the last qualifying entity exits or is removed.
- A pushable object is tested through sleep, wake, collision, pickup, release, and scene teardown to expose stale ownership or overlap state.

## Validation

- Two bodies collide head-on and at an angle.
- Trigger enters and exits with one collider and multiple child colliders.
- A qualifying and non-qualifying object overlap the same trigger.
- A dynamic object is pushed, stopped, and pushed again after sleeping.
- A constrained pair is spawned, moved, and safely despawned.
- High-speed thin-object contact is tested for tunnelling.
- Large mass differences do not create unacceptable instability.
- Scene unload/reload leaves no stale contact or overlap state.
- Multiplayer tests verify that only the intended authority commits interaction results.

## Gotchas

- **Trigger fires repeatedly:** callbacks may be per collider or per physics tick. Track entity identity and edge transitions rather than counting raw callbacks.
- **Object passes through a wall:** inspect continuous collision options, collider thickness, speed, timestep, and body type; don't assume a more powerful impulse solves it.
- **Dynamic body jitters:** check overlapping colliders, mass ratios, constraint anchors, solver settings, and scripts that overwrite transforms.
- **Constraint stretches or twists:** verify coordinate spaces, anchor positions, axis alignment, angle units, and scale in the parent hierarchy.
- **Object refuses to wake:** ensure the interaction actually wakes the physics body and is not filtered as a no-op.
- **Visual and physical shapes disagree:** debug collision shapes in the engine and treat render geometry as separate.
- **Multiplayer clients see different results:** physics ownership and gameplay authority are separate decisions; hand off replication design rather than patching visuals only.

## Resources

- Unity: [Rigidbody manual](https://docs.unity3d.com/Manual/class-Rigidbody.html) — read for body modes, interpolation, and collision settings.
- Roblox: [Physics constraints](https://create.roblox.com/docs/physics) — read for assembly and constraint behavior.
- Godot: [Physics introduction](https://docs.godotengine.org/en/stable/tutorials/physics/physics_introduction.html) — read for body types and force application.
- Unreal: [Physics simulation](https://dev.epicgames.com/documentation/en-us/unreal-engine/physics-in-unreal-engine) — read for component-level physics behavior.
- Web: [Three.js physics](https://threejs.org/manual/pages/physics.html) — read before choosing or integrating an external physics engine.

## Related skills

- `003-character-controller-engineering` — player-controlled locomotion.
- `004-vehicle-simulation` — wheel, tire, and chassis dynamics.
- `006-destruction-simulation` — breakage and debris lifecycle.
- `007-cloth-and-soft-body-simulation` and `009-fluid-simulation` — specialized solvers.
- `058-multiplayer-networking-architecture` — network authority and transport.

## Version notes

Last reviewed 2026-12-26. Physics APIs and solver behavior can change between engine releases and physics backends. Inspect the project's exact version and verify the relevant API reference before tuning solver-specific settings.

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