---
name: 049-crafting-and-recipe-systems
description: >
  Designs recipe data and crafting execution: ingredient matching, station
  requirements, queues, time/progress, outputs, byproducts, cancellation, and
  deterministic validation. Use when players combine items into products or
  operate crafting stations. Not for general inventory storage or economy pricing.
---

# Crafting and Recipe Systems

## Outcome

Deliver a data-driven crafting system in which recipes are discoverable, ingredients and station requirements are validated, and input consumption/output creation occur as a single well-defined operation. Queued crafting must survive interruptions according to an explicit policy.

This skill owns recipe evaluation and crafting transactions, not item storage internals or economy balance.

## When to use

- Items are combined into tools, equipment, resources, food, building parts, or upgrades.
- Recipes need unlock conditions, station tiers, fuel, tools, time, or quality requirements.
- Crafting queues, batch crafting, cancellation, byproducts, or partial output need design.
- Recipe data is duplicated in scripts or hard to balance and validate.
- Players lose ingredients without receiving outputs, or crafting can be repeated incorrectly.
- Server/client crafting requests need a deterministic authority and result contract.

### Not for

- Item definitions, stacks, containers, and transfers: use [048 Inventory Architecture](../048-inventory-architecture/SKILL.md).
- Currency prices, sources/sinks, and economy tuning: use [050 In-Game Economy Simulation](../050-in-game-economy-simulation/SKILL.md).
- Visual crafting menus and HUD: use [047 UI and HUD Engineering](../047-ui-and-hud-engineering/SKILL.md).
- Durable save formats and migration: coordinate with [054 Save and Load Architecture](../054-save-and-load-architecture/SKILL.md) when authored.

## Required inputs

- Item definition IDs and inventory operation contract.
- Recipe list, input quantities, outputs, byproducts, and recipe version.
- Station types, levels, proximity rules, fuel/tools, and concurrent-use policy.
- Unlock/progression conditions, player permissions, and crafting mode.
- Craft duration, queue length, batch limits, cancellation/refund rules, and offline behavior.
- Multiplayer authority, persistence requirements, and reproducible failure cases.

## Workflow

1. Inspect item definitions and inventory operations. Do not mutate inventory storage directly.
2. Define recipe schema: stable recipe ID, version, input groups, outputs, byproducts, station requirements, duration, and unlock condition.
3. Decide whether ingredient matching is exact, category/tag-based, substitution-based, or quality-bounded.
4. Specify station validation: type, tier, range, active state, fuel/tool, and allowed concurrent jobs.
5. Define the crafting state machine: available, queued, validating, running, blocked, completed, cancelled, and failed.
6. Validate all inputs and output capacity before consuming ingredients.
7. Execute input consumption and output reservation/creation atomically through inventory transactions.
8. Define queue ordering, job ownership, progress clock, pause conditions, and cancellation/refund semantics.
9. Make batch crafting deterministic and cap requested quantity/queue size.
10. Add server-authoritative request validation and idempotency for network retries.
11. Build recipe data validation and tests for missing items, impossible outputs, circular dependencies, and unlock errors.
12. Integrate presentation through events/view models; UI does not decide whether a recipe is valid.
13. Test reconnect, station destruction, player disconnect, full inventory, and save/reload during a queued job.

## Technical guidance

### Recipe data model

- Give each recipe a stable ID and schema version. Display name/icon are presentation fields, not identity.
- Inputs can be exact item IDs or controlled groups such as material tags; document whether quantities are per recipe or per batch.
- Model outputs, byproducts, guaranteed results, and optional results as separate fields.
- Station requirements should be data-driven and composable: type, tier, location/range, power/fuel, and tool constraints.
- Unlock conditions must be independently testable and should not be hidden in display/UI code.
- Detect circular recipe chains or unintended zero-cost production loops during catalog validation.
- Keep recipe balance values editable without changing execution logic.

### Ingredient matching and transaction safety

- Treat ingredient matching as a deterministic allocation problem when multiple stacks can satisfy one recipe.
- Define selection order for alternative ingredients and partial stacks; stable ordering makes tests reproducible.
- Validate every requirement before consuming anything.
- Reserve output capacity or define overflow behavior before committing input consumption.
- Use one transaction boundary for consumed inputs and produced outputs. Never consume first and hope output insertion succeeds.
- If crafting fails before commit, retain inputs. If the system supports cancellation after start, apply the documented refund/partial-consumption policy.
- Use idempotency keys or job IDs so retried network requests do not create duplicate outputs.
- Keep client previews non-authoritative; server/domain validation returns the final result.

### Queues, timing, and stations

- Store job owner, recipe/version, allocated inputs, start time/progress, station identity, and state.
- Choose game-time, real-time, or active-session time. Make pause/offline behavior explicit.
- Define what happens if the station is destroyed, moved, disabled, loses fuel, or becomes inaccessible.
- Cap batch size and queue length to prevent excessive work or resource reservation.
- Decide whether jobs can be reordered, cancelled, transferred, or completed by another player.
- For co-op stations, use a clear lock/claim model or a safe multi-user queue.

### Engine integration

- **Unity:** keep recipe definitions in data assets such as ScriptableObjects or validated serialized data; execute through a runtime crafting service that calls inventory operations.
- **Roblox Studio:** validate recipe/station requests on the server and persist job state through supported data services when needed. Client interfaces should show server-confirmed job progress.
- **Godot:** Resources or custom data files can define recipes; runtime jobs should hold explicit state independent of the shared recipe resource.
- **Unreal Engine:** Data Assets/Data Tables can store recipes and station requirements; runtime components/subsystems should own job execution and inventory transactions.
- **Three.js:** define recipes as typed application data and execute crafting in the game service/model layer; render UI and station visuals as consumers of results.

## Examples

### Recipe execution contract

~~~text
Recipe: IronPickaxe
Inputs: IronIngot x3, WoodHandle x1
Station: Forge_Tier1
Duration: game-defined crafting seconds
Output: IronPickaxe x1
Preflight: unlock + station + input allocation + output capacity
Commit: consume inputs and create output atomically
Failure: no ingredients consumed; return stable error reason
~~~

This is an example data contract, not a universal engine format.

## Validation

- Every recipe has a unique stable ID and valid item references.
- Ingredient allocation is deterministic for equivalent inventory states.
- Missing inputs, wrong station, insufficient tier, locked recipe, and full output capacity fail without partial consumption.
- Successful crafting conserves item quantities according to recipe inputs/outputs/byproducts.
- Batch crafting respects quantity caps and never produces more than requested.
- Queue transitions are legal and every job reaches completion, cancellation, or explicit failure.
- Retried network requests do not duplicate jobs or outputs.
- Disconnect/reconnect, station loss, and save/reload follow documented job policy.
- Recipe catalog tests detect missing references and unintended dependency cycles.

## Gotchas

- **Ingredients disappear but no output appears** → input commit occurs before output capacity check → preflight/reserve and commit atomically.
- **Same recipe consumes different stacks unpredictably** → no allocation ordering → define deterministic stack selection.
- **Duplicate output after lag/retry** → request creates a second job → use idempotency key and server-side job identity.
- **Queue never completes after station removal** → station lifecycle has no cancellation/failure rule → handle station invalidation explicitly.
- **Recipe UI shows craftable but action fails** → UI uses stale local inventory → revalidate on execution and refresh the view model.
- **Players bypass station rules** → client decides requirements → validate all conditions in the authoritative game layer.

## Resources

- [Unity ScriptableObject](https://docs.unity3d.com/6000.0/Documentation/Manual/class-ScriptableObject.html) — reusable recipe definition data.
- [Roblox data stores](https://create.roblox.com/docs/cloud-services/data-stores) — persistence considerations for queued jobs and player data.
- [Godot Resources](https://docs.godotengine.org/en/4.5/tutorials/scripting/resources.html) — reusable recipe resources and shared-data behavior.
- [Unreal Engine Data Assets](https://dev.epicgames.com/documentation/en-us/unreal-engine/data-assets-in-unreal-engine) — recipe/station definition assets.
- [Unreal Engine Data Tables](https://dev.epicgames.com/documentation/en-us/unreal-engine/data-driven-gameplay-elements-in-unreal-engine) — data-driven gameplay records.

## Related skills

- [048 Inventory Architecture](../048-inventory-architecture/SKILL.md) owns item storage and atomic inventory operations.
- [050 In-Game Economy Simulation](../050-in-game-economy-simulation/SKILL.md) owns economy pricing and balance.
- [047 UI and HUD Engineering](../047-ui-and-hud-engineering/SKILL.md) owns crafting screen presentation.
- [054 Save and Load Architecture](../054-save-and-load-architecture/SKILL.md) will own durable job persistence when authored.

## Version notes

Last reviewed: 2026-12-26. Unity 6, Roblox DataStore, Godot 4.5 Resource, and current Unreal data-asset references were checked. Data storage and server APIs vary by platform/version. No crafting implementation was executed.
## GameForge live tools

Native Agent Skill for Claude Code and Gemini CLI. Local executable operations are provided by the shared GameForge MCP server.

### Available operations
- gameforge_inspect_project
- gameforge_read_project_file
- gameforge_create_new_file
- gameforge_validate_project
- gameforge_run_checks
- gameforge_git_status
- gameforge_check_asset_manifest

### Execution workflow
1. Inspect the project with gameforge_inspect_project and confirm engine/version.
2. Read relevant files with gameforge_read_project_file, respecting bounded size and credential-path blocks.
3. Follow this specialist's technical workflow and define state ownership, acceptance checks and rollback.
4. Use native editor tools for existing files, then review the diff. gameforge_create_new_file creates new files only and refuses overwrite.
5. Validate with gameforge_validate_project and an appropriate gameforge_run_checks profile.
6. Inspect final changes with gameforge_git_status.

### Evidence and boundaries
Report files actually changed, tool output, test environments and untested paths. Static checks, unit tests, engine builds and live client tests are not interchangeable. Do not claim success because source files exist. No delete, overwrite, data reset, publish, deploy or history rewrite is exposed; destructive work requires approval and backup.