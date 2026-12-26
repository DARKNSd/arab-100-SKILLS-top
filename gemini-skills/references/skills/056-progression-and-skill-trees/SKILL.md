---
name: 056-progression-and-skill-trees
description: >
  Designs long-term player progression: experience sources, level curves, unlock
  graphs, skill nodes, prerequisites, upgrade costs, caps, respec rules, and
  progression-state validation. Use when advancement must be data-driven and
  consistent. Not for economy pricing, quest logic, or reward-table selection.
---

# Progression and Skill Trees

## Outcome

Deliver a progression model with explicit advancement sources, level/point rules, unlock dependencies, upgrade effects, caps, and respec behavior. Progress must be deterministic, explainable to players, version-safe, and validated against intended pacing.

This skill owns **player advancement and unlock structure**, not currency economics, quest completion, or reward selection.

## When to use

- XP, levels, ranks, skill points, perk trees, talent grids, mastery, or account progression are required.
- Unlocks depend on prerequisites, branches, player choices, or previous upgrades.
- Players can respec, reset, refund, or specialize a build.
- Progression stalls, grants duplicate points, skips nodes, or unlocks content out of order.
- A progression update must preserve old player builds and support new nodes.
- Designers need to tune time-to-level and the distribution of upgrade power.

### Not for

- Currency balance, item prices, and economic sources/sinks: use [050 In-Game Economy Simulation](../050-in-game-economy-simulation/SKILL.md).
- Quest/objective completion conditions: use [052 Quest and Objective Frameworks](../052-quest-and-objective-frameworks/SKILL.md).
- Reward selection and drop rules: use [055 Loot and Reward Distribution](../055-loot-and-reward-distribution/SKILL.md).
- Skill-tree panel layout and navigation: use [047 UI and HUD Engineering](../047-ui-and-hud-engineering/SKILL.md).

## Required inputs

- Progression tracks: character, account, class, weapon, crafting, reputation, or season.
- XP/point sources, award conditions, maximums, level curves, and reset policy.
- Node definitions, prerequisites, branching rules, upgrade ranks, and effect payloads.
- Build constraints: mutually exclusive choices, respec cost/policy, refund behavior, and loadout slots.
- Save schema/version, multiplayer authority, and unlock validation requirements.
- Intended time-to-level, power curve, content gates, and player cohort assumptions.

## Workflow

1. Inventory every source that awards XP, levels, points, unlocks, and progression resets.
2. Assign one authoritative owner to each progression track; prevent multiple systems from directly editing the same counter.
3. Separate static progression definitions from player-specific progress and selected build state.
4. Define level thresholds and point grants as explicit formulas or tables with bounded outputs.
5. Model skill nodes as a directed graph with stable IDs, prerequisites, ranks, effects, and branch constraints.
6. Validate the graph for missing nodes, cycles, impossible prerequisites, duplicate grants, and unreachable content.
7. Define purchase/unlock commands with preconditions and atomic spend-plus-unlock behavior.
8. Specify respec semantics: full or partial refund, excluded nodes, cooldown, confirmation, and persistence.
9. Keep derived stats computed from unlocked nodes and base attributes; avoid storing duplicate totals unless needed for performance.
10. Simulate progression for low, typical, and high activity profiles and inspect power/time-to-level curves.
11. Integrate quest/reward sources through domain events and validate each award exactly once.
12. Version progression definitions and migrate player choices when nodes are renamed, split, removed, or rebalanced.
13. Add debug views for track totals, next threshold, eligible nodes, blocked reasons, and applied effects.

## Technical guidance

### XP and advancement model

- Define what XP represents and which actions legitimately award it. Avoid granting from presentation-only events.
- Choose table-based thresholds for designer control or a formula for compact scaling; record all constants and rounding rules.
- Specify behavior at level cap: overflow stored, converted, discarded, or redirected.
- Define whether XP can be negative, removed, or reset; reject accidental negative awards.
- Use integer or fixed-point accumulation where repeated fractional awards could drift.
- Make award events idempotent with a source event ID so reconnect/retry cannot grant twice.
- Keep separate progression tracks separate. Account XP should not silently alter character-only progression.

### Unlock graph and upgrade semantics

- Use stable node IDs, not display labels or graph coordinates, as persistent identity.
- Distinguish availability, affordability, unlocked, max-rank, disabled, and mutually-exclusive states.
- Define AND/OR prerequisite semantics explicitly. A node with several parents must not accidentally unlock after only one when all are required.
- Specify rank limits, repeatable upgrades, and whether each rank changes the same effect or adds a new effect.
- Store selected/unlocked node IDs and ranks; derive current modifiers from definitions with deterministic ordering.
- Define conflict resolution when two upgrades affect the same stat or rule.
- Validate that every chosen build is legal after content updates.

### Respec and balance

- Respec must be a transaction: compute refund, validate eligibility, reset selection, then apply refunds atomically.
- Decide whether respec is free, limited, requires an earned in-game resource, or is allowed only at specific locations.
- Do not create negative point balances or allow partial reset when one node fails validation.
- Evaluate choices by meaningful tradeoffs, not simply one universally dominant branch.
- Simulate the impact of stacking modifiers, additive versus multiplicative effects, and maximum attainable stats.
- Keep economy costs separate from progression rules; request pricing from the economy owner where applicable.

### Engine integration

- **Unity:** use validated data assets or tables for node definitions and keep player progression in runtime/save data. Do not mutate shared ScriptableObject definitions per player.
- **Roblox Studio:** calculate XP, unlocks, and point spending on the server. Clients request purchases and display server-confirmed progression; validate and persist through platform data services.
- **Godot:** use Resources or data files for track/node definitions and separate runtime state. Use signals/events from quest or activity systems to request awards.
- **Unreal Engine:** use Data Assets/Data Tables for progression definitions and an authoritative subsystem/component for awards and unlock operations.
- **Three.js:** keep progression in typed domain data and server-owned account/player state. Render tree nodes and progress bars as presentation only.

## Examples

### Progression node contract

~~~text
NodeId: ranger_steady_aim
Track: character_ranger
RankLimit: 3
Prerequisites: ranger_field_training
Cost: 1 skill point per rank
Effect: adds a bounded gameplay modifier
Availability: prerequisite unlocked and rank below limit
Purchase: atomic point spend plus rank increment
Respec: explicit refund policy and confirmation
~~~

This is a sample schema, not an engine asset format.

## Validation

- Every XP source and point grant has an owner, eligibility condition, and idempotency key.
- Level thresholds are monotonic, bounded, and tested at zero, exact threshold, just below, just above, and cap.
- Node graph has no accidental cycles, missing references, or unreachable required nodes.
- AND/OR prerequisite logic matches the authored design.
- Upgrade purchases either spend and unlock fully or leave state unchanged.
- Respec restores the exact documented points and does not create invalid builds.
- Derived modifiers are deterministic and applied once.
- Progression simulation covers low, typical, high activity, and long-session edge cases.
- Migration tests preserve or explicitly refund choices when node definitions change.

## Gotchas

- **Player receives duplicate skill points** → XP award can replay → deduplicate by source event ID and commit award once.
- **Node unlocks too early** → prerequisite graph uses ambiguous OR behavior → encode AND/OR gates explicitly.
- **Respec loses some points** → refund and reset are separate writes → wrap both in one transaction.
- **Stats grow unexpectedly** → modifiers stack without a defined order/cap → document additive/multiplicative rules and validate max build.
- **Old save references missing nodes** → node ID changed without migration → keep aliases or migrate choices.
- **UI says a node is available but purchase fails** → local state is stale → revalidate on authoritative command and return blocked reason.

## Resources

- [Unity ScriptableObject](https://docs.unity3d.com/6000.0/Documentation/Manual/class-ScriptableObject.html) — reusable progression definitions.
- [Roblox client-server security](https://create.roblox.com/docs/scripting/security/client-server-boundary) — validate progression-changing requests.
- [Roblox Data Stores](https://create.roblox.com/docs/cloud-services/data-stores) — persistent player progression state.
- [Godot 4.5 Resources](https://docs.godotengine.org/en/4.5/tutorials/scripting/resources.html) — reusable track and node definitions.
- [Unreal Engine Data Assets](https://dev.epicgames.com/documentation/en-us/unreal-engine/data-assets-in-unreal-engine) — reusable progression configuration.

## Related skills

- [050 In-Game Economy Simulation](../050-in-game-economy-simulation/SKILL.md) owns currency costs and economic pacing.
- [052 Quest and Objective Frameworks](../052-quest-and-objective-frameworks/SKILL.md) owns mission progression events.
- [055 Loot and Reward Distribution](../055-loot-and-reward-distribution/SKILL.md) owns reward selection.
- [047 UI and HUD Engineering](../047-ui-and-hud-engineering/SKILL.md) owns skill-tree presentation.

## Version notes

Last reviewed: 2026-12-26. Unity 6, Roblox DataStore/security, Godot 4.5 Resources, and Unreal data-asset references were checked. Progression formulas and persistence are project-specific. No progression data or player build was executed.
## GameForge live tools

Native Agent Skill for Claude Code and Gemini CLI with local operations supplied by the shared MCP server.

### Available operations
- gameforge_inspect_project
- gameforge_read_project_file
- gameforge_create_new_file
- gameforge_validate_project
- gameforge_run_checks
- gameforge_git_status

### Execution workflow
1. Inspect the actual project root and engine using gameforge_inspect_project.
2. Read relevant bounded files with gameforge_read_project_file; never request secrets.
3. Apply the specialist workflow and define authoritative state owner, network/API contracts, failure/retry handling, and acceptance tests.
4. Use the native coding client editor for existing-file changes and inspect the diff. gameforge_create_new_file creates new files only and refuses overwrites.
5. Run gameforge_validate_project and the narrowest relevant gameforge_run_checks profile.
6. For multiplayer, do not substitute static inspection for a two-client runtime test; verify server state and observer convergence separately.
7. Use gameforge_git_status and report evidence.

### Evidence and safety
State exact files, tests actually run, observed output, and untested network/runtime paths. The Roblox authority scanner is heuristic and not a security proof. The base tools do not delete, overwrite, publish, deploy, reset data or rewrite Git history.