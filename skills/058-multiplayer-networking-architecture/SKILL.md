---
name: 058-multiplayer-networking-architecture
description: >
  Designs multiplayer topology and network boundaries: client/server authority,
  dedicated/listen-host models, transport selection, session lifecycle, message
  contracts, trust boundaries, and failure handling. Use when a game is becoming
  multiplayer or its networking foundation needs redesign. Not for state replication
  algorithms or prediction/reconciliation.
---

# Multiplayer Networking Architecture

## Outcome

Deliver a multiplayer architecture that defines who owns each game decision, how peers connect, which messages cross the network boundary, and how sessions recover from latency/disconnects. The design must be secure, observable, scalable to the target player count, and testable under adverse network conditions.

This skill owns **the networking system boundary and topology**, not the detailed replication format or client movement prediction.

## When to use

- A single-player game is becoming co-op, competitive, or persistent multiplayer.
- The project must choose dedicated server, listen host, peer-to-peer, or managed service topology.
- Network responsibilities are scattered across gameplay scripts and no clear authority exists.
- RPCs/remotes carry inconsistent or oversized payloads.
- Join/leave, reconnect, host migration, timeout, or session cleanup is unreliable.
- A project needs to define trust boundaries, protocol versioning, or transport fallback.

### Not for

- Snapshot/delta replication, relevancy, and object-state convergence: use [059 State Replication and Synchronization](../059-state-replication-and-synchronization/SKILL.md).
- Client-side prediction, rollback, interpolation, and correction: use [060 Multiplayer Prediction and Reconciliation](../060-multiplayer-prediction-and-reconciliation/SKILL.md).
- Match selection and server allocation: use [061 Matchmaking and Session Allocation](../061-matchmaking-and-session-allocation/SKILL.md) when authored.
- Session UI and party-ready state: use [062 Lobby and Party Systems](../062-lobby-and-party-systems/SKILL.md) when authored.

## Required inputs

- Game type, player count, session duration, target regions/platforms, and latency tolerance.
- Gameplay authority requirements and consequences of client/server disagreement.
- Transport candidates, platform networking restrictions, relay/NAT traversal needs, and hosting model.
- Current game state owners, message/event list, payload sizes, and update frequencies.
- Authentication/session identity, permissions, abuse controls, and protocol compatibility requirements.
- Join-in-progress, late join, reconnect, host loss, and graceful shutdown requirements.
- Deployment/hosting assumptions, observability, and expected operating budget.

## Workflow

1. Identify the game's networked entities, player actions, shared state, and persistent state.
2. Classify each decision as client presentation, client prediction, server-authoritative gameplay, or durable backend operation.
3. Choose topology based on fairness, latency, cost, platform support, cheat resistance, and operational complexity.
4. Define session lifecycle: create, authenticate, join, load, ready, play, reconnect, leave, timeout, and shutdown.
5. Define peer identity and ownership. Authentication identity, connection ID, player ID, and in-world object ID are distinct.
6. Choose transport and reliability classes based on message semantics, not convenience.
7. Define versioned message contracts with type, payload limit, frequency, authority, validation, and failure response.
8. Establish trust boundaries. Clients submit intent; authoritative logic validates permissions and current world state.
9. Separate reliable state-changing commands from high-frequency transient presentation updates.
10. Define server-side rate limits, payload validation, replay protection, and resource quotas.
11. Plan late-join baseline delivery, disconnect cleanup, reconnect token policy, and session recovery.
12. Define protocol compatibility and how clients with unsupported versions are rejected or upgraded.
13. Instrument RTT, packet loss, jitter, message rate, bandwidth, server tick, and disconnect reasons.
14. Test multiple clients with simulated latency, loss, reordering, reconnect, and malicious/malformed requests.

## Technical guidance

### Topology and authority

- A dedicated authoritative server is easier to secure and operate consistently, but requires hosting and server lifecycle management.
- Listen-host models reduce hosting complexity but make the host a trust/availability dependency. Document host advantage and host loss behavior.
- Peer-to-peer requires explicit trust, NAT, and conflict-resolution decisions; do not assume it is automatically cheaper or fairer.
- Keep authoritative rules on the server for inventory, currency, ownership, progression, world mutation, and other valuable state.
- Clients should send bounded intent requests, not arbitrary state replacements.
- A connection ID is not a permanent player identity. Reconnect and account identity must be mapped explicitly.
- Define ownership for player-controlled entities separately from authority over the shared world.

### Transport and message classes

- Select reliable delivery for infrequent state-changing commands that must be acknowledged or ordered.
- Select unreliable/sequenced delivery for replaceable frequent samples where a newer update supersedes an older one.
- Separate channels or message classes so large/slow traffic does not block time-sensitive updates.
- Define maximum payload size, batching, compression, and fragmentation policy.
- Do not send complete world state for every tiny change. Prefer focused message contracts and a replication owner.
- Keep protocol semantics independent from a specific transport so testing and future migration remain possible.

### Session lifecycle and resilience

- Every connection has explicit states and timeouts. Avoid sessions that remain half-connected indefinitely.
- Join-in-progress must provide a baseline snapshot before incremental updates are applied.
- Reconnect must reconcile player identity and durable state with current session/world state.
- Host/server shutdown must stop accepting work, finish or cancel pending operations safely, and release session resources.
- Do not promise lossless host migration unless state transfer and authority transfer are designed and tested.
- Treat timeouts as normal lifecycle events and give the UI stable, recoverable error reasons.

### Security and operations

- Validate every client request for identity, permissions, range, current state, schema, numeric bounds, and rate.
- Never trust client-provided price, reward amount, item ownership, cooldown completion, or world coordinates without authoritative checks.
- Reject NaN, infinity, oversized strings/arrays, unknown enum values, and invalid object references.
- Use server-side rate limiting and idempotency for commands that mutate valuable state.
- Do not broadcast unvalidated client messages to all other peers.
- Keep secrets, signing keys, and privileged credentials out of clients.
- Instrument both successful and rejected operations without logging sensitive user data.

### Engine integration

- **Unity:** Netcode for GameObjects provides NetworkObject, RPC, and NetworkVariable concepts; Unity Transport is a separate transport layer. Pin package versions and design around the selected Unity networking stack.
- **Roblox Studio:** RemoteEvents and RemoteFunctions cross client/server boundaries. The server must validate all gameplay-changing requests and own critical state.
- **Godot:** SceneTree MultiplayerAPI provides high-level multiplayer facilities over supported MultiplayerPeer implementations such as ENet and WebSocket/WebRTC peers. Choose protocol and topology based on platform constraints.
- **Unreal Engine:** built-in networking uses a client-server model with actor ownership, replicated properties, and RPCs. Design around server authority and owning-connection rules.
- **Three.js:** Three.js is a renderer, not a multiplayer stack. Select a transport/backend and keep game session authority in application/server code.

## Examples

### Message contract

~~~text
Message: RequestInteract
Direction: client -> authority
Payload: targetNetId, interactionOptionId, inputSequence
Limit: fixed small payload
Validation: connected player, target exists, distance/permission/state valid
Effect: server executes interaction once and emits confirmed result
Retry: operation ID deduplicated
Failure: typed reason; no partial world mutation
~~~

This is a protocol example, not an engine serialization format.

## Validation

- Every important game field has one declared authority and mutation owner.
- Clients cannot directly set currency, ownership, inventory, progression, or shared-world truth.
- Every message has version, size, direction, rate, validation, and delivery semantics.
- Malformed, duplicate, replayed, and over-rate requests are rejected safely.
- Session states handle connect, join, timeout, disconnect, reconnect, and shutdown.
- Late join receives a consistent baseline before incremental changes.
- Test player-count target under representative RTT, jitter, packet loss, and bandwidth limits.
- Observe server CPU/tick, memory, per-client bandwidth, and message rates.
- Document platform/transport limitations and any untested hosting assumptions.

## Gotchas

- **Clients disagree on valuable state** → authority is implicit or split → assign a single authoritative owner and validate commands.
- **Large messages stall other gameplay updates** → payload classes share one queue → separate channels/classes and cap payloads.
- **Reconnect duplicates actions** → requests have no operation identity → use idempotency keys and server-side result records.
- **Late join shows incomplete world** → deltas arrive before baseline → gate incremental application until baseline is installed.
- **A client can trigger arbitrary mutations** → remote accepts client-selected object/action without validation → use allowlisted commands and server checks.
- **Host migration loses progress** → authority transfer was assumed rather than implemented → define snapshot transfer or explicitly require rejoin.

## Resources

- [Roblox remote events and callbacks](https://create.roblox.com/docs/scripting/events/remote) — remote types and client/server message flow.
- [Roblox client-server security](https://create.roblox.com/docs/scripting/security/client-server-boundary) — input validation, permission checks, and rate limiting.
- [Godot 4.5 high-level multiplayer](https://docs.godotengine.org/en/4.5/tutorials/networking/high_level_multiplayer.html) — MultiplayerAPI, peers, RPCs, channels, and topology notes.
- [Unreal Engine 5.9 RPCs](https://dev.epicgames.com/documentation/unreal-engine/remote-procedure-calls-in-unreal-engine?application_version=5.9) — RPC routing and ownership.
- [Unreal Engine networking overview](https://dev.epicgames.com/documentation/en-us/unreal-engine/networking-and-multiplayer-in-unreal-engine) — replication and client/server foundations.
- [Unity Netcode for GameObjects](https://docs-multiplayer.unity3d.com/netcode/current/basics/networkobject/) — NetworkObject identity and ownership; verify package version.

## Related skills

- [059 State Replication and Synchronization](../059-state-replication-and-synchronization/SKILL.md) owns state delivery and convergence.
- [060 Multiplayer Prediction and Reconciliation](../060-multiplayer-prediction-and-reconciliation/SKILL.md) owns latency-hiding simulation and correction.
- [063 Dedicated Server Engineering](../063-dedicated-server-engineering/SKILL.md) will own headless server lifecycle when authored.
- [066 Multiplayer Observability](../066-multiplayer-observability/SKILL.md) will own broader multiplayer telemetry when authored.

## Version notes

Last reviewed: 2026-12-26. Godot 4.5 multiplayer, Roblox remotes/security, and Unreal Engine 5.9 RPC references were checked. Unity NGO documentation is package-versioned and must match the installed package. No live network topology or load test was run.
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