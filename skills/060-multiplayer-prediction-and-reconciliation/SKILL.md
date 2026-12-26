---
name: 060-multiplayer-prediction-and-reconciliation
description: >
  Designs latency-hiding simulation for networked games: client prediction,
  input sequencing, authoritative correction, replay, smoothing, and remote
  interpolation. Use when local actions feel delayed or remote motion is visibly
  discontinuous. Not for network topology or general state replication architecture.
---

# Multiplayer Prediction and Reconciliation

## Outcome

Deliver a bounded prediction model in which local input feels responsive while the authoritative server remains the source of truth. Corrections must converge without unbounded drift, repeated actions, visible snapping, or divergence between predicted and confirmed state.

This skill owns **how clients simulate ahead and recover from authoritative corrections**, not transport selection or general replicated-state ownership.

## When to use

- Local movement or interaction feels delayed because every action waits for a server round trip.
- The client predicts an action but server correction causes visible snapping or repeated effects.
- Remote characters move in discrete jumps because snapshots arrive at irregular intervals.
- Inputs are lost, replayed, processed out of order, or acknowledged incorrectly.
- Client and server simulations diverge because their rules, time steps, or inputs differ.
- A game needs a deliberate decision about which actions are safe to predict and which must wait for authority.

### Not for

- Client/server topology, transport, and trust boundaries: use [058 Multiplayer Networking Architecture](../058-multiplayer-networking-architecture/SKILL.md).
- General entity snapshots, deltas, identity, and relevancy: use [059 State Replication and Synchronization](../059-state-replication-and-synchronization/SKILL.md).
- Character controller physics in a local-only game: use [003 Character Controller Engineering](../003-character-controller-engineering/SKILL.md).
- Durable save consistency: use [054 Save and Load Architecture](../054-save-and-load-architecture/SKILL.md).

## Required inputs

- Authoritative simulation owner and exact client/server movement or action rules.
- Input sampling rate, simulation tick rate, snapshot cadence, and timestamp/sequence format.
- RTT, jitter, packet loss, expected frame rate, and target platform constraints.
- State required for deterministic or repeatable replay: position, velocity, movement mode, timers, and relevant inputs.
- Prediction scope: local movement, simple interactions, cooldown display, or other explicitly selected actions.
- Correction tolerances, smoothing policy, and behavior for large discrepancies.
- Existing captures/logs showing prediction drift, input duplication, or remote interpolation artifacts.

## Workflow

1. Identify the exact locally controlled actions whose latency is perceptible and safe to predict.
2. Keep server authority unchanged; prediction is a temporary client estimate, not permission to commit valuable state.
3. Define a fixed simulation tick or documented time-step policy shared by client and server.
4. Assign monotonically increasing input sequence IDs and record the input data required for replay.
5. Maintain a bounded client history of unacknowledged inputs and the states needed to restore/replay them.
6. Apply local prediction immediately for eligible actions while sending the same input intent to the authority.
7. Have the server process inputs under its own validation and return authoritative state plus the last processed input sequence.
8. On correction, restore authoritative state, discard acknowledged inputs, and replay remaining inputs in order.
9. Measure correction magnitude. Use direct correction for large errors and bounded smoothing for small visual errors.
10. For remote entities, buffer timestamped snapshots and interpolate between known states rather than predicting with local input.
11. Define extrapolation limits for missing snapshots and return to interpolation as soon as valid data arrives.
12. Prevent predicted cosmetic events from being committed twice when the authoritative result arrives.
13. Test latency, jitter, packet loss, out-of-order delivery, frame-rate variation, teleports, respawns, and mode changes.
14. Instrument prediction error, correction frequency/magnitude, input age, history depth, and remote interpolation delay.

## Technical guidance

### Prediction scope and authority

- Predict only actions where a temporary local estimate is acceptable. Do not predict ownership transfers, currency changes, inventory grants, quest completion, or other valuable state as committed truth.
- The server independently validates and applies the same intent. Client prediction never bypasses permissions, collision rules, cooldowns, or resource checks.
- Keep prediction-specific presentation separate from authoritative side effects. A predicted animation/effect may be shown locally, but the reward/world mutation waits for confirmation.
- Document simulation differences that make replay unsafe: random state, moving platforms, physics contact order, timers, and external events.
- Prefer deterministic or sufficiently repeatable simulation for the predicted subset. Where perfect determinism is impossible, define correction tolerance and fallback.
- Keep prediction enabled per action/category so features can be disabled independently during debugging.

### Input history and acknowledgement

- Every input has an increasing sequence/tick identifier, timestamp or tick, and bounded payload.
- Server responses identify the last input processed, not merely the last packet received.
- Keep a finite input/state history sized for the maximum supported correction window.
- If an acknowledgement falls outside retained history, request/rebuild a fresh baseline instead of replaying incomplete data.
- Process inputs in defined order and discard duplicates.
- Include all replay-relevant state; omitting a mode flag or timer can cause divergence even when position is restored.
- Reset history at explicit discontinuities such as respawn, teleport, possession change, or simulation mode switch.

### Correction and smoothing

- Separate simulation correction from visual smoothing. Correct the internal predicted state promptly, then optionally smooth the rendered transform.
- Small errors can be eased over a short bounded interval; large errors may require immediate correction to prevent collision or gameplay divergence.
- Never smooth authoritative collision state in a way that allows the rendered entity to pass through blocking geometry.
- Avoid repeatedly smoothing already-smoothed data; use a stable correction offset that decays toward zero.
- Record correction magnitude and frequency. Persistent large corrections indicate mismatched simulation, not a need for longer smoothing.
- Reset correction offsets after teleports, respawns, scene changes, or ownership transfers.

### Remote interpolation

- Remote entities have no local input history, so buffer timestamped snapshots and interpolate between samples.
- Choose interpolation delay based on jitter and snapshot cadence; more delay improves continuity but increases visual latency.
- Extrapolation should be short and bounded. Do not extrapolate indefinitely using stale velocity.
- Handle spawn/despawn, teleports, animation-mode changes, and discontinuous server corrections as explicit interpolation resets.
- Keep animation presentation aligned with the interpolated pose without using cosmetic smoothing as replicated truth.

### Engine integration

- **Unity:** Netcode for GameObjects offers client anticipation concepts, but anticipation is not a complete built-in rollback/replay prediction framework. Confirm package capabilities and implement the required input history/correction layer deliberately.
- **Roblox Studio:** use client responsiveness for local presentation while server validates gameplay outcomes. RemoteEvents communicate intent/results; do not treat client CFrame or predicted state as authoritative.
- **Godot:** high-level multiplayer/RPCs provide communication primitives, not a universal prediction/reconciliation policy. Build a bounded input/history model around the project's authoritative simulation.
- **Unreal Engine:** character movement has engine-supported network prediction paths; custom actors/systems need their own saved-move/state strategy and must respect server authority.
- **Three.js:** prediction/interpolation are application-level simulation features. Keep the server model authoritative and make render smoothing a separate transform layer.

## Examples

### Reconciliation cycle

~~~text
Client input n:
  store input n
  simulate local predicted state
  send input n to authority

Server:
  validate input n
  simulate authoritative state
  acknowledge last processed input sequence
  send authoritative state snapshot

Client receives snapshot:
  restore authoritative state
  discard inputs <= acknowledged sequence
  replay remaining inputs in order
  update visual correction offset within configured bounds
~~~

This is a conceptual flow, not engine API code.

## Validation

- Local input response is immediate for the explicitly predicted action set.
- Server remains authoritative and rejects invalid or impossible input.
- Acknowledgement sequences are monotonic and duplicate inputs do not apply twice.
- Reconciliation converges under realistic RTT, jitter, and packet loss.
- History remains bounded and can recover from an acknowledgement older than retained history.
- Large corrections do not create invalid collision state or indefinite visual drift.
- Remote interpolation remains smooth during normal snapshot cadence and recovers after missing samples.
- Teleport/respawn/ownership changes reset prediction and interpolation history.
- Predicted presentation effects are not duplicated by server confirmation.
- Measure average/max correction, input age, buffer depth, and frame cost across target devices.

## Gotchas

- **Player snaps back repeatedly** → client/server simulation rules or time steps differ → compare the exact replay inputs and state.
- **Correction gets worse over time** → input acknowledgement/history boundary is wrong → track sequence numbers and replay only unacknowledged inputs.
- **Predicted reward duplicates** → cosmetic prediction triggers authoritative grant too → separate presentation from domain commit.
- **Remote movement stutters** → snapshots are rendered immediately on arrival → add a timestamped interpolation buffer.
- **Character slides after teleport** → old prediction/correction history remains → reset history and smoothing offsets on discontinuity.
- **Smoothing hides persistent drift** → correction magnitude is never diagnosed → log error and fix simulation mismatch first.

## Resources

- [Godot 4.5 high-level multiplayer](https://docs.godotengine.org/en/4.5/tutorials/networking/high_level_multiplayer.html) — RPC/peer primitives; prediction policy is application-specific.
- [Roblox remote events](https://create.roblox.com/docs/scripting/events/remote) — request/result messaging between client and server.
- [Roblox client-server security](https://create.roblox.com/docs/scripting/security/client-server-boundary) — authoritative validation of client intent.
- [Unreal Engine networking overview](https://dev.epicgames.com/documentation/en-us/unreal-engine/networking-and-multiplayer-in-unreal-engine) — authoritative client-server model and movement networking.
- [Unity Netcode NetworkObject](https://docs-multiplayer.unity3d.com/netcode/current/basics/networkobject/) — identity/ownership foundations; inspect anticipation/prediction capability in the pinned NGO package.

## Related skills

- [058 Multiplayer Networking Architecture](../058-multiplayer-networking-architecture/SKILL.md) owns topology and transport.
- [059 State Replication and Synchronization](../059-state-replication-and-synchronization/SKILL.md) owns state baselines, deltas, and relevancy.
- [003 Character Controller Engineering](../003-character-controller-engineering/SKILL.md) owns local movement physics.
- [066 Multiplayer Observability](../066-multiplayer-observability/SKILL.md) will own broader network telemetry when authored.

## Version notes

Last reviewed: 2026-12-26. Godot 4.5 and Unreal networking references were checked; Roblox remote/security references were checked. Unity NGO capabilities are package-specific, and anticipation must not be described as full rollback prediction. No prediction simulation or network condition test was run.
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