---
name: 003-character-controller-engineering
description: >
  Builds and debugs player locomotion controllers: ground detection, acceleration,
  braking, air control, jumping, gravity, slope limits, step handling, crouch, swim
  transitions, and movement-state stability. Use for jitter, tunnelling, sticky
  slopes, unwanted sliding, missed jumps, or custom first-/third-person movement.
  Covers Unity, Roblox Studio, Godot, Unreal Engine, and custom web controllers.
  Not for enemy pathfinding, animation authoring, ragdolls, or general vehicle handling.
---

# Character Controller Engineering

## Outcome

Build a predictable player locomotion system that feels intentional and remains stable across frame rates, collision geometry, and input devices. Preserve the project's existing movement model unless there is clear evidence that it must change.

## When to use

Use for player-controlled walking, running, jumping, falling, climbing, crouching, swimming locomotion, ground snapping, slope behavior, and movement collision bugs.

### Not for

Do not own NPC navigation, animation graph design, inverse kinematics, ragdolls, vehicle handling, or general-purpose physics interactions. Coordinate with those specialists through explicit movement state and contact data.

## Required inputs

- Engine and exact version; 2D or 3D; target device and input scheme.
- Current movement implementation and physics configuration.
- Desired speeds, acceleration/deceleration, jump behavior, gravity, air control, slope and step limits.
- Collision layers/masks, player capsule/shape dimensions, scale, and representative level geometry.
- Reproduction steps and whether the bug occurs at specific frame rates or only on device.

Do not prescribe final numeric tuning without knowing world scale, units, and desired game feel.

## Workflow

1. **Inspect before replacing.** Identify whether the project uses a kinematic/controller-style character, a rigid body, engine-provided character movement, or custom collision resolution. Inspect tick mode, collision shape, physics material, layers, and input sampling.
2. **Define movement invariants.** Examples: grounded means supported by a valid walkable surface; a jump is consumed once per landing; a character cannot move through blocking geometry; vertical velocity is not accidentally erased by horizontal input.
3. **Separate input from simulation.** Sample player intent at the input boundary, store a normalized intent value, and consume it in the correct simulation step. Do not apply physics impulses from an unpredictable render callback.
4. **Define movement modes.** Use explicit grounded, rising, falling, and any project-required modes. Decide how crouch, ladder, swim, knockback, stun, and scripted movement override or compose with normal locomotion.
5. **Choose the collision model.** Prefer the engine's supported character controller when it satisfies the game. For custom controllers, document shape, sweep/query strategy, depenetration, contact normal handling, and maximum correction per step.
6. **Implement horizontal motion.** Convert input into a direction in the intended movement plane. Apply acceleration and braking with explicit units. Handle camera-relative movement without introducing vertical camera pitch into ground movement unless intended.
7. **Implement vertical motion.** Define gravity, jump impulse/velocity, jump buffering, coyote time if desired, variable jump height if desired, and landing reset. Specify whether jump height is controlled by initial velocity, hold duration, or both.
8. **Resolve ground and slopes.** Probe/support-check using the character footprint, filter walkable normals, define a maximum slope angle, and choose snap/slide behavior. Avoid treating any nearby collider as ground.
9. **Handle steps and edges.** Define maximum step height, edge tolerance, ledge behavior, ceilings, narrow gaps, moving platforms, and transitions between collision shapes.
10. **Stabilize time.** Run collision movement in the engine's intended physics step. Keep render interpolation separate. Avoid multiplying already time-scaled velocity by delta twice.
11. **Tune from measurements.** Record displacement, speed, acceleration, jump apex, airtime, slope response, and landing error. Change one variable at a time.
12. **Verify.** Run the movement test matrix below at low, target, and high frame rates where possible, then test on the actual target device.

## Movement model

Use a clear decomposition:

- Desired planar velocity from input.
- Acceleration/braking toward that velocity.
- Gravity and vertical velocity.
- Collision-constrained displacement.
- Ground/support classification.
- State transition and event emission.

Do not use a single "move" value to represent input intent, desired velocity, actual velocity, and final displacement.

### Ground classification

A valid ground contact should consider:
- Contact/probe distance.
- Surface normal relative to the configured maximum slope.
- Whether the contact is beneath the support footprint.
- Whether the character is rising, falling, or being carried by a platform.
- Whether the collider is an allowed ground layer.

The floor normal threshold is conceptually based on the cosine of the slope limit. Confirm angle units and coordinate conventions in the actual engine API.

### Jump contract

Write down:
- When jump input is captured.
- How long a buffered request remains valid.
- Whether coyote time is allowed and when it starts.
- What happens if the head hits a ceiling.
- When the jump becomes available again.
- How variable height behaves when the button is released early.

Do not add buffering or coyote time automatically if the intended game is deliberately strict.

## Engine integration

- **Unity:** inspect whether the project uses CharacterController or Rigidbody movement. Do not mix two independent movement solvers on the same character. Check the exact version's controller behavior and collision settings.
- **Roblox Studio:** inspect the existing Humanoid-based movement before replacing it. Avoid competing writes to character assembly velocity and humanoid movement properties; keep server validation separate from local responsiveness.
- **Godot:** confirm whether CharacterBody2D/3D or a physics body is already used. Run movement through the engine's prescribed movement/collision step and read back collision results after motion.
- **Unreal Engine:** inspect Character Movement Component settings, movement mode, collision capsule, floor checks, and network role before writing a parallel movement loop.
- **Three.js/web:** Three.js provides rendering/scene graph functionality, not a complete character physics controller. Identify the actual collision/physics library or implement and test a deliberate kinematic collision layer; do not mistake visual mesh intersection for collision resolution.

## Technical guidance

Keep locomotion state, physical contact, and animation presentation distinct. Apply movement through the engine's intended physics/update phase, define coordinate and unit conventions, and verify that grounding, slopes, steps, and air control remain stable across frame rates.

## Examples

- A player crosses a set of slopes and step heights while grounded state, speed, and collision response are recorded.
- A jump is tested from stable ground, a moving platform, a ledge, and after respawn to verify input buffering and reset behavior.

## Validation

| Test | Expected observation |
|---|---|
| Idle on flat floor | No unrequested drift or repeated grounded/air transitions |
| Walk into wall | No penetration; stable contact without escalating velocity |
| Walk up/down slope at limit | Consistent accepted/rejected slope behavior |
| Cross a small step | Behavior matches configured step policy |
| Walk off edge | Falling begins once support is lost |
| Jump from ground | One jump; expected apex and landing |
| Press jump just before landing | Buffer behavior matches specification |
| Jump shortly after leaving edge | Coyote behavior matches specification, if enabled |
| Hit ceiling while rising | Vertical response follows documented policy |
| Stand on moving platform | Relative motion remains coherent |
| Vary frame rate | Similar world-space motion and timing |
| Enter/exit special mode | No stale speed, gravity, or collision settings remain |

Record numerical tolerances for the target game rather than declaring a test passed by visual impression alone.

## Gotchas

- **Character jitters on slopes:** inspect floor snapping, contact normals, collision shape, and competing movement writers before changing gravity.
- **Player slowly slides while idle:** check residual velocity, slope policy, physics material, and whether grounded friction is applied in the correct mode.
- **Jump height changes with frame rate:** physics may be running from the render update or delta may be applied twice.
- **Player sticks to walls or ceilings:** classify contacts by normal and intended movement mode; do not treat every collision as floor.
- **Steps work in one direction only:** inspect capsule radius, step probe origin, ledge clearance, and ceiling headroom.
- **Two movement systems fight each other:** identify one solver as the movement authority and make other scripts submit intent or forces through it.
- **The animation looks wrong despite correct movement:** hand off pose/transition work to animation specialists; do not distort physical movement to hide an animation defect.

## Resources

- Unity: [Character Controller manual](https://docs.unity3d.com/Manual/class-CharacterController.html) — read when using Unity's built-in character controller.
- Roblox: [Humanoid reference](https://create.roblox.com/docs/reference/engine/classes/Humanoid) — read before extending or replacing default character movement behavior.
- Godot: [CharacterBody3D class](https://docs.godotengine.org/en/stable/classes/class_characterbody3d.html) — read for current 3D character collision/movement semantics; use the corresponding 2D class for 2D projects.
- Unreal: [Character Movement Component](https://dev.epicgames.com/documentation/en-us/unreal-engine/character-movement-component-in-unreal-engine) — read when working within Unreal's character movement stack.
- Three.js: [Scene graph](https://threejs.org/manual/#en/scenegraph) — read for transform hierarchy only; use the actual physics library's documentation for collisions.

## Related skills

- `002-gameplay-systems-engineering` — gameplay actions and mode rules.
- `024-navigation-and-pathfinding` — NPC navigation, not player input locomotion.
- `028-procedural-animation` and `031-animation-state-machine-design` — visual movement presentation.
- `004-vehicle-simulation` — vehicle-specific motion.

## Version notes

Last reviewed 2026-12-26. Built-in character movement APIs and defaults vary by engine version. Inspect the project version and current manual before changing controller modes or replacing an existing movement component.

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