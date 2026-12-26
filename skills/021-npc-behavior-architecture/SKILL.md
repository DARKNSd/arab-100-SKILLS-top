---
name: 021-npc-behavior-architecture
description: >
  Designs reusable non-player-character decision architecture: perception inputs,
  memory, blackboards, behavior selection, task scheduling, interruption,
  lifecycle, and debugging. Use when multiple NPC types need maintainable,
  testable behavior systems. Not for specialized enemy encounter logic,
  pathfinding, crowd movement, or companion-specific following.
---

# NPC Behavior Architecture

## Outcome

Create a reusable decision framework that lets non-player characters sense relevant game state, select valid actions, execute them through clear interfaces, and recover from interruption. Own the architecture and lifecycle of NPC decision-making, not every character's unique gameplay role.

## When to use

Use when designing a shared AI foundation, replacing brittle collections of conditionals, adding perception/memory contracts, deciding between state machines, behavior trees, and utility scoring, or debugging NPCs that repeat, stall, or contradict their own state.

### Not for

- Enemy combat encounter behavior and difficulty roles: 022-enemy-encounter-ai.
- Boss phases and encounter pacing: 023-boss-encounter-design.
- Navigation mesh/path queries: 024-navigation-and-pathfinding.
- Large group movement: 025-crowd-simulation.
- Team/objective scoring in abstract game spaces: 026-tactical-decision-systems.
- Pet/companion following and command behavior: 027-companion-and-pet-ai.

## Required inputs

- Engine/version and existing AI framework/plugins.
- NPC archetypes, expected simultaneous active agents, and update budgets.
- Senses required: sight, sound-like game events, proximity, scripted cues, or shared world facts.
- State persistence requirements: momentary, scene, session, or saved.
- Multiplayer authority model and what clients may simulate cosmetically.
- Navigation/movement, animation, interaction, and gameplay command interfaces.
- Existing behavior graphs/scripts and concrete failure cases.

## Workflow

1. **Inspect current ownership.** Trace one NPC from spawn through perception, decision, action, movement, animation, interruption, despawn, and save/network boundaries.
2. **Separate the pipeline.** Define perception (what is observed), memory (what remains known), decision (what should happen), task execution (how it is attempted), and presentation (how it looks/sounds).
3. **Choose architecture by complexity.** Use a finite state machine for a small exclusive set of states; a behavior tree for hierarchical tasks and fallbacks; utility scoring for competing goals; or a hybrid only where each boundary is explicit.
4. **Define typed state.** Give blackboard keys names, types, owners, lifetimes, update rules, and invalidation rules. Avoid arbitrary string-keyed global state without validation.
5. **Design perception contracts.** Each sensor produces timestamped observations with confidence, source, expiry, and target identity. Filter duplicate/noisy signals before decision logic consumes them.
6. **Define memory policy.** Decide what the NPC remembers, for how long, under what confidence decay, and what causes forgetting. Invalidate target references after despawn or scene unload.
7. **Define action contracts.** A task reports Running, Success, Failure, or Aborted (or an equivalent typed result). It must support cancellation and cleanup when behavior changes.
8. **Control decision frequency.** Use event-driven reevaluation for important changes and bounded periodic updates for background decisions. Do not run every NPC's full graph every render frame without evidence.
9. **Handle priority and interruption.** Define which events can interrupt a task, which actions are non-interruptible, and how to restore a safe state after interruption.
10. **Separate decisions from navigation.** The AI requests a goal or movement intent; the navigation specialist computes routes; the movement controller executes them.
11. **Build debug views.** Display current state, selected branch/score, key blackboard values, last perception event, task status, and why an action failed.
12. **Add deterministic test seams.** Inject observations and clock values so decisions can be tested without a rendered scene.
13. **Profile active and inactive agents.** Measure update cost, allocations, sensor queries, and decision bursts; introduce distance/importance LOD with explicit behavior guarantees.
14. **Verify lifecycle.** Test spawn, disable, death/despawn, pooling reuse, scene changes, pause, network ownership changes, and cancellation.

## Architecture selection

| Architecture | Best fit | Common failure |
|---|---|---|
| Finite state machine | Small set of mutually exclusive modes | State explosion when every sub-action becomes a state |
| Behavior tree | Hierarchical tasks, fallbacks, decorators, reusable subtrees | Hidden shared state and expensive per-frame polling |
| Utility selection | Many goals compete by score and context | Uncalibrated scores cause oscillation or one option always wins |
| Planner/goal system | Multi-step tasks with prerequisites and changing world facts | Planning cost, stale plans, and hard-to-debug preconditions |
| Hybrid | Distinct layers with explicit ownership | Two systems both try to own the same decision |

Do not select a framework by popularity. Prototype one representative NPC behavior and compare clarity, runtime cost, debuggability, and interruption handling.

## Data and lifecycle contracts

Each observation should include source/target identity, world position or relevant fact, confidence, timestamp, expiry, and visibility/permission context where applicable.

Each action/task should define preconditions, postconditions, start/update/success/failure/cancellation behavior, timeout or retry policy, resources it owns, interruption events, and a debug reason for its latest status.

Blackboard data must not become a second authority for health, inventory, quest progress, or world ownership. Read authoritative facts through their owning system.

## Technical guidance

Keep perception, memory, decision selection, action execution, and lifecycle ownership explicit. Separate reusable NPC architecture from role-specific enemy, boss, and companion behavior; define interruption and stale-target handling.

## Engine integration

- **Unity:** inspect the project's AI package and script lifecycle. AI Navigation supplies navigation infrastructure, not a complete behavior framework; keep decisions separate from NavMeshAgent.
- **Roblox Studio:** use ModuleScripts and explicit data contracts; keep trusted shared outcomes on the server. Client-only perception is not proof for an authoritative world change.
- **Godot:** use nodes/signals or data-oriented scripts according to scale. Keep NavigationAgent and AnimationTree as consumers of AI decisions, not the decision architecture itself.
- **Unreal Engine:** Behavior Trees and Blackboards are established options; inspect AI Controller, Perception, framework ownership, and task cancellation semantics for the pinned release.
- **Three.js/web:** Three.js supplies rendering and animation primitives rather than a full NPC behavior framework. Implement decisions in application modules, independent of Object3D presentation.

## Examples

- A civilian NPC evaluates a schedule and a nearby event through the same decision interface, while role-specific priorities remain data-driven.
- A despawned target invalidates a pending action and returns the NPC to a safe decision state.

## Validation

- Every mutable decision fact has one owner and a documented lifetime.
- Perception observations expire or invalidate when their source/target is no longer valid.
- Tasks can be interrupted and release their owned resources.
- NPCs recover from missing targets, unreachable goals, and failed actions.
- Decision frequency is bounded and measurable for the expected agent count.
- Identical injected observations and deterministic clock inputs produce identical decisions when required.
- Debug output explains why the current behavior was selected.
- Pooling, despawn, scene changes, and authority changes leave no stale references or duplicate tasks.

## Gotchas

- **NPC pursues an old target:** memory expiry and target validity are not checked.
- **Two actions run at once:** task cancellation does not release movement/interaction ownership.
- **Behavior is hard to test:** decisions depend directly on live scene queries instead of injected observations.
- **All NPCs update together and hitch:** decision scheduling is synchronized; stagger background updates.
- **NPCs rapidly switch goals:** utility selection lacks hysteresis, minimum commitment time, or transition costs.
- **Blackboard disagrees with the game:** a derived copy was treated as an authoritative fact.

## Resources

- Unity: [AI Navigation](https://docs.unity3d.com/Manual/com.unity.ai.navigation.html) — navigation infrastructure; pair it with a separate decision system.
- Roblox: [Pathfinding](https://create.roblox.com/docs/characters/pathfinding) — movement planning, not the NPC decision architecture.
- Godot: [NavigationAgent3D](https://docs.godotengine.org/en/stable/classes/class_navigationagent3d.html) — route following/avoidance; check current stability status.
- Unreal: [Behavior Tree overview](https://dev.epicgames.com/documentation/en-us/unreal-engine/behavior-tree-in-unreal-engine---overview) — behavior tree and Blackboard concepts.
- Three.js: [Animation system](https://threejs.org/manual/en/animation-system.html) — presentation integration only; decisions belong in application logic.

## Related skills

- 022-enemy-encounter-ai owns enemy-specific encounter decisions.
- 024-navigation-and-pathfinding owns path queries and route recovery.
- 025-crowd-simulation owns multi-agent density and movement coordination.
- 027-companion-and-pet-ai owns follower and command semantics.
- 031-animation-state-machine-design owns animation graph transitions.

## Version notes

Last reviewed 2026-12-26. Engine AI packages and lifecycle APIs change independently of the general architecture. Verify the project's exact package version; no single navigation or behavior feature provides the whole architecture described here.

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