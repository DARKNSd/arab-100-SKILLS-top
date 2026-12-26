---
name: 031-animation-state-machine-design
description: >
  Designs and debugs animation state graphs, transition rules, parameters, blend
  spaces, layers, interruption policy, and state observability across game engines.
  Use when clips play in the wrong order, transitions pop, states become stuck, or
  an animation controller is difficult to reason about. Not for procedural pose
  generation, motion matching, or facial performance.
---

# Animation State-Machine Design

## Outcome

Deliver a deterministic, inspectable animation-control graph whose states, transitions, parameters, and layers represent intended gameplay actions. Define entry behavior, interruption rules, fallback paths, and observable exit conditions.

This skill owns selection and orchestration of authored animation states, not creation of the animation assets.

## When to use

- A character remains in locomotion, jump, attack, landing, or interaction after its gameplay condition ends.
- Two transitions compete, an action is interrupted incorrectly, or a transition fires from an unintended state.
- A controller has accumulated many booleans, duplicated edges, or hard-to-debug global transitions.
- Locomotion needs parameterized blending, upper-body overlays, additive poses, or synchronized layers.
- An animated prop, door, machine, or UI object needs explicit state flow.

### Not for

- Procedural pose offsets and secondary motion: use [028 Procedural Animation](../028-procedural-animation/SKILL.md).
- Pose-database selection: use [029 Motion Matching Systems](../029-motion-matching-systems/SKILL.md).
- Facial rigs and visemes: use [030 Facial Animation and Expression](../030-facial-animation-and-expression/SKILL.md).
- Physical ragdoll handoff: coordinate with [008 Ragdoll and Procedural Rig Physics](../008-ragdoll-and-procedural-rig-physics/SKILL.md).

## Required inputs

- Engine/version, rig type, animation assets, import settings, and current controller graph.
- Gameplay states and events or conditions that enter and leave each state.
- Movement inputs and measured values such as speed, direction, grounded state, and vertical velocity.
- Interruption policy for priority actions, hit reactions, death, and cutscenes.
- Root-motion ownership, network authority, and whether animation events affect gameplay.
- A reproducible sequence showing the current fault.

## Workflow

1. Inspect the graph, clip metadata, rig mapping, parameter writers, and gameplay state owner.
2. Inventory every state. Define entry, exit, looping/one-shot behavior, priority, and fallback.
3. Separate gameplay truth from presentation parameters. Each source value must have one owner.
4. Draw the transition graph before editing. Mark global transitions, exit-time edges, interruptions, and unreachable states.
5. Choose the smallest suitable structure: finite state machine, nested machines, blend tree, or layered graph.
6. Define transition precedence. Remove contradictory conditions and ambiguous parameter combinations.
7. Implement in reviewable steps while preserving clip references, masks, and existing gameplay behavior.
8. Instrument current state, next state, transition reason, normalized time, and parameter snapshot.
9. Test ordinary, boundary, interrupted, and recovery sequences; inspect both graph behavior and visible poses.
10. Remove temporary diagnostics only after the same reproduction passes, then document limitations.

## Technical guidance

### State and parameter model

- Prefer semantic states such as Locomotion, JumpStart, Airborne, Land, Interact, Stunned, and Dead over states named after input buttons.
- Use continuous values for speed/direction, mutually exclusive modes for discrete states, and triggers for one-shot requests.
- Define units and ranges. Normalize speed against a documented maximum and clamp noisy input.
- Animation must not decide authoritative health, inventory, hit validity, or movement ownership from clip playback.
- Give every parameter one writer. Multiple scripts writing the same value create order-dependent transitions.

### Transition design

- Document priority and interruption sources/destinations.
- Use exit-time only when authored timing matters; use gameplay conditions when an action must react immediately.
- Give every one-shot state a guaranteed completion, cancellation, or recovery path.
- Add hysteresis around thresholds to prevent rapid idle/walk oscillation.
- Set blend duration according to action intent; long blends can hide errors but reduce responsiveness.
- Treat root motion as a contract: define who evaluates it, applies displacement, resolves collision, and handles network correction.

### Engine integration

- **Unity:** Animator Controllers support states, parameters, transitions, sub-state machines, blend trees, and layers. Confirm the installed version and whether Mecanim or Playables owns evaluation.
- **Roblox Studio:** use the character animation controller/Animator workflow. Validate track priority, weight, and playback ownership. A custom state graph may live in Luau; do not assume a Unity-style visual controller exists.
- **Godot:** AnimationTree is the advanced transition/blending layer linked to AnimationPlayer. When connected, keep playback and transitions under the tree rather than mixing control paths.
- **Unreal Engine:** Animation Blueprints provide state machines, transitions, blend spaces, and layered graphs. Keep expensive gameplay decisions outside repeated pose evaluation.
- **Three.js:** AnimationMixer and clip actions provide playback/blending primitives, not a complete gameplay graph. Build an explicit controller and own action cleanup.

## Examples

### Explicit transition contract

Illustrative pseudocode, not an engine API:

~~~text
if dead: enter Dead
else if hit_requested and can_interrupt(current_state): enter HitReaction
else if grounded and jump_requested: enter JumpStart
else if not grounded: enter Airborne
else if speed > move_threshold: enter Locomotion
else: enter Idle
~~~

The ordering is intentional. Define how a non-interruptible action changes this precedence.

## Validation

- Every state is reachable or explicitly marked as externally entered.
- Every one-shot state has a deterministic completion, cancel, or recovery path.
- Test threshold boundaries, rapid input changes, landing after jump, death during an action, and interruption.
- Confirm single-writer parameter ownership and stable units/ranges.
- Inspect blend continuity, foot sliding, root displacement, layer masks, and pose ownership.
- In multiplayer, animation presentation must not decide authoritative hits, movement, or inventory outcomes.
- Report graph review separately from editor preview, automated tests, build, and device/runtime validation.

## Gotchas

- **State never exits** → missing transition or stale parameter → log the predicate and add a tested fallback.
- **Idle and walk flicker** → noisy threshold → clamp input and use hysteresis.
- **Attack cuts off unexpectedly** → broad global transition or permissive interruption → narrow its source and define priority.
- **Upper body overrides locomotion** → incorrect mask, weight, or evaluation order → inspect the rig mask and blend mode.
- **Foot sliding** → blend duration, speed normalization, or root-motion mismatch → compare traveled distance with clip stride.
- **Clients show different action timing** → local animation events are treated as gameplay truth → replicate gameplay events and keep visuals cosmetic.

## Resources

- [Unity 6 animation state machines](https://docs.unity.com/en-us/engine/6000.7/manual/animation-section/animation-mecanim/animation-animator-controller/animation-state-machines) — states, parameters, transitions, blend trees, and layers.
- [Godot 4.5 AnimationTree](https://docs.godotengine.org/en/4.5/classes/class_animationtree.html) — advanced transitions and blending.
- [Godot AnimationTree tutorial](https://docs.godotengine.org/en/4.5/tutorials/animation/animation_tree.html) — tree construction and control flow.
- [Unreal Engine Animation Blueprints](https://dev.epicgames.com/documentation/en-us/unreal-engine/animation-blueprints-in-unreal-engine) — animation graph and state-machine concepts.
- [Three.js AnimationMixer](https://threejs.org/docs/pages/AnimationMixer.html) — clip-action playback and blending primitives.

## Related skills

- [002 Gameplay Systems Engineering](../002-gameplay-systems-engineering/SKILL.md) owns gameplay action rules and event semantics.
- [003 Character Controller Engineering](../003-character-controller-engineering/SKILL.md) owns locomotion physics and collision.
- [028 Procedural Animation](../028-procedural-animation/SKILL.md) owns procedural pose deltas.
- [029 Motion Matching Systems](../029-motion-matching-systems/SKILL.md) owns database-based motion selection.

## Version notes

Last reviewed: 2026-12-26. Official Unity 6 and Godot 4.5 references were checked during authoring. Engine editor layouts and APIs vary by installed version. No project or runtime was available for execution testing.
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