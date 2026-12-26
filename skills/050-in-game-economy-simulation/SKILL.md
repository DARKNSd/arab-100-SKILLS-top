---
name: 050-in-game-economy-simulation
description: >
  Models and balances game economies: currencies, reward sources, sinks, prices,
  progression costs, exchange rules, inflation, reward pacing, and economy telemetry.
  Use when player wealth, item prices, progression affordability, or reward flows
  become unstable. Not for inventory implementation, player trading transactions,
  or real-money monetization policy.
---

# In-Game Economy Simulation

## Outcome

Deliver a measurable game-economy model with explicit currencies, sources, sinks, price rules, progression costs, and balancing targets. Changes must be supported by scenario simulations and telemetry definitions rather than isolated intuition.

This skill owns economy rules and balance, not inventory storage or player-to-player transaction infrastructure.

## When to use

- Players accumulate currency faster than meaningful uses consume it.
- Progression costs become trivial for experienced players or unreachable for new players.
- Reward pacing, item prices, upgrade costs, or recurring expenses need balancing.
- Multiple currencies or exchange rates create unintended loops or dominant strategies.
- A new source/sink, event reward, daily bonus, or progression tier changes economic flow.
- Telemetry shows currency concentration, inflation, stalled purchases, or hoarding.

### Not for

- Item/stack/container storage: use [048 Inventory Architecture](../048-inventory-architecture/SKILL.md).
- Recipe ingredient/output execution: use [049 Crafting and Recipe Systems](../049-crafting-and-recipe-systems/SKILL.md).
- Player-to-player trade and ownership transfer: use [051 Trading and Ownership Systems](../051-trading-and-ownership-systems/SKILL.md) when authored.
- Storefronts, pricing disclosure, and real-money monetization: use [098 Game Monetization Design](../098-game-monetization-design/SKILL.md) when authored.

## Required inputs

- Currency definitions, starting balances, caps, precision, and allowed conversion rules.
- All reward sources, purchase/sink categories, progression costs, and item price tables.
- Expected player cohorts, session frequency, progression duration, and target economy lifetime.
- Event schedules, catch-up mechanics, bonuses, refunds, and reward multipliers.
- Telemetry available for balances, grants, spending, failed purchases, and progression.
- Known exploits, abnormal balance changes, and reproducible economy scenarios.

## Workflow

1. Inventory all currencies and every code/data path that grants, removes, converts, or reserves them.
2. Draw a source/sink map and identify loops, duplicated rewards, free conversions, and uncapped growth paths.
3. Define economy goals in measurable terms: time to afford, expected balance bands, purchase frequency, and progression pacing.
4. Segment scenarios by player behavior and progression stage; do not tune only for an average player.
5. Build a spreadsheet/script simulation using representative earning and spending distributions.
6. Calculate net flow over short, medium, and long windows; inspect balance distribution, not only total currency.
7. Adjust sources, sinks, costs, and availability one category at a time with recorded before/after assumptions.
8. Check early-game affordability, late-game saturation, event rewards, returning players, and low-activity players.
9. Ensure grant/spend operations are auditable, bounded, and validated by the authoritative game layer.
10. Add telemetry for grants, spends, balance changes, price exposure, purchase conversion, and failure reason.
11. Run regression scenarios against existing player states before deploying new economy values.
12. Document a rollback plan and the cohorts most likely to be affected.

## Technical guidance

### Currency and flow model

- Define each currency's purpose, source classes, sink classes, cap, precision, and conversion policy.
- Prefer currencies with distinct gameplay roles; currencies that buy exactly the same things may add complexity without meaningful choice.
- Classify sources as repeatable, timed, skill-based, progression-based, event-based, or one-time.
- Classify sinks as consumable, permanent upgrade, repair/maintenance, convenience, cosmetic, or progression unlock.
- Track gross grants, gross spending, net change, and balance distribution separately.
- Avoid unbounded positive feedback loops where currency buys power that increases earning rate without a balancing sink or progression limit.
- Use integer minor units or fixed-point representation where currency rounding could create inconsistencies.

### Pricing and progression

- Price items using expected utility, progression access, replacement frequency, and intended time-to-afford—not rarity labels alone.
- Establish reference prices and relative price bands so new content does not drift arbitrarily.
- Model upgrades as a curve and inspect marginal benefit against marginal cost.
- Keep catch-up rewards and new-player assistance distinct from repeatable farming sources.
- Use price floors/ceilings only when their purpose and player-facing behavior are clear.
- Avoid tuning from a single highly active player or a single average-session estimate.
- Make limited-time event rewards fit the long-term source/sink model after the event ends.

### Simulation and analytics

- Use scenario simulation to compare cohorts: low activity, typical activity, high activity, and progression-focused play.
- Track percentiles of balance and time-to-afford; averages can hide wealthy outliers and struggling groups.
- Simulate repeated actions and long-horizon accumulation to detect runaway production.
- Separate intended reward from granted reward so duplicate or failed operations can be detected.
- Track economy changes with version identifiers and annotate live events that alter flow.
- Do not interpret correlation between play time and spending as proof of causation.
- Use player-respecting balance targets: avoid manipulative pressure, opaque penalties, or intentionally confusing price presentation.

### Integrity and operational controls

- Every grant/spend has a reason code, amount, source reference, and authoritative owner.
- Reject negative amounts and unknown currencies. Enforce caps and explicit overflow behavior.
- Make repeated requests idempotent where network retries could duplicate grants/spends.
- Keep admin/test grants distinguishable from normal gameplay.
- Audit balance adjustments and provide rollback/reconciliation procedures.
- Coordinate player trade systems with the trading owner; do not invent transfer rules in the economy layer.

### Engine integration

- **Unity:** define economy catalogs/configuration as data assets or validated tables; keep balance calculations in a domain service rather than UI components.
- **Roblox Studio:** validate grants and spending on the server. Persist player balances using the supported data-store workflow and handle retry, throttling, and failed writes explicitly.
- **Godot:** store balance definitions in Resources or project data and maintain runtime player state separately. Use typed values and explicit serialization.
- **Unreal Engine:** use Data Assets/Data Tables for economy definitions and an authoritative gameplay subsystem/component for applying grants and costs.
- **Three.js:** keep economy state in typed application/domain models and server APIs; the renderer only displays confirmed balances and prices.

## Examples

### Economy change record

~~~text
Change: Introduce Tier2Workbench
Currency: Coins
Source impact: no new recurring grant
Sink impact: one purchase plus optional recipe fees
Target: typical player can afford after defined progression window
Scenarios: low / typical / high activity
Metrics: balance percentiles, time-to-afford, spend rate, failed purchases
Rollback: restore previous price table version
~~~

This is a balancing record example, not a universal economy configuration.

## Validation

- Every currency has documented sources, sinks, cap, precision, and conversion rules.
- No unintended unlimited source/sink loop or duplicated reward path exists.
- Scenario simulation covers low, typical, and high activity across early/mid/late progression.
- Time-to-afford and balance distributions fall within documented target bands.
- Price changes do not make critical progression inaccessible or trivial for intended cohorts.
- Event rewards do not create permanent uncontrolled currency inflation.
- Grant/spend operations reject invalid values, are auditable, and handle retries safely.
- Telemetry distinguishes earned, spent, converted, refunded, test-granted, and adjusted currency.
- Compare simulation estimates against observed play data after release; label assumptions clearly.

## Gotchas

- **Everyone becomes wealthy quickly** → repeatable sources exceed meaningful sinks → model long-horizon net flow and adjust sources/sinks.
- **New players cannot afford progression** → cost curve assumes veteran income → segment cohorts and add an explicit catch-up policy.
- **An event permanently inflates balances** → rewards were balanced only for event duration → simulate post-event economy and recurring use.
- **Average balance looks healthy but many players are broke** → distribution is skewed → inspect percentiles and cohort slices.
- **Currency appears/disappears after reconnect** → persistence/retry path is not auditable → add reason-coded operations and reconciliation.
- **A purchase succeeds twice after lag** → requests are not idempotent → use authoritative transaction IDs and deduplication.

## Resources

- [Unity ScriptableObject](https://docs.unity3d.com/6000.0/Documentation/Manual/class-ScriptableObject.html) — reusable economy configuration assets.
- [Roblox data stores](https://create.roblox.com/docs/cloud-services/data-stores) — persistent player balance storage and update workflows.
- [Godot Resources](https://docs.godotengine.org/en/4.5/tutorials/scripting/resources.html) — reusable configuration data.
- [Unreal Engine Data Assets](https://dev.epicgames.com/documentation/en-us/unreal-engine/data-assets-in-unreal-engine) — economy definition data.
- [Unreal data-driven gameplay](https://dev.epicgames.com/documentation/en-us/unreal-engine/data-driven-gameplay-elements-in-unreal-engine) — data table and data-driven patterns.

## Related skills

- [048 Inventory Architecture](../048-inventory-architecture/SKILL.md) owns item/container state.
- [049 Crafting and Recipe Systems](../049-crafting-and-recipe-systems/SKILL.md) owns recipe execution and outputs.
- [051 Trading and Ownership Systems](../051-trading-and-ownership-systems/SKILL.md) will own player exchange transaction rules when authored.
- [098 Game Monetization Design](../098-game-monetization-design/SKILL.md) will own real-money monetization policy when authored.
- [092 Game Analytics and Telemetry](../092-game-analytics-and-telemetry/SKILL.md) will own broader analytics architecture when authored.

## Version notes

Last reviewed: 2026-12-26. Unity 6, Roblox DataStore, Godot 4.5, and Unreal data-asset references were checked. Economy balance targets are game-specific and must be tested with project data. No live economy or player data was accessed.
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