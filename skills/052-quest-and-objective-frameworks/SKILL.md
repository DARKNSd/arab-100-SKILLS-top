---
name: 052-quest-and-objective-frameworks
description: >
  Designs quest and objective data models: prerequisites, branching graphs,
  event-driven progress, repeatability, failure, completion, rewards handoff,
  and save-safe state. Use when missions or goals need structured progression.
  Not for dialogue writing, tutorial instruction, or reward table design.
---

# Quest and Objective Frameworks

## Outcome

Deliver a data-driven quest system with explicit lifecycle states, dependency rules, objective evaluation, progress persistence contract, and event-driven updates. Quest completion must be deterministic, idempotent, testable, and independent of UI presentation.

This skill owns **quest definitions and objective progression**, not dialogue content or the systems that grant rewards.

## When to use

- Missions, side quests, daily tasks, contracts, achievements-as-objectives, or multi-step goals need a framework.
- Objectives depend on events such as collect, visit, interact, deliver, craft, or defeat a game entity.
- Quests branch, unlock in chains, repeat, expire, fail, or require multiple participants.
- Progress is lost, counted twice, or incorrectly completed after loading/reconnecting.
- Designers need data-driven quest authoring, validation, localization keys, and debug visibility.
- A mission must remain consistent across multiplayer peers.

### Not for

- Branching conversation content and speaker presentation: use [053 Dialogue and Conversation Systems](../053-dialogue-and-conversation-systems/SKILL.md).
- Tutorial sequencing and control teaching: use [057 Tutorial and Onboarding Design](../057-tutorial-and-onboarding-design/SKILL.md).
- Loot tables and reward selection: use [055 Loot and Reward Distribution](../055-loot-and-reward-distribution/SKILL.md).
- Persistent serialization and migrations: coordinate with [054 Save and Load Architecture](../054-save-and-load-architecture/SKILL.md).

## Required inputs

- Quest taxonomy, quest IDs, states, start/end rules, and repeatability policy.
- Objective types, target identifiers, required counts, event sources, and failure conditions.
- Prerequisite graph, branch rules, optional objectives, and mutually exclusive outcomes.
- Player/session/team ownership and authority model for multiplayer progression.
- Reward handoff contract, persistence requirements, and content versioning approach.
- Localization, analytics, designer authoring, and debugging requirements.

## Workflow

1. Inventory all quest-like systems and existing gameplay events that can update progress.
2. Define a stable quest ID and versioned data schema separate from player-specific quest state.
3. Model quest lifecycle: Locked, Available, Active, ReadyToComplete, Completed, Failed, or Expired as required.
4. Model objective lifecycle independently: Inactive, Active, Progressing, Completed, Failed, or Skipped.
5. Build a dependency graph and validate missing nodes, cycles, impossible prerequisites, and unreachable branches.
6. Define objective event contracts: event type, target ID, player/team scope, count semantics, and deduplication key.
7. Route events through a single objective evaluator rather than having each UI widget mutate progress.
8. Define whether progress is cumulative, simultaneous, ordered, shared, party-owned, or reset on failure.
9. Make state changes idempotent and apply each authoritative event at most once.
10. Define completion and failure precedence, including optional objective behavior and mutually exclusive branches.
11. Emit domain events after successful transitions and pass reward grants to the reward service.
12. Persist only the minimal durable quest state through the save system; define schema-version migration.
13. Build content validation and deterministic tests for every branch and lifecycle transition.
14. Add debug tools to show quest state, active objective, progress source, and last transition reason.

## Technical guidance

### Definitions versus runtime state

- Quest definition holds stable content: ID/version, text keys, prerequisites, objectives, map markers, expiry policy, and reward references.
- Runtime quest state holds player-specific values: status, progress counters, chosen branches, timestamps, and consumed event IDs where required.
- Do not store mutable player progress inside shared definition assets.
- Use stable identifiers, not display names or array positions, to connect quests, objectives, and targets.
- Treat content updates as schema changes. Decide how active quests behave when objective requirements change.

### Objective graph and evaluation

- Model dependencies explicitly. A graph may use AND/OR gates, ordered sequences, optional branches, or parallel objectives.
- Validate acyclic dependencies unless loops are explicitly designed and bounded.
- Separate target identity from target display text; localization should not change evaluation.
- Define whether an objective counts unique targets, total event quantity, time spent, or distinct interactions.
- Deduplicate repeat events using a stable event/operation ID.
- Define when progress resets and whether partial progress survives failure, disconnect, or replay.
- Keep objective evaluation pure where practical: state snapshot plus event produces a proposed transition/result.

### Completion, rewards, and multiplayer

- Completing a quest and granting its reward are separate operations. A reward handoff must be idempotent.
- Emit completion once and store a completion record before downstream presentation.
- For party quests, define whether progress is per-player, leader-owned, shared, or proximity-gated.
- The authoritative host/server validates event source, target, eligibility, and allowed progress.
- A late-joining player receives current quest state from the authority, not a replay of untrusted UI events.
- Define party dissolution and leader migration behavior for shared quests.
- Avoid hidden quest requirements that cannot be discovered or tested.

### Engine integration

- **Unity:** represent stable quest definitions with validated assets/data and keep player progress in runtime/save data. ScriptableObject definitions should not be mutated for an individual player.
- **Roblox Studio:** validate quest progress on the server; clients request actions and display confirmed objective events. DataStore persistence belongs to the save/persistence owner.
- **Godot:** use Resource or data-file definitions and separate runtime quest-state objects. Connect gameplay signals to a central evaluator.
- **Unreal Engine:** Data Assets/Data Tables can represent quest definitions; authoritative gameplay components/subsystems own runtime state and events.
- **Three.js:** define quest graphs in typed application data and evaluate them in the game/domain service. Scene markers and UI subscribe to state; they do not own it.

## Examples

### Objective contract

~~~text
Quest: RestorePower
Prerequisites: FindFuse
Objective A: CollectFuse, target=FuseItem, count=1
Objective B: ActivateGenerator, requires=A
Completion: A and B completed
RewardRef: RewardBundle_RestorePower
EventKey: unique interaction/collection operation ID
Failure: optional timer expired before generator activation
~~~

This is example data, not an engine serialization format.

## Validation

- Every quest/objective ID is unique and every reference resolves.
- Dependency graphs contain no accidental cycles or unreachable required objectives.
- Every objective has a defined event source, scope, count rule, and completion condition.
- Duplicate events do not increment progress more than once.
- Every lifecycle transition is legal and has a defined owner.
- Optional branches and failure paths produce the intended final state.
- Completing/reloading a quest does not grant rewards twice.
- Party/shared progress is consistent for late join, disconnect, and leader changes.
- Migration tests cover active quests when definitions change.
- Automated tests cover every branch and boundary count, not only the happy path.

## Gotchas

- **Objective count jumps after reconnect** → event replay is not deduplicated → persist or reconcile processed operation IDs.
- **Quest cannot unlock** → dependency node or branch predicate is unreachable → validate graph paths before content release.
- **Reward granted twice** → completion transition and reward grant are coupled without idempotency → store completion/grant IDs.
- **Client progress differs from server** → client evaluates objective locally as authority → reconcile from authoritative quest state.
- **Content update breaks active missions** → definition version is not tracked → define migration or grandfather active quest state.
- **Optional objective blocks completion** → required/optional semantics are implicit → encode completion policy in the graph.

## Resources

- [Unity ScriptableObject](https://docs.unity3d.com/6000.0/Documentation/Manual/class-ScriptableObject.html) — reusable quest definition data.
- [Roblox remote events](https://create.roblox.com/docs/scripting/events/remote) — client/server event boundary for quest requests and updates.
- [Roblox client-server security](https://create.roblox.com/docs/scripting/security/client-server-boundary) — validation of progression-changing requests.
- [Godot 4.5 high-level multiplayer](https://docs.godotengine.org/en/4.5/tutorials/networking/high_level_multiplayer.html) — authoritative peer and RPC patterns.
- [Unreal Engine Data Assets](https://dev.epicgames.com/documentation/en-us/unreal-engine/data-assets-in-unreal-engine) — reusable quest configuration data.

## Related skills

- [053 Dialogue and Conversation Systems](../053-dialogue-and-conversation-systems/SKILL.md) owns branching conversations and dialogue state.
- [055 Loot and Reward Distribution](../055-loot-and-reward-distribution/SKILL.md) owns reward selection and grant policy.
- [057 Tutorial and Onboarding Design](../057-tutorial-and-onboarding-design/SKILL.md) owns guided teaching flow.
- [054 Save and Load Architecture](../054-save-and-load-architecture/SKILL.md) owns durable quest-state storage.

## Version notes

Last reviewed: 2026-12-26. Unity 6, Roblox remote/security, Godot 4.5 multiplayer, and current Unreal data-asset references were checked. Quest schemas and runtime APIs are project-defined; no quest system was executed.
## GameForge live tools

Native Agent Skill for Claude Code and Gemini CLI. Local executable operations are provided by the shared GameForge MCP server.

### Available operations
- gameforge_inspect_project
- gameforge_read_project_file
- gameforge_create_new_file
- gameforge_validate_project
- gameforge_run_checks
- gameforge_git_status

### Execution workflow
1. Inspect the project with gameforge_inspect_project and confirm engine/version.
2. Read relevant files with gameforge_read_project_file, respecting bounded size and credential-path blocks.
3. Follow this specialist's technical workflow and define state ownership, acceptance checks and rollback.
4. Use native editor tools for existing files, then review the diff. gameforge_create_new_file creates new files only and refuses overwrite.
5. Validate with gameforge_validate_project and an appropriate gameforge_run_checks profile.
6. Inspect final changes with gameforge_git_status.

### Evidence and boundaries
Report files actually changed, tool output, test environments and untested paths. Static checks, unit tests, engine builds and live client tests are not interchangeable. Do not claim success because source files exist. No delete, overwrite, data reset, publish, deploy or history rewrite is exposed; destructive work requires approval and backup.