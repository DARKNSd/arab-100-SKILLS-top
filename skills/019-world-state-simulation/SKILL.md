---
name: 019-world-state-simulation
description: >
  Models systemic world changes over time: ownership, schedules, resource depletion,
  faction/control state, object lifecycle, regional consequences, and event-driven
  world transitions. Use when the game world must continue changing beyond one
  immediate interaction. Not for save-file serialization, online backend services,
  or creature population ecology.
---

# World-State Simulation

## Outcome

Design a coherent model for persistent or evolving world facts, their owners, transitions, and effects on gameplay. Own domain-level world state and simulation rules. Delegate durable storage mechanics, network infrastructure, and specialized creature ecology.

## When to use

Use for changing ownership/control, settlement states, destructible/restorable world facts, day-based schedules, region progression, resource depletion/replenishment, global event flags, and systems whose consequences span multiple gameplay sessions.

### Not for

- Save-file format, versioning, and storage migration: 054-save-and-load-architecture.
- Persistent multiplayer backend and service infrastructure: 064-persistent-online-world-backend.
- Replication transport and reconciliation: 059-state-replication-and-synchronization.
- Creature population/food-web dynamics: 097-ecosystem-and-creature-simulation.
- Weather simulation: 020-weather-and-climate-systems.

## Required inputs

- World facts that must change, their lifetime, and the gameplay systems that read them.
- Authority model: local single-player, server-authoritative multiplayer, or hybrid.
- Simulation clock, pause/offline behavior, time scale, catch-up requirements, and scheduling precision.
- Entity/region identity, ownership, reset rules, and valid state transitions.
- Persistence/replication needs (handoff to save/network specialists).
- Expected world size, active simulation count, update frequency, and performance budget.

## Workflow

1. **Inventory mutable world facts.** List each fact, its stable identity, owner, readers, lifetime, persistence, replication, and reset policy.
2. **Define state machines.** Model meaningful states and allowed transitions; reject invalid transitions at the state owner.
3. **Choose simulation clock semantics.** Distinguish frame time, fixed simulation time, game-world time, session time, and real elapsed time.
4. **Choose update strategy.** Use event-driven transitions for sparse changes, scheduled ticks for periodic rules, and continuous simulation only when required by gameplay.
5. **Define authority.** Give each mutable fact one writer. In multiplayer, decide which results are server-authoritative and which client values are cosmetic predictions.
6. **Define event contracts.** Specify event ID, entity/region ID, old/new state, simulation timestamp, schema version, idempotency key, and ordering requirements.
7. **Make transitions idempotent.** Reprocessing an event must not duplicate rewards, ownership transfers, destruction, or resource consumption.
8. **Handle offline time.** Define whether time advances while the game is closed, how catch-up is bounded, and which events may be coalesced.
9. **Partition simulation.** Update only active/eligible entities or regions; use coarse schedules for distant inactive state where exact simulation is not required.
10. **Separate domain state from effects.** World facts are authoritative; UI, animation, audio, lighting, and VFX react to state changes but do not decide them.
11. **Connect persistence and replication contracts.** Provide snapshots/deltas and stable IDs to the save and networking specialists without duplicating their storage/transport responsibilities.
12. **Provide replayable diagnostics.** Record input events and resulting transitions sufficiently to reproduce a reported state bug, while respecting privacy and storage limits.
13. **Test edge conditions.** Include pause/unpause, time jumps, duplicate events, missing references, ownership changes, offline catch-up, and save/load boundaries.

## State and event model

A world-state record should describe:
- Stable entity or region ID.
- Current domain state and state schema version.
- Authoritative owner and allowed transition table.
- Simulation timestamp or sequence number.
- Relevant counters/resources and their bounds.
- Persistence and replication classification.
- Last applied event/transition ID for deduplication where required.

Use commands for requests ("claim this outpost") and events for accepted facts ("outpost ownership changed"). A request must not be treated as successful merely because a client emitted it.

## Simulation policy

- **Event-driven:** ownership changes, gate opens, structure destruction, objective completion.
- **Scheduled:** crop growth, shop restock, settlement routine, periodic resource recovery.
- **Continuous:** only for a quantity whose intermediate values matter (for example, a moving hazard or active machinery).
- **Coarse offline catch-up:** evaluate bounded intervals or analytically derive elapsed progress when exact tick replay is unnecessary.

Do not use a global per-frame loop to update thousands of facts that change only every in-game hour.

## Technical guidance

Represent world facts as typed state with one authoritative owner and explicit transition events. Separate canonical world facts from save serialization, network transport, and visual presentation; make repeated events idempotent.

## Engine integration

- **Unity:** keep domain state in serializable/plain data or clear runtime owners; use ScriptableObjects for definitions, not mutable per-save instance state by accident.
- **Roblox Studio:** make the server authoritative for persistent shared facts; validate RemoteEvent requests and expose replicated snapshots/attributes only as read models.
- **Godot:** use Resources for definitions and explicit autoload/node services only when their lifetime is intentional; disconnect signals and timers on teardown.
- **Unreal Engine:** inspect GameInstance, WorldSubsystem, GameState, actor ownership, and save boundaries for the pinned version; select the smallest correct lifetime.
- **Three.js/web:** keep simulation state in application modules independent of the render scene; render from read-only snapshots and test clock behavior under tab suspension.

## Examples

- A settlement changes from contested to controlled only after the owning rule accepts the capture event, then emits one world-state change for observers.
- A resource node persists its depleted/replenished state without using its visible mesh as the source of truth.

## Validation

- Every mutable world fact has one documented owner.
- Invalid state transitions are rejected with a diagnosable reason.
- Duplicate/replayed commands or events do not double-apply irreversible effects.
- Pause, time scaling, offline catch-up, and time jumps follow explicit rules.
- Simulation work scales with active/changed state rather than all entities every frame.
- UI and visuals reconstruct correctly from a state snapshot.
- Save and network systems can consume stable snapshots/deltas without owning domain rules.
- Tests cover state transition tables and boundary cases.

## Gotchas

- **Rewards duplicate after reconnect:** event processing is not idempotent or uses no stable transaction/event ID.
- **World changes while paused:** simulation clock semantics are mixed with wall-clock time.
- **Client and server disagree:** authority and reconciliation rules are unclear.
- **A visual change disappears after scene reload:** the world fact existed only in presentation state.
- **Offline catch-up causes a huge loop:** elapsed time is replayed tick by tick without a bounded/analytical strategy.
- **Every object updates every frame:** event/schedule-driven state was implemented as unnecessary continuous simulation.

## Resources

- Unity: [ScriptableObject manual](https://docs.unity3d.com/Manual/class-ScriptableObject.html) — immutable/authored definitions and shared configuration.
- Roblox: [Remote events](https://create.roblox.com/docs/scripting/events/remote) — client request/server validation boundaries.
- Godot: [Signals](https://docs.godotengine.org/en/stable/getting_started/step_by_step/signals.html) — explicit state-change notification.
- Unreal: [Gameplay Framework](https://dev.epicgames.com/documentation/en-us/unreal-engine/gameplay-framework-in-unreal-engine) — choosing world/game/session lifetimes and ownership.
- Three.js: [Animation system](https://threejs.org/manual/en/animation-system.html) — render-side response to application state, not the state authority.

## Related skills

- 054-save-and-load-architecture owns durable state serialization and migration.
- 058-multiplayer-networking-architecture owns the network contract.
- 059-state-replication-and-synchronization owns replication mechanics.
- 064-persistent-online-world-backend owns persistent world services.
- 097-ecosystem-and-creature-simulation owns population and habitat feedback models.

## Version notes

Last reviewed 2026-12-26. Engine lifecycle and networking APIs vary by release. Verify the project's exact version and authority model; this skill defines domain responsibilities, not a universal persistence or networking implementation.

## GameForge live tools

Native Agent Skill for Claude Code and Gemini CLI. Local operations run through the shared GameForge MCP server; this file is not executable by itself.

### Available operations
- gameforge_inspect_project
- gameforge_read_project_file
- gameforge_create_new_file
- gameforge_validate_project
- gameforge_run_checks
- gameforge_git_status
- gameforge_check_asset_manifest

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