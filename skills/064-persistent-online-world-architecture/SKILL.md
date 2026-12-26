---
name: 064-persistent-online-world-architecture
description: Architect long-lived shared worlds with durable state, partitioning, scheduled simulation, ownership leases, and recovery.
---

# Persistent Online World Architecture

Persistent-world services maintain continuity across sessions; they are not merely player save files or real-time replication.

## Outcome
Design a persistent online world whose authoritative state survives process restarts, supports concurrent players, and evolves safely when no player is connected.

## When to use
- Build shared worlds, survival servers, social hubs, economy worlds, or long-running simulation spaces.
- Persist structures, ownership, world events, resource regeneration, and scheduled state transitions.
- Partition large worlds into zones, cells, shards, or regions.
- Support server restarts, migrations, and recovery without duplicating world state.

### Not for

Do not use this skill for a single-player save file (054), transient match session (061–063), or moment-to-moment replication (059).

## Required inputs
- World entity types, ownership rules, durability requirements, and conflict policy.
- World scale, spatial partitioning, concurrent player distribution, and update frequency.
- Persistence backend, transaction/consistency guarantees, and retention policy.
- Offline simulation rules, time model, scheduled events, and catch-up limits.
- Zone ownership, server lease duration, migration and failover expectations.
- Abuse, rollback, moderation, and audit requirements.

## Workflow
1. Classify state by durability: durable world truth, derived/cache state, ephemeral session state, and analytics.
2. Define canonical identifiers and versioned schemas for every durable entity.
3. Specify invariants such as unique ownership, resource bounds, placement validity, and one active zone authority.
4. Partition the world using stable spatial or logical keys; avoid partitions that change identity whenever the map is rebalanced.
5. Assign each active partition an authority lease with expiry, fencing token, and heartbeat.
6. Require every write from a partition owner to carry the current fencing token so an expired owner cannot continue writing.
7. Define persistence boundaries: event log, periodic snapshots, transactional records, or a hybrid chosen from recovery and query needs.
8. Make critical state transitions atomic, especially ownership changes, resource consumption, crafting completion, and world-object destruction.
9. Store scheduled work as durable intent with an idempotency key and due time; do not rely solely on an in-memory timer.
10. Define offline-time semantics explicitly: pause, capped catch-up, deterministic simulation, or summarized elapsed-time processing.
11. Bound catch-up work so a long-offline world cannot create an unbounded restart spike.
12. On zone transfer, checkpoint state, revoke/fence the old owner, assign the new owner, then resume simulation.
13. Build snapshots with schema version, world epoch, partition ID, sequence, and checksum.
14. Recover by loading the newest valid snapshot and replaying later committed events in order.
15. Support schema migration with backups, staged rollout, compatibility windows, and rollback strategy.
16. Expose administrative repair tools with audit logs and least-privilege access.

## Technical guidance
- Separate authoritative durable state from client replicas and derived presentation.
- Prefer explicit consistency guarantees per data type; not every cosmetic counter needs a global transaction.
- Use transactions or conditional writes for unique ownership and contested resources.
- Use append-only events when auditability/replay is valuable; compact old history into verified snapshots.
- Apply backpressure and bounded write queues; never let storage latency silently stall the simulation thread.
- Use partition-local ordering and avoid pretending that independent shards share a free global total order.
- Use logical world time for simulation rules and wall-clock time only where real elapsed time is intended.
- Roblox DataStores and MemoryStores serve different durability/latency purposes; ephemeral MemoryStore entries must not become the only copy of permanent world truth.
- In custom cloud architectures, define region failover and data residency explicitly; multi-region writes require a conflict model.
- Keep offline catch-up deterministic where outcomes affect ownership, economy, or competition.

## Examples
- A resource node stores last-regeneration time and computes bounded catch-up when its zone activates.
- A zone lease expires; a new owner acquires a higher fencing token, preventing delayed writes from the previous server.
- A world event is scheduled durably and remains scheduled through a process restart.

## Validation
- Kill the active zone owner during writes and verify that only one new owner can commit.
- Replay the same scheduled job twice and prove that rewards or state transitions occur once.
- Restore from snapshot plus event log and compare the resulting canonical state hash.
- Test clock skew, storage timeout, partial migration, shard split/merge, and region failover.
- Measure persistence lag, recovery point, recovery time, partition contention, and offline catch-up cost.

## Gotchas
- A distributed lock without fencing can allow an expired owner to write late.
- Persisting every frame is expensive and usually unnecessary; persist meaningful state transitions.
- Wall-clock jumps can break timers and economy logic.
- Cross-shard transactions are costly; design ownership boundaries to minimize them.
- Never treat a cache eviction as a durable world deletion.

## Resources
- Roblox DataStoreService: https://create.roblox.com/docs/cloud-services/data-stores
- Roblox MemoryStoreService: https://create.roblox.com/docs/cloud-services/memory-stores
- Microsoft Azure architecture center: https://learn.microsoft.com/en-us/azure/architecture/
- Kubernetes StatefulSets: https://kubernetes.io/docs/concepts/workloads/controllers/statefulset/

## Related skills
- 054 Save and Load Architecture
- 058 Multiplayer Networking Architecture
- 059 State Replication and Synchronization
- 061 Matchmaking and Session Allocation
- 063 Dedicated Server Operations
- 065 Multiplayer Security and Trust Boundaries

## Version notes
Storage products, quotas, and consistency guarantees change. Validate exact backend semantics and test recovery with production-like data volumes.

## GameForge live tools

Native Agent Skill for Claude Code and Gemini CLI with local operations supplied by the shared MCP server.

### Available operations
- gameforge_inspect_project
- gameforge_read_project_file
- gameforge_create_new_file
- gameforge_validate_project
- gameforge_run_checks
- gameforge_git_status
- gameforge_audit_roblox_authority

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