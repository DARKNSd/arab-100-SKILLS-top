---
name: 048-inventory-architecture
description: >
  Designs game item identity and inventory state: item definitions, instances,
  stacks, slots, containers, equipment, transfers, capacity, and operation results.
  Use when item storage or movement rules are inconsistent, exploit-prone, or hard
  to extend. Not for UI presentation, recipe design, or currency balancing.
---

# Inventory Architecture

## Outcome

Deliver an inventory domain model with explicit item definitions, runtime instances, stack/slot rules, container ownership, transfer semantics, equipment constraints, and testable invariants. All changes must preserve item identity and avoid accidental duplication or loss.

This skill owns **item storage and inventory operations**, not the UI used to display them or the systems that consume/produce items.

## When to use

- Items need stacking, splitting, merging, sorting, equipping, dropping, or container transfers.
- Backpacks, chests, hotbars, equipment slots, storage, and quick access need consistent rules.
- Items have unique durability, rolled stats, ownership, charges, or metadata.
- Bugs cause negative counts, duplicated items, lost contents, invalid slot states, or stale UI.
- Save/load or multiplayer replication needs a stable inventory data contract.
- Item catalogs need definitions that can evolve without duplicating runtime data.

### Not for

- Visual inventory panels, drag/drop UI, and HUD layout: use [047 UI and HUD Engineering](../047-ui-and-hud-engineering/SKILL.md).
- Recipes and ingredient consumption: use [049 Crafting and Recipe Systems](../049-crafting-and-recipe-systems/SKILL.md).
- Currency sources, prices, sinks, and economic balance: use [050 In-Game Economy Simulation](../050-in-game-economy-simulation/SKILL.md).
- Durable save formats/migrations: coordinate with [054 Save and Load Architecture](../054-save-and-load-architecture/SKILL.md) when authored.

## Required inputs

- Item taxonomy, item definitions, runtime instance fields, and unique/stackable classification.
- Container types, slot counts, capacity model, filters, equipment slots, and hotbar behavior.
- Stack compatibility rules and maximum stack sizes.
- Transfer/move/split/merge/equip/drop operation requirements and failure semantics.
- Save/versioning requirements, multiplayer authority, and replication expectations.
- Existing item data and reproducible examples of duplication, loss, or invalid state.

## Workflow

1. Inspect existing item definitions, runtime records, container model, save data, and all code paths mutating inventory.
2. Separate static item definition from runtime item instance and stack record.
3. Define identity: unique instance ID where individuality matters; definition ID for item type; count for stack quantity.
4. Specify container ownership, slot indexing, capacity rules, filters, and equipment constraints.
5. Define operations as commands with preconditions, result codes, and atomic state changes.
6. Specify transfer semantics for same-container and cross-container moves, partial stacks, full destinations, and incompatible items.
7. Ensure item metadata survives split/merge/equip/drop operations according to an explicit policy.
8. Add transaction boundaries so partial failures do not consume items without producing their destination.
9. Connect crafting, economy, quest, and UI consumers through stable inventory operations, not direct mutation of internal arrays.
10. Define save/replication serialization separately from in-memory object references.
11. Add invariant tests and run randomized operation sequences against small capacities and edge cases.
12. Document compatibility/version migration for existing player inventory data.

## Technical guidance

### Item definitions and instances

- A definition describes shared static data: display identity, category, stack limit, icon reference, tags, base attributes, and permitted uses.
- An instance represents a specific owned item when it needs unique identity, durability, charges, rolls, binding, or provenance.
- A stack is a count plus a compatible item identity/metadata contract. Do not merge instances whose unique attributes differ.
- Avoid using display names as identity. Use stable IDs and explicit schema versions.
- Keep presentation-only fields (localized name/icon) separate from authoritative item identity.
- Define whether items are droppable, tradable, consumable, equippable, stackable, or container-capable.

### Containers, slots, and capacity

- Model containers as explicit owners with a stable container ID, slot rules, and capacity.
- Distinguish slot capacity from weight/volume capacity if the game uses both.
- Define whether empty slots are null, typed empties, or reserved slots; choose one representation.
- Slot filters should validate both item type and metadata constraints.
- Equipment slots need compatibility rules and an explicit displaced-item policy.
- Hotbars should reference item/stack identities or stable slots according to the desired reorder semantics; avoid stale references after compaction.

### Atomic operations and invariants

- Move, split, merge, drop, consume, and equip must either complete fully or leave state unchanged.
- A failed transfer must not decrement source count or create a partial destination.
- A successful split must conserve total quantity and preserve allowed metadata.
- A successful merge must not exceed stack limit and must use a defined compatibility check.
- Define ordering for multi-slot packing and sorting so results are deterministic.
- Never trust client-provided counts, item IDs, or inventory capacity. Validate authoritative operations in the appropriate game/server boundary.
- Emit domain events after successful mutation; consumers should not infer a successful move from a button click.

### Engine integration

- **Unity:** immutable item definitions can be represented with ScriptableObject assets while runtime inventory state remains in serializable data structures. Do not store a player's mutable session inventory inside shared definition assets.
- **Roblox Studio:** keep authoritative inventory state on the server and use client events only for requests/presentation. Persistent data should use the platform's supported data-store workflow with retry/error handling.
- **Godot:** Resource assets can define item types, while per-player instance/stack state should be separate runtime data. Avoid mutating a shared Resource to represent one player's unique item.
- **Unreal Engine:** Data Assets/Data Tables can define item archetypes; runtime inventory components should own instance/stack state and expose validated operations.
- **Three.js:** implement a typed application model outside render objects. UI/scene meshes should be views of inventory state, not the inventory database.

## Examples

### Inventory operation contract

~~~text
Operation: TransferStack
Inputs: sourceContainerId, sourceSlot, destinationContainerId, destinationSlot, requestedCount
Preconditions: source exists, count positive, destination accepts item
Success: quantity moved atomically; source/destination invariants hold
Failure: no state changes; stable result code and reason
Events: InventoryChanged for affected containers after commit
~~~

This is an illustrative domain contract, not an engine API.

## Validation

- Every stored item resolves to a known item definition or a documented legacy placeholder.
- Counts are positive integers and never exceed stack limits.
- Unique instance IDs do not appear in more than one container/slot.
- Split/merge/move operations conserve quantity and preserve permitted metadata.
- Failed operations leave the entire inventory unchanged.
- Capacity, filters, equipment compatibility, and reserved slots behave as documented.
- Repeated randomized operations do not create negative counts, duplicates, or orphaned items.
- Save/load and multiplayer sync preserve identities and container ownership.
- UI updates only after confirmed domain changes and handles rejected operations.

## Gotchas

- **Items duplicate after a failed move** → source decrement and destination insert are separate writes → make the operation atomic.
- **Unique gear merges unexpectedly** → stack compatibility ignores instance metadata → require definition plus instance compatibility.
- **Hotbar points to the wrong item** → it stores unstable list indexes → use stable IDs or documented slot references.
- **Player data loses new item fields** → save schema is not versioned → add explicit migrations and defaulting.
- **Client shows an item before server confirmation** → optimistic UI is treated as final state → reconcile against authoritative response.
- **Shared item data changes for every player** → mutable instance state is stored in a shared definition object → separate immutable definitions from instances.

## Resources

- [Unity ScriptableObject](https://docs.unity3d.com/6000.0/Documentation/Manual/class-ScriptableObject.html) — shared data assets for item definitions.
- [Roblox data stores](https://create.roblox.com/docs/cloud-services/data-stores) — persistent data model, updates, and error handling.
- [Godot Resources](https://docs.godotengine.org/en/4.5/tutorials/scripting/resources.html) — reusable resource assets and shared-data considerations.
- [Unreal Engine Data Assets](https://dev.epicgames.com/documentation/en-us/unreal-engine/data-assets-in-unreal-engine) — archetype/configuration data for gameplay systems.
- [Three.js Object3D](https://threejs.org/docs/pages/Object3D.html) — scene-object hierarchy; use as a presentation layer, not inventory storage.

## Related skills

- [047 UI and HUD Engineering](../047-ui-and-hud-engineering/SKILL.md) owns visual inventory screens and interaction feedback.
- [049 Crafting and Recipe Systems](../049-crafting-and-recipe-systems/SKILL.md) owns recipe validation and ingredient/output transactions.
- [050 In-Game Economy Simulation](../050-in-game-economy-simulation/SKILL.md) owns currency/economy balance.
- [054 Save and Load Architecture](../054-save-and-load-architecture/SKILL.md) will own durable persistence and migrations when authored.

## Version notes

Last reviewed: 2026-12-26. Unity 6 ScriptableObject, Roblox DataStore, Godot 4.5 Resources, and Unreal Data Assets references were checked. Persistence and networking APIs are release/platform dependent. No inventory implementation was executed.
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