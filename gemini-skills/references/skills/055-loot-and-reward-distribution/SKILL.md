---
name: 055-loot-and-reward-distribution
description: >
  Designs gameplay reward selection and delivery: fixed/weighted reward tables,
  conditional drops, guarantees, duplicate handling, pity-free deterministic
  alternatives, reward bundles, and grant validation. Use when enemies, objectives,
  exploration, or quests award items. Not for crafting outputs or economy pricing.
---

# Loot and Reward Distribution

## Outcome

Deliver a transparent, testable reward-selection system whose eligible outcomes, selection rules, quantity bounds, and grant semantics are documented. A reward must be granted exactly once and remain consistent with the player's eligibility and the source event.

This skill owns **which in-game reward is selected and why**, not item storage, recipe outputs, or currency pricing.

## When to use

- Enemies, bosses, exploration nodes, quests, milestones, or events grant gameplay rewards.
- Reward tables need weighted/fixed selection, conditional entries, guaranteed drops, or group bundles.
- Duplicate items need a documented conversion/skip rule.
- Reward pacing and expected distributions need analysis over large sample runs.
- Rewards appear twice, fail after selection, or differ between server and client.
- Designers need transparent reward tables and deterministic test seeds.

### Not for

- Item definitions, inventory slots, and stack operations: use [048 Inventory Architecture](../048-inventory-architecture/SKILL.md).
- Recipe ingredients and manufactured outputs: use [049 Crafting and Recipe Systems](../049-crafting-and-recipe-systems/SKILL.md).
- Currency balance, prices, and economy source/sink modeling: use [050 In-Game Economy Simulation](../050-in-game-economy-simulation/SKILL.md).
- Quest objective completion: use [052 Quest and Objective Frameworks](../052-quest-and-objective-frameworks/SKILL.md).

## Required inputs

- Reward source/event identity and eligibility conditions.
- Reward definitions, quantities, tags, rarity categories if used, and inventory grant API.
- Selection policy: fixed, weighted, guaranteed, conditional, or deterministic sequence.
- Duplicate handling and capacity/full-inventory overflow rules.
- Per-player/team ownership, cooldowns, event caps, and repeatability policy.
- Server authority, idempotency, persistence, and audit requirements.
- Target reward pacing, simulation scenarios, and any observed grant distribution.

## Workflow

1. Inventory reward sources and all code paths that can grant items/currency.
2. Define a stable reward table ID/version and a stable source-operation ID for each earning event.
3. Define eligibility before selection: player state, source completion, party rules, cooldowns, and account/session constraints.
4. Choose a selection algorithm whose outcome and limits are understandable and testable.
5. Validate table entries, weights/ranges, quantity limits, empty tables, and fallback outcomes.
6. Separate selection from grant execution. Produce a reward result first, then pass it to authoritative inventory/economy operations.
7. Define duplicate handling, full inventory, overflow, and partial bundle behavior before committing.
8. Make grant operations idempotent so event retries do not create duplicate items or currency.
9. Keep client animations and reward reveal UI cosmetic; the server/domain layer owns the result.
10. Add deterministic seeded tests for edge cases and statistical simulations for distribution expectations.
11. Compare expected and observed distributions over representative sample counts and player cohorts.
12. Version reward tables and document the migration/continuity policy for live events and existing players.

## Technical guidance

### Reward table design

- Prefer clear table schemas: table ID/version, eligible source, entries, condition, quantity bounds, selection mode, and fallback.
- Use fixed rewards for critical progression and completion guarantees when randomness would create a progression dead end.
- Weighted selection should normalize or validate weights and define behavior when all entries are ineligible.
- Define whether multiple entries can be selected, whether rolls are independent, and how quantity is determined.
- Keep eligibility conditions separate from weights. A 0-weight entry should not be used as an implicit lock.
- Avoid hidden table mutation during selection; resolve from an immutable versioned table snapshot.
- Document all gameplay drop outcomes and rates when randomness materially affects player expectations.
- Do not attach paid entry or real-money purchase requirements to randomized reward tables. Keep this specialty focused on gameplay-earned rewards.

### Determinism and fairness

- Accept a seed or deterministic source context in tests so a failure can be reproduced.
- For live authoritative grants, use a server-controlled random source appropriate to the platform; do not accept client-generated results.
- Keep random selection separate from cosmetic reveal timing. Animation must not change the selected outcome.
- Avoid unbounded consecutive rerolls and loops. Every selection path must terminate with a defined fallback.
- If duplicate protection or a guaranteed milestone is used, document the state it consumes and how it interacts with table versions.
- Do not imply that a sample test proves a probability distribution is correct; run statistical checks with tolerances and verify the algorithm separately.

### Grant integrity and multiplayer

- The reward source must emit one stable completion/operation ID.
- Store or deduplicate the granted operation ID so retrying a source event cannot repeat the payout.
- Resolve recipient set before selection: player, party, shared world, or eligible contributors.
- Define whether group rewards are identical for all or individually rolled; ensure eligibility rules are consistent.
- Validate inventory capacity or define mailbox/overflow behavior before finalizing a reward.
- Never let the client tell the server which reward it received. Clients request or display; the authority selects and grants.
- Emit reward UI events only after the grant result is confirmed.

### Engine integration

- **Unity:** store reward tables as validated data assets or serialized configuration and perform selection in a runtime service that calls inventory/economy operations.
- **Roblox Studio:** keep selection and grants on the server. Validate source completion and requests before granting; persist through the data layer with retry/idempotency.
- **Godot:** use Resources or structured data for tables and a single authoritative evaluator for reward selection.
- **Unreal Engine:** Data Tables/Data Assets can define reward entries; server-side gameplay code performs selection and grants.
- **Three.js:** keep reward tables in typed domain data and select/grant through the game server. Client rendering only presents confirmed results.

## Examples

### Reward table contract

~~~text
Table: ForestBossCompletion_v3
Trigger: authoritative boss completion operation ID
Eligibility: player participated and remains reward-eligible
Entries: fixed milestone reward + eligible bonus entries
Selection: documented weighted selection with bounded count
DuplicatePolicy: skip or convert through an explicit economy rule
Overflow: durable mailbox or retryable pending grant
GrantKey: sourceOperationId + recipientId + tableVersion
Audit: selected entry IDs and final grant result
~~~

This is an example schema, not a paid random-reward design or engine resource.

## Validation

- Every reward table has a unique ID/version and valid references.
- All weights/conditions/quantity bounds are valid and all-ineligible states have a fallback.
- Fixed progression rewards are not accidentally blocked by optional random selection.
- Deterministic seeds reproduce failing selection tests.
- Statistical simulations fall within a defined tolerance over an appropriate sample size.
- Duplicate/overflow rules preserve the documented total value and do not lose rewards.
- Repeated source events grant rewards exactly once.
- Clients cannot select, alter, or claim arbitrary reward IDs.
- Table updates preserve documented guarantees for players already eligible under an older version.

## Gotchas

- **No reward selected** → every entry is ineligible and there is no fallback → validate eligibility and define a safe outcome.
- **Reward duplicates after reconnect** → grant uses no source operation ID → persist an idempotency record.
- **Boss reward differs by client** → selection is performed independently on each peer → select once at authority and replicate the result.
- **Critical progression stalls** → essential item is behind an unconstrained random drop → use a deterministic or guaranteed progression grant.
- **Observed frequency differs from design** → weights are not normalized or filters apply after selection → test the exact selection pipeline.
- **Reward disappears with full inventory** → overflow behavior is undefined → reserve capacity or use durable pending delivery.

## Resources

- [Roblox client-server security](https://create.roblox.com/docs/scripting/security/client-server-boundary) — validate progression/reward requests and rate limits.
- [Roblox Data Stores](https://create.roblox.com/docs/cloud-services/data-stores) — durable reward and grant records.
- [Unity ScriptableObject](https://docs.unity3d.com/6000.0/Documentation/Manual/class-ScriptableObject.html) — reward table configuration assets.
- [Godot 4.5 Resources](https://docs.godotengine.org/en/4.5/tutorials/scripting/resources.html) — reusable reward data.
- [Unreal Engine Data Tables](https://dev.epicgames.com/documentation/en-us/unreal-engine/data-driven-gameplay-elements-in-unreal-engine) — data-driven reward definitions.

## Related skills

- [048 Inventory Architecture](../048-inventory-architecture/SKILL.md) owns item insertion and storage invariants.
- [050 In-Game Economy Simulation](../050-in-game-economy-simulation/SKILL.md) owns currency balance and economic impact.
- [049 Crafting and Recipe Systems](../049-crafting-and-recipe-systems/SKILL.md) owns crafted outputs.
- [052 Quest and Objective Frameworks](../052-quest-and-objective-frameworks/SKILL.md) owns completion events that may trigger rewards.

## Version notes

Last reviewed: 2026-12-26. Roblox security/DataStore, Unity 6 data assets, Godot 4.5 Resources, and current Unreal Data Table references were checked. Random reward policies are game-specific and should remain transparent, gameplay-earned, and independently testable. No reward system was executed.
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