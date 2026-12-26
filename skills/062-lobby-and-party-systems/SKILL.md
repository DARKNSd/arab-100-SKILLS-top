---
name: 062-lobby-and-party-systems
description: Design party membership, invitations, ready checks, lobby state, host migration policy, and seamless handoff into a match.
---

# Lobby and Party Systems

Party and lobby coordination is distinct from matchmaking policy and in-game network authority.

## Outcome
Create a predictable pre-game social and coordination layer that keeps party membership, lobby state, player readiness, and match handoff consistent across reconnects and service failures.

## When to use
- Implement invite, join, leave, kick, promote, and disband flows.
- Build public/private lobbies, ready checks, team selection, map voting, and pre-match settings.
- Support parties that queue together or move between sessions.
- Handle host departure, leader changes, reconnect, and invitations while a match is starting.

### Not for

Do not use this skill for rating-based candidate selection (061), persistent world simulation (064), or live combat replication (059).

## Required inputs
- Party size, ownership/leader permissions, privacy modes, and invite policy.
- Lobby capacity, team slots, ready requirements, and start conditions.
- Whether the lobby is service-hosted, client-hosted, or server-hosted.
- Reconnect window, membership persistence, and host migration expectations.
- Cross-platform identity and presence constraints.
- Matchmaking and destination-session contracts.

## Workflow
1. Define separate Party, Lobby, Member, Invite, and MatchReservation entities.
2. Specify membership invariants: one active party per player unless explicitly supported; unique member identity; bounded capacity.
3. Define role permissions for leader, member, moderator, and service authority.
4. Model invitation states: created, delivered, accepted, declined, expired, revoked, and invalidated.
5. Make invite acceptance a server-side transaction that rechecks capacity, privacy, block rules, and current membership.
6. Define party lifecycle: create, join, leave, leader transfer, disband, queue, match-found, handoff, and return.
7. Keep lobby membership separate from party membership; a lobby can contain multiple parties or temporary solo members if the game allows it.
8. Implement ready state per member and invalidate readiness when a required setting changes.
9. Define start eligibility as a server-evaluated predicate over capacity, readiness, permissions, and valid reservations.
10. Lock mutable settings during match formation; reject late edits with a clear state response.
11. On match-found, collect acknowledgements from all required members within a bounded deadline.
12. If one member fails to acknowledge, apply the documented policy: cancel, remove that member, or preserve the party in queue.
13. Issue per-player short-lived join reservations and verify them at the destination server.
14. Handle reconnect by resolving canonical membership from the service, not by trusting cached client UI.
15. Test simultaneous invites, leave/start races, leader disconnect, and duplicate event delivery.

## Technical guidance
- Treat the service or authoritative host as the source of truth; client UI is a projection of lobby state.
- Use version numbers or sequence counters on lobby updates so stale messages cannot overwrite newer state.
- Use compare-and-swap or transactions for capacity checks and membership changes.
- Make invite acceptance and leader transfer idempotent.
- Do not use display names as stable identity keys; use provider account identifiers scoped to the correct environment.
- Keep presence/typing indicators ephemeral; do not persist them as membership truth.
- Roblox TeleportService can move players between places, but destination validation and reserved-server access still need server-side policy.
- Unity Lobby and Relay, Unreal Online Services, Godot multiplayer peers, and custom services differ in hosting and migration support; document the exact supported behavior.
- Avoid claiming seamless host migration unless state transfer, authority reassignment, and client recovery are implemented and tested.

## Examples
- A party leader selects a mode; all members receive the same versioned lobby update and stale votes are rejected.
- A member disconnects during ready check; the service marks the member disconnected and follows a defined grace period.
- A party enters matchmaking as a single candidate, then receives separate join reservations for each member.

## Validation
- Party capacity cannot be exceeded under simultaneous join attempts.
- Two concurrent leader-transfer requests resolve to one leader.
- An expired or revoked invitation cannot be accepted.
- Match start cannot proceed with stale ready states or expired reservations.
- Reconnect restores authoritative membership and correct permissions.
- Test duplicate, delayed, reordered, and missing lobby events.

## Gotchas
- A lobby and a party are not necessarily the same object.
- UI-only ready checks can be bypassed or become inconsistent.
- Host migration is not merely changing a leader field.
- Teleport success at the source does not prove that destination admission succeeded.
- Avoid leaking private lobby codes or invite tokens in logs and analytics.

## Resources
- Unity Lobby: https://docs.unity.com/ugs/en-us/manual/lobby/manual/introduction
- Unity Relay: https://docs.unity.com/ugs/en-us/manual/relay/manual/introduction
- Roblox TeleportService: https://create.roblox.com/docs/reference/engine/classes/TeleportService
- Unreal Online Services: https://dev.epicgames.com/documentation/en-us/unreal-engine/online-services-in-unreal-engine

## Related skills
- 058 Multiplayer Networking Architecture
- 061 Matchmaking and Session Allocation
- 063 Dedicated Server Operations
- 064 Persistent Online World Architecture

## Version notes
Lobby, party, and teleport features are provider-dependent. Verify platform limits, cross-play support, and current SDK status for the target release.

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