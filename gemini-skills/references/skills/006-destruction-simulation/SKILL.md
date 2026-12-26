---
name: 006-destruction-simulation
description: >
  Designs real-time game-world destruction: pre-fractured or procedural fragments,
  structural connections, damage accumulation, break thresholds, debris lifetimes,
  rebuild/reset behavior, and scalable destruction presentation. Use when walls,
  props, doors, or set pieces must break and remain stable and performant. Covers
  engine-native systems and custom implementations. Not for general rigid-body
  interactions, cloth/soft bodies, or vehicle collision handling.
---

# Destruction Simulation

## Outcome

Create controlled, game-ready destruction that is readable, repeatable, and bounded in cost. This skill covers virtual objects and environments in games. It does not design real-world demolition or provide real-world structural failure guidance.

## When to use

Use when a game needs breakable props, walls, barriers, destructible cover, fractured set pieces, debris, staged collapse, or resettable damaged environments.

### Not for

Do not own general contact/constraint debugging, cloth and deformable bodies, vehicle collisions, or the visual art direction of non-interactive damage. Coordinate with the physics, VFX, audio, save, and multiplayer owners where needed.

## Required inputs

- Engine/version and the physics/destruction packages actually installed.
- Objects that can break, their gameplay role, and reset/persistence requirements.
- Expected damage sources as abstract game events, damage thresholds, and allowed break states.
- Fragment budget, debris lifetime, maximum active bodies, and target hardware.
- Whether destruction is local decoration, gameplay-authoritative, networked, or saved.
- Current collision meshes, object hierarchy, material/asset pipeline, and reproduction case.

Never infer a real material's structural strength from its appearance. Game thresholds are design parameters, not real engineering estimates.

## Workflow

1. **Classify destructible content.** Separate cosmetic breakage, gameplay blockers, structural set pieces, and persistent world changes. Give each class a different fidelity and persistence budget.
2. **Define the break state machine.** Typical states are Intact, Damaged, Fracturing, DebrisActive, Settled, and Repaired/Reset. Specify legal transitions and cancellation.
3. **Choose the destruction representation.**
   - Authored fracture: best for hero assets and predictable silhouettes.
   - Runtime procedural fracture: use only when player-driven arbitrary break patterns justify the complexity.
   - Staged mesh/variant swap: suitable for low-cost visual damage without dynamic fragments.
   - Hybrid: authored break pieces with runtime activation and controlled debris.
4. **Define the gameplay commit point.** A gameplay blocker becomes passable only after the authoritative break transition. Visual fragments may lag, be simplified, or be client-only, but cannot independently decide the game rule.
5. **Build a bounded fragment model.** Set fragment count, minimum size, collision complexity, maximum active time, sleeping policy, and pooling/despawn behavior before enabling break events.
6. **Model connections and clusters.** Use connection data to keep groups together until a game-defined threshold is reached. Avoid treating every fragment as a fully simulated independent body from frame one.
7. **Accumulate game damage safely.** Use a normalized, deterministic gameplay value such as accumulated impact score or scripted damage. Clamp inputs, validate the source, and apply damage once per unique event/request.
8. **Separate simulation from presentation.** State changes drive mesh swaps, particles, sound, camera feedback, and decals. Effects must not be the source of authoritative damage or object ownership.
9. **Handle persistence and reset.** Decide whether the world stores the final state, a compact break record, or no state. For resettable content, restore collision, mesh, constraints, effects, and pooled fragments as one lifecycle operation.
10. **Scale by distance and importance.** Use simplified distant results, reduced fragment simulation, capped debris, and deterministic fallback states. Do not rely on hiding expensive work after it has already been created.
11. **Integrate multiplayer deliberately.** Replicate a compact break event and stable object identity where possible; do not assume every client should simulate identical debris. Networking is a handoff to the multiplayer specialists.
12. **Verify.** Test repeated breaks, maximum simultaneous destruction, save/reload, reset, collision pass-through, and low-end device behavior.

## Destruction data contract

Each destructible object should define:
- Stable object ID and breakable type.
- Initial intact representation and collision.
- Damage state/threshold configuration with declared units.
- Break result: gameplay state, collision change, fragment set, and event ID.
- Fragment limits: count, collision mode, lifetime, sleep/despawn policy.
- Persistence policy: transient, session-persistent, or world-persistent.
- Reset/rebuild policy and exact restoration behavior.

Damage event data should identify the source, target, event/request ID, and validated game-side magnitude. Avoid allowing a presentation callback to directly mutate durable world state.

## Representation and performance choices

| Need | Prefer | Trade-off |
|---|---|---|
| Important authored structure | Pre-fractured asset and connection graph | Predictable art, more authoring effort |
| Many small generic props | Variant swap or pooled simple fragments | Lower physical detail |
| Player-created arbitrary fracture | Runtime fracture only on selected assets | Highest complexity and cost |
| Large distant destruction | Cached/aggregated state or simplified visual | Lower local detail |
| Persistent destroyed world | Compact state record and deterministic reconstruction | Requires stable IDs and versioned data |

Keep render geometry, collision geometry, and gameplay state separate. A high-detail mesh is rarely a good dynamic collision shape for every fragment.

## Engine integration

- **Unity:** inspect the project's installed destruction/physics packages and version. If no supported runtime fracture system exists, use authored fragments or staged variants rather than assuming the editor can fracture at runtime.
- **Roblox Studio:** model breakable props using the existing part/mesh and assembly conventions. Keep server-owned gameplay state separate from client-only debris presentation; inspect platform mesh and physics limits before choosing fragment counts.
- **Godot:** determine whether the project needs staged mesh replacement or custom rigid-body fragments. Avoid creating large numbers of high-complexity dynamic collision shapes without profiling.
- **Unreal Engine:** inspect whether the project uses Chaos Destruction and Geometry Collections. Set cluster, damage, cache, and debris expectations deliberately; confirm plugin and engine version before using specific features.
- **Three.js/web:** Three.js renders meshes but does not provide the full destruction solver. Pair it with the project's physics library or use a staged visual breakup. Keep the authoritative break state separate from mesh fragments.

## Technical guidance

Keep the gameplay break transition authoritative and idempotent; treat fragments, particles, and sound as downstream presentation. Bound fragment count and lifetime before enabling break events, preserve stable object IDs, and persist compact break state rather than transient debris unless the design requires otherwise.

## Examples

- A breakable gate commits one gameplay state change when its configured game-damage threshold is met; clients may render different debris while agreeing that the gate is passable.
- A resettable prop restores its mesh, collision, state, and pooled-fragment ownership as one lifecycle operation.

## Validation

- Repeated hits at/below threshold do not break an object prematurely.
- Crossing the configured threshold produces exactly one accepted break transition.
- Fragments do not exceed the configured count and lifetime budgets.
- Broken blockers stop blocking according to the specified commit point.
- Reset returns the original render/collision/state without duplicate fragments.
- Save/reload reconstructs persistent break state correctly.
- Maximum destruction load is profiled on the target hardware.
- In multiplayer, all clients agree on the gameplay break state even when debris visuals differ.

## Gotchas

- **Every hit creates another fragment set:** make the break transition idempotent and ignore duplicate event IDs after the first commit.
- **The wall looks broken but still blocks players:** render and collision state are separate; update the authoritative collision representation at the defined transition.
- **Debris causes frame spikes:** cap active bodies, simplify collision, pool where appropriate, sleep quickly, and use distant fallbacks.
- **A collapsed object reappears after loading:** persist stable object state rather than transient fragment transforms unless exact debris persistence is required.
- **Clients see different doors or barriers:** replicate the gameplay state transition; do not rely on independently simulated visual fracture.
- **A generic solver makes hero assets look random:** use authored fracture patterns for assets whose silhouette and readable break stages matter.

## Resources

- Unreal: [Destruction Overview](https://dev.epicgames.com/documentation/unreal-engine/destruction-overview) — read when using Chaos Geometry Collections and authored fracture.
- Unreal: [Physics in Unreal Engine](https://dev.epicgames.com/documentation/en-us/unreal-engine/physics-in-unreal-engine) — read for the broader physics/destruction feature boundary.
- Roblox: [Physics](https://create.roblox.com/docs/physics) — read for assemblies, collision behavior, and ownership constraints.
- Godot: [Physics introduction](https://docs.godotengine.org/en/stable/tutorials/physics/physics_introduction.html) — read when building breakable rigid-body fragments.
- Three.js: [Physics](https://threejs.org/manual/pages/physics.html) — read before connecting render meshes to an external physics world.

## Related skills

- `005-physics-interaction-engineering` — ordinary collisions, triggers, forces, and constraints.
- `007-cloth-and-soft-body-simulation` — deformable continuous objects.
- `058-multiplayer-networking-architecture` and `059-state-replication-and-synchronization` — authoritative online break state.
- `078-memory-and-resource-optimization` — fragment and asset lifetime budgets.

## Version notes

Last reviewed 2026-12-26. Destruction tool availability and runtime behavior vary by engine release and installed packages. Inspect the target project before promising runtime fracture or Geometry Collection support.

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