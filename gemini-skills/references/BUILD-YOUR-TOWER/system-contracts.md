# BUILD YOUR TOWER — System Contracts

## State ownership
The server owns tower identity, owner ID, placed-piece records, inventory, currency, upgrade state, offline claims, and durable saves. The client sends intent only and renders confirmed state.

## Suggested subsystem contracts
- TowerService: tower ownership, placement rules, limits, upgrades, and authoritative tower state.
- InventoryService: item definitions, owned items, consume/refund, and atomic transfer.
- EconomyService: ledger, prices, rewards, spending, transaction IDs, and duplicate prevention.
- SaveService: versioned snapshots, migration, asynchronous writes, retries, and recovery.
- ReplicationService: join snapshot, deltas, event ordering, and observer convergence.
- UI: presentation and player intent; never creates currency, inventory, or ownership.

## State-changing request requirements
Every request uses an allowlisted action, authenticated player identity, validated types/ranges, ownership/permission checks, cooldown/rate limits, and an idempotency identifier where retries are possible. The server commits once and publishes the accepted result or a structured rejection.

## Offline progression
If present, calculate elapsed time on trusted server logic, clamp implausible values, cap eligible duration, use a versioned rate, and record claim IDs so retries cannot pay twice. Never trust client-supplied duration or reward totals.

## Visual synchronization
Replicate accepted structure and gameplay outcomes. Tower height, piece placement, upgrade effects, failure feedback, and important animations must agree for the owner and observers, including late joiners.
