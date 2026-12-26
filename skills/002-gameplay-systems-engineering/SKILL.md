---
name: 002-gameplay-systems-engineering
description: >
  Designs and implements concrete gameplay rules as testable systems: mechanics,
  state machines, actions, cooldowns, interactions, scoring, round flow, and rule
  validation. Use when a feature behaves inconsistently, rules are scattered across
  scripts, a new mechanic needs a clear state model, or gameplay logic needs automated
  tests. Applies across Unity, Roblox Studio, Godot, Unreal Engine, and web games.
  Not for whole-project module architecture (use 001-game-engine-architecture) or
  specialist systems such as inventory, quests, economy, vehicles, or networking.
---

# Gameplay Systems Engineering

## Outcome

Turn a gameplay requirement into explicit rules, authoritative state transitions, and testable behavior. A gameplay system owns the rule outcome; engine objects, UI, animation, audio, and networking should request or display that outcome rather than reimplement it.

## When to use

Use this skill for mechanics such as doors, switches, interaction rules, round phases, checkpoints, damage rules, timers, cooldowns, scoring, abilities, and feature-level state machines.

### Not for

Do not use it as the owner for inventory, crafting, economy, quests, dialogue, vehicle dynamics, character movement, save architecture, or multiplayer transport. Define the feature boundary, then hand the specialized portion to its catalog skill.

## Required inputs

- Player-facing description of the mechanic and desired result.
- Existing project and engine/version, or an explicit statement that this is a new design.
- Actors/entities involved and how they are identified.
- Rules, limits, timing, failure conditions, and edge cases known so far.
- Which system is authoritative (local player, server, simulation, or persisted service).
- Relevant scripts, scenes/prefabs/blueprints, logs, and tests.

When a rule is ambiguous, state the assumption and isolate it as configuration; do not silently invent design intent.

## Workflow

1. **Convert prose to observable outcomes.** Write normal, boundary, invalid, and recovery examples. Use player-visible behavior rather than vague words such as "smooth" or "works."
2. **Extract invariants.** State what must always be true. Examples: a round has exactly one active phase; a one-time pickup cannot be granted twice; a closed door cannot emit an opened event.
3. **Choose the state model.** Use a finite state machine when the legal modes and transitions are known. Use a small set of orthogonal state variables when dimensions are genuinely independent. Avoid a single integer or collection of booleans that permits impossible combinations.
4. **Define commands and outcomes.** A command expresses intent; validation decides whether it is accepted; a state transition applies the rule; an event reports the accepted outcome. Keep rejected commands distinguishable from successful no-ops.
5. **Set authority and idempotency.** Choose the only owner allowed to commit a result. Make repeat requests safe when retries are possible. Never trust a client-reported reward, price, hit, ownership change, or elapsed authoritative time.
6. **Separate rules from presentation.** The rule system should not depend on a particular button, animation, sound, or scene path. Presentation observes accepted state changes and can be rebuilt from a current state snapshot.
7. **Handle time explicitly.** Decide whether a timer uses simulation time, unscaled/UI time, server time, or wall-clock time. Define pause, time-scale, disconnect, and resume behavior.
8. **Model failure and cancellation.** Consider missing targets, stale references, invalid phase, duplicate requests, interrupted scenes, unloaded objects, and partial failures.
9. **Implement the smallest vertical slice.** Add the state model, one command path, one presentation observer, and focused tests before broad integration.
10. **Verify.** Run unit tests for rules and transition edges, then integration tests for the engine adapter. Run the project build/editor checks when available.

## State-machine contract

For every stateful mechanic, document:

| Item | Required definition |
|---|---|
| States | Every legal named state; no implicit "other" state |
| Inputs | Commands/events that may request a transition |
| Guards | Conditions required before accepting the transition |
| Effects | State mutations and external effects produced after acceptance |
| Rejections | Why an input is denied and whether retry is possible |
| Timing | Clock source, duration, pause, expiry, and cancellation |
| Ownership | One authority that commits the transition |
| Recovery | Initial state, reload, disconnect, and stale-data behavior |

Use a transition table before writing nested conditional code when there are more than a few states.

## Implementation patterns

### Command → validate → transition → event

Keep the commit point visible. The event should describe a fact that has already happened, not a request that may still be rejected.

### Stable identity

Use a stable entity or transaction identifier for operations that may be retried, delayed, saved, or replicated. A scene path or array index is not a durable identity.

### Data-driven tuning

Store tunable values separately from live state. Validate ranges at load time, define units, and avoid magic numbers spread across unrelated scripts.

### Pseudocode example

The following is engine-neutral pseudocode, not a directly compilable engine API:

```text
command ActivateSwitch(actorId, switchId, requestId):
    switch = stateStore.find(switchId)
    if switch is missing:
        return Rejected(TargetMissing)

    if requestId was already committed:
        return PreviouslyCommitted(requestId)

    if not rules.canActivate(actorId, switch):
        return Rejected(NotAllowed)

    switch.state = ACTIVE
    stateStore.commit(switch)
    eventBus.publish(SwitchActivated(switchId, actorId, requestId))
    return Accepted
```

Do not publish `SwitchActivated` before validation and commit. If persistence or a remote service is involved, define what happens when the commit succeeds but notification delivery fails.

## Engine integration

- **Unity:** keep rule decisions in testable C# types where practical; MonoBehaviours adapt lifecycle/input and present results. Use ScriptableObjects for authored definitions, not mutable per-run state shared accidentally by instances.
- **Roblox Studio:** keep critical rule checks on the server; client requests are untrusted intent. Validate target identity, phase, distance/eligibility, and request rate before committing.
- **Godot:** use nodes as scene-facing adapters and signals for accepted state changes; avoid allowing multiple scene nodes to mutate the same authoritative state.
- **Unreal Engine:** keep gameplay rules in the appropriate actor/component/gameplay framework owner; use engine gameplay systems only after checking the project's version and existing architecture.
- **Three.js/web:** use explicit application modules and state stores; the render loop should read state and render it, not become the only place where gameplay rules exist.

## Technical guidance

Use a visible command → validation → state transition → event sequence. Give each mutable fact one authority, define idempotency for retries, separate rules from presentation, and specify which clock controls every timed mechanic.

## Examples

- A switch interaction validates actor eligibility, commits the switch state once, and only then emits the accepted activation event.
- A cooldown test injects a deterministic clock and verifies pause, expiry, duplicate request, and reconnect behavior.

## Validation

At minimum test:
- Each legal transition.
- Each rejected transition and guard.
- Repeated command / duplicate request behavior.
- Boundary values (zero, maximum, expiry, missing target).
- Pause/resume or scene unload where time/lifetime matters.
- Recovery after load or reconnect when the mechanic persists.
- Event order and the invariant that presentation is downstream of committed state.

Prefer deterministic clocks and seeded inputs in tests. Avoid waiting real seconds to test a cooldown if the clock can be injected.

## Deliverables

- Rule and invariant list.
- State/transition table.
- Command/event contract.
- Implementation integrated with the existing engine conventions.
- Focused tests and a clear validation report.

## Gotchas

- **Booleans create impossible combinations:** replace correlated flags with named states and explicit transitions.
- **The animation says success but the rule rejected the action:** presentation must react to accepted results, not optimistic guesses.
- **A timer behaves differently after pause:** document and inject the correct clock source.
- **A reward is duplicated after retry:** use idempotency keys and commit ownership, especially across network/persistence boundaries.
- **A client can grant itself an outcome:** move validation and state commitment to the trusted authority.
- **Tests pass but the game still fails:** unit tests do not validate node lifetimes, collision callbacks, input bindings, replication, or actual engine integration.

## Resources

- Unity: [ScriptableObject manual](https://docs.unity3d.com/Manual/class-ScriptableObject.html) — read for authored mechanic definitions and configuration.
- Roblox: [Client-server runtime](https://create.roblox.com/docs/projects/client-server) — read when a gameplay result must be server-owned.
- Godot: [Signals](https://docs.godotengine.org/en/stable/getting_started/step_by_step/signals.html) — read when connecting presentation observers to accepted gameplay events.
- Unreal: [Gameplay Framework](https://dev.epicgames.com/documentation/en-us/unreal-engine/gameplay-framework-in-unreal-engine) — read to locate the engine owner that should host a rule.
- Web: [Three.js fundamentals](https://threejs.org/manual/pages/fundamentals.html) — read when integrating a game state model into a Three.js application.

## Related skills

- `001-game-engine-architecture` — whole-project boundaries and ownership.
- `003-character-controller-engineering` — player locomotion.
- `048-inventory-architecture`, `052-quest-and-objective-frameworks`, and `099-game-data-configuration-architecture` — specialized feature domains.

## Version notes

Last reviewed 2026-12-26. The rule patterns are engine-neutral. Verify engine lifecycle, signal/event, serialization, and test APIs against the exact version pinned by the project.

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