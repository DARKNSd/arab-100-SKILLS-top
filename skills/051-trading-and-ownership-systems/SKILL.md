---
name: 051-trading-and-ownership-systems
description: >
  Designs player-to-player exchange and ownership transfer: offers, trade sessions,
  item reservation, escrow, confirmation, commit, cancellation, audit history, and
  recovery. Use when players exchange owned game items or shared assets. Not for
  item storage internals, economy balance, or UI presentation.
---

# Trading and Ownership Systems

## Outcome

Deliver an authoritative exchange workflow that transfers ownership exactly once, preserves item identity, and leaves both sides unchanged when a trade fails. A completed trade must be auditable and recoverable after disconnects, retries, or server interruption.

This skill owns **the transaction between owners**, not the inventory data structure or currency balance model.

## When to use

- Players exchange items, unique collectibles, pets, cosmetics, or ownership-bound objects.
- Trade offers need item reservation, revision tracking, mutual confirmation, or cancellation.
- Bugs cause duplicated items, missing items, stale offers, or one-sided transfers.
- Trading needs restrictions such as binding, cooldowns, account eligibility, or item categories.
- A server must recover an in-progress trade after a participant disconnects or a session ends.
- Shared world assets or guild storage need controlled ownership changes.

### Not for

- Item definitions, stacks, containers, and slot operations: use [048 Inventory Architecture](../048-inventory-architecture/SKILL.md).
- Currency grants, price curves, and economic balance: use [050 In-Game Economy Simulation](../050-in-game-economy-simulation/SKILL.md).
- Trade window layout and drag/drop presentation: use [047 UI and HUD Engineering](../047-ui-and-hud-engineering/SKILL.md).
- Real-money purchases or monetization policy: use [098 Game Monetization Design](../098-game-monetization-design/SKILL.md) when authored.

## Required inputs

- Owner identity model, item/instance identity, and inventory transaction API.
- Tradable/bound/locked item rules and any item-specific restrictions.
- Trade lifecycle, session timeout, confirmation requirements, and cancellation rules.
- Currency inclusion policy and authoritative balance/transfer operations.
- Multiplayer authority, retry behavior, disconnect handling, and persistence guarantees.
- Audit, dispute/recovery, and administrative review requirements.
- Reproducible examples of duplication, loss, stale confirmation, or invalid ownership.

## Workflow

1. Inspect ownership and inventory mutation paths. Identify every system that can transfer or destroy an item.
2. Define stable trade-session ID, participants, lifecycle state, revision number, and expiry.
3. Validate participants and eligibility on the authoritative server before creating a session.
4. Define which item properties make an item tradable, and reject unknown or inconsistent item state.
5. Reserve offered items so they cannot be spent, equipped, dropped, consumed, listed, or offered elsewhere.
6. Represent each offer as a versioned snapshot. Any change increments the revision and invalidates both previous confirmations.
7. Require each participant to review and confirm the same final revision, not merely a button press on an earlier offer.
8. At commit, lock affected inventories in a stable order and revalidate ownership, reservation, restrictions, and destination capacity.
9. Execute the exchange atomically using inventory transactions or a durable escrow/ledger protocol.
10. Mark the trade committed exactly once and emit domain events only after durable success.
11. On cancellation, expiry, disconnect, or invalid state, release reservations and restore the pre-trade state.
12. Write audit records with session ID, participants, item instance IDs, revision, result, and reason codes.
13. Test duplicated requests, simultaneous trades, retries, disconnects, server restart, and full destination containers.

## Technical guidance

### Ownership and reservation

- Ownership must be explicit and authoritative. A client-provided owner ID is a request field, never proof of ownership.
- Use immutable instance IDs for unique items and stable definition IDs for item types.
- Reservation is a temporary lock with owner, session ID, expiry, and recovery policy.
- A reserved item cannot be mutated by other gameplay systems. Define a single inventory service rule that checks reservation before every mutation.
- Revalidate tradability at commit; an item can become invalid after an offer is first created.
- Prevent the same instance ID from appearing in multiple active offers or containers.
- Decide whether bound, quest-critical, equipped, rented, temporary, or restricted items can be traded.

### Confirmation and revision control

- Each offer update increments a monotonic revision.
- Confirmation records participant ID, confirmed revision, and timestamp/sequence.
- Any offer change clears all confirmations. A participant must confirm the exact final offer.
- Add a short final review state if the game requires explicit confirmation of both sides after the final edit.
- Server-side validation must re-check the final revision; a stale UI confirmation cannot commit.
- Use idempotency keys so retrying a commit request cannot transfer items twice.

### Atomic exchange and recovery

- Prefer one atomic transaction when the inventory system can lock and update both sides together.
- If the storage backend cannot atomically modify both owners, use a durable transaction record with explicit prepare, escrow, commit, and recovery states.
- Never delete the source item before the system has a durable representation of what it owes the recipient.
- Define compensation behavior for every pre-commit failure. Post-commit recovery must not reverse a completed trade automatically without an audited policy.
- Use a stable lock ordering to avoid deadlocks when two inventories are involved.
- Do not keep an in-memory lock forever; expire leases and recover orphaned reservations.
- Write the authoritative trade outcome before sending success UI or broadcast events.

### Engine integration

- **Unity:** keep trade rules in a server/domain service and call inventory operations through a stable API. Network ownership or client UI state is not proof of item ownership.
- **Roblox Studio:** validate every RemoteEvent request on the server, including ownership, distance/eligibility, item IDs, numeric values, and request rate. Use durable server-side data operations for critical transfers.
- **Godot:** use the multiplayer authority and peer identity to validate requests. RPCs should request operations; the authoritative peer performs the transfer and replicates the resulting state.
- **Unreal Engine:** use authoritative server logic and replicated results. RPC execution depends on actor ownership; do not confuse RPC routing with permission to trade.
- **Three.js:** keep ownership and transaction state in the server/domain layer. Browser scene objects and local UI are projections of confirmed server state.

## Examples

### Trade state contract

~~~text
TradeSession
Identity: tradeId, participantA, participantB
State: Created > Offering > Review > Committing > Committed
         or Cancelled / Expired / RecoveryRequired
Revision: monotonic offer revision
Reservations: itemInstanceId -> tradeId
Confirmations: participantId -> confirmedRevision
Commit: atomic ownership transfer with idempotency key
Audit: final offer, result, timestamps, and reason codes
~~~

This is a domain contract, not an engine API.

## Validation

- An item instance is owned by exactly one owner/container at a time.
- A reserved item cannot be consumed, equipped, dropped, or placed into another trade.
- Any offer modification invalidates earlier confirmations.
- A commit succeeds only when both participants confirm the same final revision.
- Repeated commit requests produce one ownership transfer and one durable result.
- Every failure before commit leaves both inventories unchanged and releases reservations.
- Disconnect and server-restart tests recover or cancel every in-progress session deterministically.
- Audit records are sufficient to explain which item moved, between whom, and why.
- Stress tests cover simultaneous requests and competing trades without deadlock or duplication.

## Gotchas

- **Item changes after confirmation** → confirmation references no offer revision → bind confirmation to the exact revision and invalidate on edit.
- **Item appears in two trades** → reservation is only a UI flag → enforce reservation inside every authoritative inventory mutation.
- **One player loses items when the other disconnects** → exchange has no atomic commit/escrow boundary → add durable prepare/commit and recovery.
- **Retry duplicates the exchange** → commit is not idempotent → store and return the original result for the trade ID.
- **Trade succeeds with fabricated item ID** → server trusts client inventory data → resolve ownership and item eligibility from server state.
- **Trade locks never clear** → reservation expiry/recovery is missing → add lease expiry and orphan-session cleanup.

## Resources

- [Roblox remote events and callbacks](https://create.roblox.com/docs/scripting/events/remote) — client/server messaging and delivery behavior.
- [Roblox client-server security](https://create.roblox.com/docs/scripting/security/client-server-boundary) — validate ownership, permissions, values, and request frequency.
- [Roblox Data Stores](https://create.roblox.com/docs/cloud-services/data-stores) — durable state update considerations for ownership records.
- [Godot 4.5 high-level multiplayer](https://docs.godotengine.org/en/4.5/tutorials/networking/high_level_multiplayer.html) — peer authority and RPC concepts.
- [Unreal Engine 5.9 RPCs](https://dev.epicgames.com/documentation/unreal-engine/remote-procedure-calls-in-unreal-engine?application_version=5.9) — RPC routing and actor ownership considerations.

## Related skills

- [048 Inventory Architecture](../048-inventory-architecture/SKILL.md) owns storage, item identity, stacks, and atomic inventory operations.
- [050 In-Game Economy Simulation](../050-in-game-economy-simulation/SKILL.md) owns currency design and balance.
- [047 UI and HUD Engineering](../047-ui-and-hud-engineering/SKILL.md) owns trade window presentation.
- [059 State Replication and Synchronization](../059-state-replication-and-synchronization/SKILL.md) will own replication of confirmed trade/world state when authored.

## Version notes

Last reviewed: 2026-12-26. Roblox remote/security and Godot 4.5 multiplayer documentation were checked. Exact server transaction guarantees depend on the project's storage backend. No live trading system was executed.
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