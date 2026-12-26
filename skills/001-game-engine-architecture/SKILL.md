---
name: 001-game-engine-architecture
description: >
  Designs and reviews the high-level architecture of an existing or new game project:
  runtime boundaries, module ownership, scene and service composition, data flow,
  update lifecycles, dependency direction, and technical decision records. Use when
  a project is becoming difficult to extend, systems are tightly coupled, the user
  asks how to structure a game or engine layer, or a refactor crosses several systems.
  Works across Unity, Roblox Studio, Godot, Unreal Engine, and web 3D projects.
  Not for implementing one gameplay feature (use gameplay-systems-engineering) or
  tuning a specialized physics subsystem.
---

# Game Engine Architecture

## Outcome

Design a maintainable game architecture that fits the actual project, team size, engine, and delivery constraints. Produce a readable architecture map and a sequence of safe changes; do not impose an enterprise framework on a small game.

## When to use

Use this skill when:
- Starting the architecture of a game or a major subsystem.
- Untangling circular dependencies, global state, oversized managers, or unclear ownership.
- Choosing boundaries between gameplay logic, engine objects, content data, presentation, persistence, and online services.
- Reviewing a proposed refactor that affects multiple systems.

### Not for

Do not use it to own a single feature's rules or implementation; hand that to the relevant gameplay specialist. Do not redesign networking, rendering, saves, or another specialist domain from scratch; define the boundary and bring in that owner.

## Required inputs

Collect what is available before proposing changes:
- Engine, exact version, target platforms, and project type.
- Existing folder/module/scene structure and the current entry points.
- The systems involved, their owners, and the observed pain points.
- Constraints: team size, deadline, performance budget, offline/online behavior, modding, and persistence.
- Existing tests, build steps, and any architecture decisions already made.

If the project is unavailable, label the result as a proposed architecture rather than a review of existing code.

## Workflow

1. **Establish the baseline.** Inspect the project manifest, engine version, entry scenes, boot sequence, module boundaries, dependency graph, and representative gameplay path. Do not infer architecture from folder names alone.
2. **Trace one real vertical slice.** Follow a player action from input through rules, state changes, presentation, persistence, and any remote boundary. Record who owns each state and which systems read or mutate it.
3. **Name the boundaries.** Usually distinguish:
   - Domain rules: game concepts and invariants.
   - Application flow: use cases, commands, orchestration, and state transitions.
   - Engine adapters: scene objects, physics, input, audio, rendering, and platform APIs.
   - Content/configuration: authored definitions and tuning values.
   - Infrastructure: persistence, telemetry, network transport, and external services.
   Keep only the boundaries that solve a demonstrated problem.
4. **Set ownership and dependency direction.** Every mutable fact has one authoritative owner. Prefer dependencies pointing toward stable rules/contracts; engine adapters implement those contracts. Avoid two systems independently deciding the same result.
5. **Choose communication deliberately.** Use direct calls for immediate owned operations, events for meaningful state changes, and data queries for read-only snapshots. Document event ordering, lifetime, and failure behavior. Do not turn every method call into an event.
6. **Define lifecycle rules.** Identify initialization, ready, active, paused, scene change, shutdown, and recovery behavior. Ensure subscriptions, timers, pooled objects, and engine callbacks are released at the matching lifecycle boundary.
7. **Check runtime constraints.** Decide which work belongs on the frame loop, fixed physics step, background task, server, or loading phase. Set budgets for frame time, allocations, memory, and network messages where relevant.
8. **Record decisions.** For every consequential choice, write a short Architecture Decision Record (ADR): context, chosen option, alternatives, trade-offs, migration path, and revisit trigger.
9. **Plan a vertical migration.** Refactor one end-to-end path at a time. Keep old and new paths from mutating the same state concurrently. Add compatibility adapters only when they have a removal condition.
10. **Verify.** Run the smallest relevant tests, editor validation, and build. Search for forbidden dependency directions and duplicate state owners. Report exactly which checks ran and which need a human/editor/device.

## Technical notes and design rules

### State ownership

For each important state field, document:
- Owner that may mutate it.
- Readers and the allowed access pattern.
- Lifetime: frame, scene, session, profile, or durable world.
- Persistence and replication policy, if any.
- Reset and recovery behavior.

A cached copy is not a second owner. Give caches invalidation rules and a source of truth.

### Data and behavior

Keep authored values separate from runtime state. Definitions such as item types, enemy archetypes, or level parameters should not be mutated as though they were a live instance. Give runtime entities stable identities when they must be referenced by saves, network messages, or quests.

### Dependency policy

- Avoid a single global manager that owns unrelated systems.
- Avoid circular module dependencies and hidden scene lookups.
- Keep platform and engine APIs at adapter boundaries when portability is a real requirement.
- Do not abstract a system before there are at least two real use cases or a demonstrated testing seam.
- Prefer explicit construction and lifecycle ownership over implicit global initialization.
- Keep synchronous work bounded; asynchronous work needs cancellation, timeout, and stale-result handling.

### Engine translation

Use the project's idioms instead of forcing one architecture onto every engine:

| Environment | Inspect first | Typical boundary choices |
|---|---|---|
| Unity | Scenes, prefabs, assembly definitions, packages, ScriptableObjects, MonoBehaviour lifetimes | Runtime assemblies, plain C# domain types, scene adapters, ScriptableObject definitions |
| Roblox Studio | DataModel hierarchy, server/client execution, ModuleScripts, remotes, replication ownership | Server-owned rules, client presentation/input, shared contracts and validated remotes |
| Godot | Scene tree, autoloads, Resources, signals, node lifetimes | Scene composition, Resources for definitions, nodes as adapters, explicit signal ownership |
| Unreal Engine | Modules, gameplay framework classes, actors/components, subsystems, asset ownership | Modules, actor/component composition, subsystem lifetimes, data assets and interfaces |
| Three.js/web | Application entry point, scene graph, render loop, asset loading, selected physics/state libraries | Plain TypeScript modules, scene adapters, explicit simulation/update services, isolated browser/platform APIs |

These are inspection prompts, not mandatory architectures. Validate the chosen APIs against the project's pinned engine version.

## Technical guidance

Keep state ownership explicit, preserve dependency direction, and match each subsystem to the engine's actual lifecycle. Use architecture diagrams and ADRs to explain decisions, then validate one real vertical slice against the code and build.

## Examples

```markdown
# ADR-004: Authoritative ownership of door state

- Status: Accepted
- Context: Door visuals, interaction code, and save code each store an open flag.
- Decision: DoorRuntime owns the state; interaction issues OpenDoor; persistence
  reads a versioned snapshot; visuals subscribe to DoorStateChanged.
- Alternatives: Keep three flags; use a global scene manager.
- Consequences: One writer and explicit event order; migration needs a temporary
  adapter for old save data.
- Revisit when: Doors become server-authoritative in multiplayer.
```

## Deliverables

A useful architecture task produces:
1. A component/system map with responsibility and lifetime.
2. A state-ownership table for important mutable data.
3. A dependency and event-flow sketch for one vertical slice.
4. A small set of ADRs for decisions that are hard to reverse.
5. A migration plan divided into independently verifiable steps.

Do not produce diagrams with components that do not exist or have not been approved.

## Validation

- Confirm every key state has one writer/authority.
- Check for circular dependencies and engine-layer calls from domain rules.
- Trace one real feature from entry point to visible result and persistence/network boundary.
- Run the existing unit/integration tests and the project's normal editor/build validation.
- Compare before/after behavior for the migrated vertical slice.
- Confirm shutdown/scene-change paths dispose subscriptions, tasks, and owned objects.

A passing architecture review means the boundaries are evidenced by code and a working vertical slice, not merely that the diagram looks clean.

## Gotchas

- **A large manager keeps growing:** it probably owns several unrelated lifetimes. Split by responsibility and state ownership, not by arbitrary file size.
- **A clean abstraction adds more indirection than value:** remove it unless it enables a second real implementation, test seam, or meaningful boundary.
- **Events arrive after an object is gone:** define subscriber lifetime, cancellation, and stale-event handling; unsubscribe on teardown.
- **Two systems disagree about a value:** choose one authority and make other copies derived, cached, or read-only.
- **The architecture works in a diagram but not in the engine:** validate scene/node/actor lifecycle and serialization constraints before selecting the abstraction.
- **A refactor breaks every scene at once:** migrate one vertical slice and retain a tested rollback point.

## Resources

- Unity: [ScriptableObject manual](https://docs.unity3d.com/Manual/class-ScriptableObject.html) — read when deciding how authored definitions are represented.
- Roblox: [Client-server runtime](https://create.roblox.com/docs/projects/client-server) — read when drawing server/client ownership boundaries.
- Godot: [Nodes and scene instances](https://docs.godotengine.org/en/stable/getting_started/step_by_step/nodes_and_scene_instances.html) — read when mapping scene composition and node lifetimes.
- Unreal: [Programming subsystems](https://dev.epicgames.com/documentation/en-us/unreal-engine/programming-subsystems-in-unreal-engine) — read when a service needs an engine-defined lifetime.
- Three.js: [Scene graph](https://threejs.org/manual/pages/scenegraph.html) — read when separating scene hierarchy from application/system ownership.

## Related skills

- `002-gameplay-systems-engineering` — owns concrete gameplay rules and feature state transitions.
- `058-multiplayer-networking-architecture` — owns network topology and transport contracts.
- `099-game-data-configuration-architecture` — owns data schemas and configuration validation.

## Version notes

Last reviewed 2026-12-26. This skill intentionally does not pin a single engine version. Inspect the exact project version and use the matching official manual before adopting engine APIs or lifecycle assumptions.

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