---
name: 023-boss-encounter-design
description: >
  Designs boss encounter structure: phase graphs, tells, arena state, transitions,
  vulnerability windows, checkpoints, difficulty variants, and progression validation.
  Use when a major scripted opponent or multi-stage challenge needs clear phases and
  a fair learning curve. Not for ordinary enemy AI, generic NPC architecture,
  or animation production.
---

# Boss Encounter Design

## Outcome

Deliver a multi-stage encounter whose rules are learnable, phase transitions are reliable, and difficulty is challenging without depending on confusion. Own boss phase architecture and encounter pacing; delegate low-level AI framework, navigation, animation assets, and camera implementation.

## When to use

Use for boss phases, scripted guardians, large puzzle encounters, multi-stage rivals, arena hazards, phase gates, transition conditions, recovery/checkpoint behavior, and bugs where the encounter skips, repeats, or softlocks a phase.

### Not for

- Ordinary enemy action selection: 022-enemy-encounter-ai.
- Shared NPC decision architecture: 021-npc-behavior-architecture.
- Navigation mesh/pathfinding: 024-navigation-and-pathfinding.
- Animation graph or asset production: 031-animation-state-machine-design and 046-character-rigging-pipeline.
- Camera shot/cutscene implementation: 041-cinematic-camera-systems.

## Required inputs

- Encounter goal, expected duration, player skill assumptions, and supported player count.
- Boss/guardian capabilities, phase count, arena dimensions, movement constraints, and interaction rules.
- Phase-entry/exit conditions, health/objective gates, timers, and puzzle dependencies.
- Player feedback channels: silhouettes, markers, sound cues, UI, camera, and environmental changes.
- Checkpoints, retry cost, save/replication requirements, and accessibility options.
- Engine/version, existing AI framework, animation event system, and test/telemetry support.

## Workflow

1. **Define the learning promise.** List what the player should understand and demonstrate by the end of the encounter.
2. **Create a phase graph.** Model phases as nodes and transitions as edges with explicit guards, timeouts, and recovery paths.
3. **Specify phase contracts.** For each phase define objective, legal actions, arena constraints, tells, response opportunities, completion condition, and exit cleanup.
4. **Design a ramp.** Introduce one rule, combine learned rules, then test mastery. Do not introduce several unknown mechanics simultaneously without a clear teaching purpose.
5. **Design transitions separately.** Give each transition an owner, one-shot event/ID, presentation cue, gameplay lock policy, and timeout fallback.
6. **Protect against duplicate triggers.** Make phase transitions idempotent; a threshold or objective completion must not enter the next phase twice.
7. **Separate encounter state from health presentation.** UI bars and cinematic effects reflect authoritative phase/health state; they do not decide it.
8. **Plan the arena.** Define safe traversal, interactable locations, hazard timing, recovery space, camera visibility, and multiplayer circulation.
9. **Define vulnerability and recovery windows.** Make rules readable and consistent. Avoid accidental windows caused by animation timing or network delay.
10. **Handle player count and latency.** Decide whether difficulty scales by health, simultaneous tasks, timing, or additional mechanics; test each mode rather than multiplying every value.
11. **Design retry behavior.** Specify checkpoint state, phase reset, persistent puzzle progress, resource reset, and cleanup of spawned actors/effects.
12. **Instrument transitions.** Record phase IDs, transition reason, time spent, failed conditions, player progress, and softlock indicators.
13. **Run automated phase tests.** Simulate threshold boundaries, missed events, death/restart, pause, disconnect, and simultaneous completion conditions.
14. **Playtest the complete flow.** Confirm players can infer the current objective and understand why a phase changed.

## Phase specification template

For every phase capture:
- Stable phase ID and display intent.
- Entry guard and entry event ID.
- Allowed boss/guardian actions and cooldown/recovery rules.
- Player objective and expected feedback.
- Arena/hazard configuration and safe-space policy.
- Completion guard, timeout, interruption, and fallback.
- Exit cleanup: tasks, actors, audio, UI, camera, and temporary geometry.
- Retry/checkpoint behavior and multiplayer authority.

Example abstract phase graph:

~~~text
Intro -> Pattern A -> Combined Pattern -> Final Test -> Completion
              |             |
              +-> Recovery <-+
~~~

This is a design sketch, not an engine-specific state machine.

## Fairness and accessibility

- Telegraph major changes before they become unavoidable.
- Keep critical cues readable at the camera distance and display size used by the target platform.
- Do not rely only on color; combine shape, timing, sound, text, or motion cues.
- Allow reasonable reaction time for mobile controls, controller input, and expected network conditions.
- Make phase transitions recover safely if the player is temporarily outside the arena.
- Avoid softlocks from missed traversal, absent interactables, despawned helpers, or disconnected teammates.
- Offer difficulty/accessibility options that preserve core rules while tuning timing, cue strength, or assistance.

## Technical guidance

Design each phase around readable intent, transition conditions, and recovery opportunities. Validate phase reachability, checkpoint behavior, player information, and accessibility options independently of the boss's animation and VFX assets.

## Engine integration

- **Unity:** keep the phase graph in a clear gameplay owner; use animation events only as presentation/commit signals according to the project architecture. Test scene reload and coroutine cancellation.
- **Roblox Studio:** make phase and outcome state server-authoritative; replicate compact phase IDs and timing. Do not trust client-only animations to advance the encounter.
- **Godot:** use a state machine/resource-driven phase model and signals; stop/reset timers and tweens on restart.
- **Unreal Engine:** coordinate AI Controller/Behavior Tree tasks, Gameplay Framework ownership, animation notifies, and replicated GameState as required. Make transition tasks abortable.
- **Three.js/web:** own encounter state in application logic; AnimationMixer, audio, and camera systems subscribe to phase events and can reconstruct from a current phase snapshot.

## Examples

- A boss phase changes only after its explicit health/arena condition commits, then activates its next pattern and communicates the transition.
- A checkpoint reload restores the intended phase and arena state without replaying already committed rewards.

## Validation

- Every phase has reachable entry and exit conditions.
- Each transition can fire at most once for a given encounter run.
- No phase stays active permanently after a required entity/event disappears.
- Restart reproduces the documented checkpoint state with no leftover hazards or actors.
- Players can identify the current objective from in-game feedback.
- Timing windows are valid on the slowest supported input/device/network configuration.
- Single-player and multiplayer variants use explicit, tested scaling rules.
- Logs explain every phase transition and timeout/fallback.

## Gotchas

- **Boss skips a phase:** multiple conditions race or transition events are not idempotent.
- **Encounter freezes at a threshold:** completion depends on a task that was canceled or an entity that no longer exists.
- **Restart leaves old hazards:** phase exit cleanup is incomplete.
- **Player cannot tell the phase changed:** presentation cue and authoritative phase ID are disconnected.
- **Multiplayer players see different phases:** replicated state/timing lacks a single authority.
- **Difficulty scaling becomes chaotic:** too many variables change at once without separate test cases.

## Resources

- Unity: [AI Navigation](https://docs.unity3d.com/Manual/com.unity.ai.navigation.html) — boss route/arena traversal only.
- Roblox: [Animator](https://create.roblox.com/docs/reference/engine/classes/Animator) — animation playback/replication, not phase authority.
- Godot: [AnimationTree](https://docs.godotengine.org/en/stable/tutorials/animation/animation_tree.html) — blend/state presentation linked to phase events.
- Unreal: [Behavior Tree overview](https://dev.epicgames.com/documentation/en-us/unreal-engine/behavior-tree-in-unreal-engine---overview) — coordinate AI actions and tasks.
- Three.js: [AnimationMixer](https://threejs.org/docs/pages/AnimationMixer.html) — animation playback controlled by encounter state.

## Related skills

- 021-npc-behavior-architecture owns common NPC decision architecture.
- 022-enemy-encounter-ai owns ordinary enemy behavior within encounters.
- 031-animation-state-machine-design owns animation graph transitions.
- 041-cinematic-camera-systems owns camera/cutscene presentation.
- 052-quest-and-objective-frameworks owns objective progress contracts.

## Version notes

Last reviewed 2026-12-26. Phase design is engine-neutral, but animation events, timers, replication, AI task cancellation, and checkpoint APIs vary. Pin the engine version and validate full encounter restart and multiplayer behavior in the packaged game.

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