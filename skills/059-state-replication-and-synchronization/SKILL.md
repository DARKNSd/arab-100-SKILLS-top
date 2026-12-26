---
name: 059-state-replication-and-synchronization
description: >
  Designs authoritative state distribution: network identities, snapshots, deltas,
  serialization, relevancy, update cadence, ordering, late-join baselines, and
  convergence. Use when connected players see different world/object state or
  replication bandwidth is excessive. Not for transport architecture or client
  prediction/reconciliation.
---

# State Replication and Synchronization

## Outcome

Deliver a replication model that distributes authoritative game state to relevant peers with bounded bandwidth and deterministic application rules. Late join, packet loss, reordering, object lifecycle, and schema changes must have explicit handling.

This skill owns **what state is replicated, to whom, and how peers converge**, not which transport is used or how local prediction is corrected.

## When to use

- Players see different ownership, item placement, doors, pickups, building pieces, world events, or shared object state.
- Networked objects appear twice, fail to despawn, or retain stale values after updates.
- Full-state broadcasts cause bandwidth spikes or large initial joins.
- A game needs snapshot/delta strategy, relevancy filtering, or per-field replication frequency.
- Late joiners need a consistent world baseline.
- State serialization changes across client/server versions.

### Not for

- Session topology, transport, authentication, and message contracts: use [058 Multiplayer Networking Architecture](../058-multiplayer-networking-architecture/SKILL.md).
- Client-side movement prediction, correction, and interpolation: use [060 Multiplayer Prediction and Reconciliation](../060-multiplayer-prediction-and-reconciliation/SKILL.md).
- Durable saves and schema migrations across sessions: use [054 Save and Load Architecture](../054-save-and-load-architecture/SKILL.md).
- Gameplay authority and domain invariants: consult the owning gameplay/inventory/world skill.

## Required inputs

- Authoritative owner of each field/entity and current state mutation flow.
- Network entity identity scheme and object spawn/despawn lifecycle.
- State fields, serialization sizes, update rates, relevance/distance rules, and recipient groups.
- Baseline snapshot requirements, delta dependencies, sequence numbers, and acknowledgement strategy.
- Late-join, reconnect, packet loss/reordering, and server migration assumptions.
- Target player count, network budget, and observed desynchronization/traffic captures.

## Workflow

1. List replicated entities and fields. Mark each as authoritative, derived, cosmetic, owner-only, team-visible, or public.
2. Give each network entity a stable network identity independent from local scene instance IDs.
3. Define spawn, initial state, updates, ownership changes, and despawn as one lifecycle.
4. Choose full snapshot, delta, event, or hybrid delivery for each state category.
5. Define serialization schema, field versions, quantization, and invalid/default handling.
6. Add monotonically increasing sequence/revision identifiers to state batches or entity updates.
7. Define a baseline snapshot process for initial join and resynchronization.
8. Apply relevancy/interest management by owner, team, region, distance, or gameplay visibility.
9. Set update cadence by semantic importance; avoid sending static fields every frame.
10. Separate durable state changes from transient presentation events such as sounds or particles.
11. Handle missing/reordered updates with sequence checks, buffering, or full-baseline recovery.
12. Ensure despawn/ownership transfers invalidate obsolete state and local references.
13. Instrument bytes/entity, update frequency, stale-state age, dropped updates, and resync events.
14. Test many entities, join-in-progress, owner change, packet loss/reordering, and schema mismatch.

## Technical guidance

### State ownership and identity

- Every replicated field needs one authority. Avoid multiple peers writing the same authoritative property.
- Network identity must survive local object recreation and distinguish different entities with the same prefab/type.
- Separate durable identity, network session identity, and local scene instance identity.
- Replicate only fields needed by a recipient. Private inventory/quest/account data should not be broadcast to every peer.
- Derived values should usually be computed locally from authoritative inputs unless consistency requires transmitting them.
- Define how ownership transfer changes who may submit commands versus who remains authoritative.

### Snapshots, deltas, and events

- A snapshot is a consistent view at a sequence/revision. Document whether it covers the whole world, a region, or selected entities.
- A delta depends on a known base revision. If the receiver lacks that base, request or await a new baseline instead of applying an invalid patch.
- Events describe transient occurrences; state snapshots describe current truth. Do not rely on a one-time event to represent a persistent door-open or item-owned state.
- Batch small updates when overhead dominates, but keep batch size bounded.
- Use quantization for values where precision requirements allow it; document error bounds and units.
- Compress only after profiling and ensure decompression/validation is bounded.
- Reliable delivery is not a substitute for idempotent state application.

### Relevancy and update cadence

- Apply per-field rates: critical state, movement samples, slow-changing state, and cosmetic state have different needs.
- Use interest management so clients receive only relevant entities and fields.
- Relevancy transitions need an initial state/baseline; a newly relevant object cannot begin with an arbitrary delta.
- Keep a minimum refresh/heartbeat policy for important state that could otherwise remain stale.
- Prioritize gameplay-critical state over decorative updates when bandwidth is constrained.
- Avoid synchronized bursts by staggering low-priority update work.

### Ordering, lifecycle, and resynchronization

- Include entity generation/version so delayed messages from a destroyed/recreated object cannot mutate the new instance.
- Reject stale revisions and duplicates; make state application idempotent.
- Despawn must remove or invalidate all references, subscriptions, and cached interpolation/replication state.
- Ownership transfers should include a revision boundary and explicit authority change.
- A resync request should be bounded and rate-limited. Prefer a scoped baseline when the whole world is unnecessary.
- Handle late join by delivering a coherent baseline and only then applying post-baseline updates.

### Engine integration

- **Unity:** Netcode for GameObjects uses NetworkObject identity and supports replicated variables/RPC mechanisms. Choose NetworkVariables for ongoing state where appropriate and RPCs for discrete events; verify installed NGO version.
- **Roblox Studio:** RemoteEvents are messages, not automatic arbitrary property replication. Use server-owned Instances/properties where appropriate and explicit validated remotes for custom state; keep payloads bounded.
- **Godot:** MultiplayerSynchronizer replicates configured supported properties from the multiplayer authority, while MultiplayerSpawner handles authority-driven node spawning. Configure visibility and spawn paths deliberately. Do not expect Object/Resource properties or peer-local instance IDs/RIDs to synchronize; send stable identifiers and resolve local resources on each peer.
- **Unreal Engine:** replicated Actor properties, ownership, relevancy, and RPCs work together. Use the engine's replication facilities and inspect dormancy/relevancy behavior before building custom duplication.
- **Three.js:** no built-in network replication exists. Implement network IDs, snapshots/deltas, lifecycle, and client state application in the application/network layer.

## Examples

### Replication record

~~~text
Entity: WorldDoor_Entity42
Authority: server
Identity: netId + generation
Fields: openState, lockState, revision
Recipients: players in relevant region
Initial: full state on relevance entry
Updates: delta on committed state change
Transient: sound/particle cue after update acknowledgement
Recovery: request fresh entity baseline on revision gap
~~~

This is a design record, not an engine API.

## Validation

- Each replicated field has one authority, visibility policy, and update cadence.
- Network IDs do not collide and generation protects reused identifiers.
- Spawn/update/despawn order is correct under delay and reordering.
- Deltas apply only to the expected base revision; gaps trigger safe recovery.
- Late joiners receive a coherent baseline before incremental updates.
- Irrelevant/private state is not sent to unauthorized peers.
- State converges after packet loss, reconnect, ownership changes, and resync.
- Bandwidth per entity/client and update frequency stay within documented budgets.
- Test static, low-frequency, high-frequency, and bursty entity categories separately.

## Gotchas

- **Door state differs after reconnect** → a transient event was used as persistent truth → replicate the current state and baseline.
- **Old update changes a newly spawned entity** → network ID is reused without generation/revision → reject stale generations.
- **Late join misses an earlier change** → baseline and deltas have no ordering boundary → sequence the baseline and queue later updates.
- **Bandwidth rises with map size** → every entity broadcasts to every client → add relevancy and recipient filtering.
- **Privacy leak** → private state is included in shared snapshot → split visibility classes and validate recipient policy.
- **Entity remains as ghost after despawn** → local references/subscriptions survive lifecycle end → centralize teardown and generation invalidation.

## Resources

- [Unity Netcode NetworkObject](https://docs-multiplayer.unity3d.com/netcode/current/basics/networkobject/) — network identity and ownership.
- [Unity Netcode NetworkVariables](https://docs-multiplayer.unity3d.com/netcode/current/basics/networkvariable/) — ongoing replicated state.
- [Roblox remote events](https://create.roblox.com/docs/scripting/events/remote) — explicit message-based state updates.
- [Godot 4.5 MultiplayerSynchronizer](https://docs.godotengine.org/en/4.5/classes/class_multiplayersynchronizer.html) — configured property replication.
- [Godot 4.5 MultiplayerSpawner](https://docs.godotengine.org/en/4.5/classes/class_multiplayerspawner.html) — authority-driven spawn/despawn.
- [Unreal Engine 5.9 networking overview](https://dev.epicgames.com/documentation/unreal-engine/networking-and-multiplayer-in-unreal-engine?application_version=5.9) — replicated actor state and relevancy foundations.

## Related skills

- [058 Multiplayer Networking Architecture](../058-multiplayer-networking-architecture/SKILL.md) owns topology and transport.
- [060 Multiplayer Prediction and Reconciliation](../060-multiplayer-prediction-and-reconciliation/SKILL.md) owns prediction/correction for responsive simulation.
- [054 Save and Load Architecture](../054-save-and-load-architecture/SKILL.md) owns cross-session persistence.
- [064 Persistent Online-World Backend](../064-persistent-online-world-backend/SKILL.md) will own persistent shared-world service data when authored.

## Version notes

Last reviewed: 2026-12-26. Godot 4.5 MultiplayerSynchronizer/Spawner and Unreal 5.9 networking references were checked. Unity NGO paths are package-versioned; verify current package docs. No multiplayer session or packet-loss test was run.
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