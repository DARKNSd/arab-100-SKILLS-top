---
name: 061-matchmaking-and-session-allocation
description: Design skill- and latency-aware matchmaking, queue lifecycle, party constraints, region selection, allocation, and fair cancellation.
---

# Matchmaking and Session Allocation

Matchmaking is the service that forms a suitable session; it is not the lobby UI, party membership system, or in-match replication layer.

## Outcome
Produce a matchmaking design that converts eligible players or parties into valid, balanced sessions while controlling wait time, connection quality, fairness, and capacity.

## When to use
- Build casual, ranked, cooperative, competitive, or asynchronous session queues.
- Match players by rating, skill band, latency, language, input pool, platform, or mode.
- Allocate a formed match to a listen server, peer host, or dedicated server.
- Diagnose long queues, repeated rematches, uneven teams, or failed allocations.

### Not for

Do not use this skill to implement party invites (062), lobby presentation (062), transport topology (058), or live state replication (059).

## Required inputs
- Game modes, party-size limits, team sizes, and cross-play rules.
- Player/party attributes allowed for matching and their trust level.
- Rating model, placement policy, uncertainty, and acceptable skill spread.
- Region list, latency measurement method, data residency constraints, and fallback policy.
- Queue capacity, expected concurrency, server fleet limits, and target wait-time objectives.
- Reconnect, dodge, timeout, penalty, and cancellation policies.

## Workflow
1. Define the match contract: mode, map pool, team composition, player count, region, build version, and required capabilities.
2. Normalize candidate records. A party is one indivisible candidate unless the mode explicitly permits splitting.
3. Validate eligibility before enqueue: account state, version compatibility, playlist access, party size, and platform restrictions.
4. Establish queue states: created, queued, searching, reserved, allocating, ready, joined, expired, cancelled, and failed.
5. Choose a matching policy. Start with hard constraints (mode, build, party integrity); then optimize soft constraints (rating gap, latency, wait).
6. Expand acceptable rating and latency windows gradually with queue age, using documented caps and no sudden unfair jumps.
7. Form teams with a deterministic, testable assignment objective; account for party cohesion and role requirements.
8. Select a region using measured round-trip latency and capacity, not geographic distance alone.
9. Reserve candidate entries atomically so two concurrent matchmakers cannot consume the same player.
10. Allocate the session only after a complete candidate set exists; use an idempotency key for allocation retries.
11. Issue short-lived join reservations, validate them at the destination, and expire unused reservations.
12. On failure, release all reservations, preserve valid queue age where policy allows, and return players to a recoverable state.
13. Emit structured events for queue wait, expansion, match formation, allocation, join, cancellation, and failure.
14. Replay recorded candidate sets offline to compare fairness, wait time, and utilization before changing policy.

## Technical guidance
- Separate the matchmaking decision engine from queue storage, fleet allocation, and player-facing status.
- Use server timestamps and monotonic elapsed-time calculations for queue deadlines.
- Partition queues by compatible mode/build/region where this reduces contention; avoid excessive fragmentation.
- Use leases or transactional claims with expiry for candidate reservation; never rely on an in-memory lock across service instances.
- Make match formation and allocation idempotent. Duplicate messages must not create duplicate matches or consume players twice.
- Track rating uncertainty and new-player placement; do not treat an uncalibrated rating as precise.
- Use Roblox MemoryStoreService queues/maps only with explicit TTL and recovery design; durable account/rating data belongs in persistent storage.
- Unity services, Godot multiplayer APIs, Unreal Online Services, and custom backends provide different matchmaking capabilities; verify provider support instead of assuming equivalent APIs.
- Keep privacy-sensitive attributes out of logs and do not expose hidden rating or anti-abuse signals to clients.

## Examples
- A four-player co-op queue keeps a three-person party together and searches for one compatible solo player.
- A ranked queue widens a bounded rating interval as wait time increases while keeping region latency under a hard threshold.
- A full server fleet delays allocation and reports queue status rather than creating a match with no joinable destination.

## Validation
- Concurrent matchmaker workers cannot reserve the same candidate twice.
- Party members are never split when party integrity is a hard constraint.
- Queue cancellation racing with match formation produces one valid terminal outcome.
- Allocation retries do not create duplicate server instances or duplicate join tokens.
- Simulate new players, population spikes, region loss, fleet exhaustion, and stale queue entries.
- Measure median and tail wait time, rating spread, latency distribution, cancellation, join success, and rematch rate.

## Gotchas
- Optimizing rating alone can create unacceptably long queues.
- Region selection based on country or physical distance can be worse than measured latency.
- A match can be formed successfully but fail during server allocation; track these as separate stages.
- Queue expansion must not silently violate hard rules such as build compatibility or age/platform policy.
- Do not trust client-submitted skill, latency, party membership, or eligibility claims.

## Resources
- Open Match documentation: https://open-match.dev/site/docs/
- Epic Online Services documentation: https://dev.epicgames.com/docs/epic-online-services
- Roblox MemoryStoreService: https://create.roblox.com/docs/cloud-services/memory-stores
- Unity Multiplayer Services: https://docs.unity.com/ugs/en-us/manual/mps-sdk/manual

## Related skills
- 058 Multiplayer Networking Architecture
- 059 State Replication and Synchronization
- 062 Lobby and Party Systems
- 063 Dedicated Server Operations
- 064 Persistent Online World Architecture

## Version notes
Provider SDK names, quotas, and product packaging change. Verify current platform documentation and region availability before committing to a provider-specific design.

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