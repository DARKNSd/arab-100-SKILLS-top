---
name: 065-multiplayer-security-and-trust-boundaries
description: Threat-model multiplayer clients and services, validate untrusted requests, protect authority, and prevent replay, duplication, and abuse.
---

# Multiplayer Security and Trust Boundaries

This skill focuses on defensive game-service design and validation, not offensive exploitation or bypass instructions.

## Outcome
Establish clear trust boundaries and defensive controls so clients can request gameplay actions without becoming authoritative over protected state, economy, identity, or match outcomes.

## When to use
- Design client/server validation for movement, combat, inventory, trading, rewards, and progression.
- Review remotes, RPCs, WebSocket messages, session tokens, and backend endpoints.
- Prevent duplicate grants, replayed actions, forged ownership claims, and invalid state transitions.
- Build rate limits, audit trails, moderation hooks, and incident response.

### Not for

Do not use this skill for matchmaking fairness policy (061), generic network topology (058), or security testing against systems without authorization.

## Required inputs
- Threat model, player roles, trust boundaries, and protected assets.
- Server-authoritative state and client-predicted state inventory.
- Message schemas, authentication/session lifecycle, and permission rules.
- Economy/reward invariants, idempotency requirements, and abuse cases.
- Rate-limit budgets, logging policy, privacy requirements, and incident owner.
- Platform-specific security constraints and allowed testing environment.

## Workflow
1. Draw the trust-boundary diagram: client, game server, identity provider, matchmaking, persistence, admin tools, and analytics.
2. Classify each field as client-controlled, server-derived, provider-verified, or secret.
3. Inventory every externally callable action and the state it can mutate.
4. Define an authorization rule per action: actor, target, ownership, role, range, cooldown, phase, and allowed transition.
5. Validate types, ranges, lengths, enum values, identifiers, and object existence at the receiving authority.
6. Recompute critical outcomes server-side. Treat client damage, currency, inventory, position, hit claims, and reward amounts as suggestions at most.
7. Use server-side spatial and temporal checks appropriate to the game; account for latency without accepting impossible state jumps.
8. Add idempotency keys or unique transaction records for purchase, reward, trade, crafting, and claim operations.
9. Use short-lived scoped session credentials; rotate/revoke them on logout, account change, or suspected compromise.
10. Apply rate limits by account, session, action, and relevant shared resource; avoid one global limit that punishes unrelated players.
11. Prevent replay by binding sensitive requests to session, nonce/sequence, expiry, and one-time transaction state.
12. Protect admin operations with server-side role checks, audit logs, and explicit separation from ordinary player remotes.
13. Return minimal error details to clients; keep diagnostic context in protected logs.
14. Add anomaly detection for impossible frequency, repeated invalid transitions, resource farming, and suspicious transaction patterns.
15. Define response actions proportionately: reject, throttle, invalidate session, flag for review, or escalate under moderation policy.
16. Test defenses in an isolated environment with synthetic accounts and documented authorization.

## Technical guidance
- Never trust a client merely because the request came through an authenticated connection.
- Authentication answers who is connected; authorization answers whether that identity may perform this action now.
- Server authority must cover the final state mutation, not only the initial request validation.
- Use allowlisted message schemas and reject unknown or oversized fields.
- Avoid exposing internal object references, secrets, admin flags, or raw database identifiers unnecessarily.
- Use constant-time comparison for secret tokens where relevant and rely on established cryptographic libraries rather than custom cryptography.
- Keep logs useful but privacy-minimal; redact tokens, personal data, and sensitive payloads.
- Roblox RemoteEvents and RemoteFunctions are communication mechanisms, not permission systems; validate every argument and action on the server.
- Unity Netcode RPCs, Unreal RPC validation/ownership, and custom socket messages also require explicit server-side authorization.
- Never use obfuscation as a substitute for authority checks or secure storage.

## Examples
- A client requests a purchase; the server checks balance, item availability, price version, and transaction id before committing the debit and grant.
- A client reports a hit; the server evaluates weapon state, allowed timing, target eligibility, and game rules before applying damage.
- A player repeats a reward request after a timeout; the idempotency record returns the original outcome rather than granting twice.

## Validation
- Every state-changing remote has an owner, schema, permission predicate, and rate-limit policy.
- Forged currency, damage, ownership, and reward fields cannot directly mutate server state.
- Duplicate and reordered requests do not duplicate transactions.
- Expired/revoked credentials cannot perform protected actions.
- Admin-only operations reject ordinary players even if they invoke the same transport.
- Run authorized negative tests, fuzz input schemas, and review logs for accidental secret exposure.

## Gotchas
- Client-side checks improve UX but do not secure server state.
- A valid player can still send invalid or abusive requests.
- Rate limits need fairness and burst handling; overly broad throttles can become denial-of-service vectors.
- Logging entire payloads can leak credentials and personal data.
- A server-authoritative design still needs validation of server-side business logic and storage transactions.

## Resources
- OWASP Cheat Sheet Series: https://cheatsheetseries.owasp.org/
- OWASP API Security: https://owasp.org/www-project-api-security/
- Roblox security tactics: https://create.roblox.com/docs/scripting/security/security-tactics
- Unity Netcode for GameObjects: https://docs-multiplayer.unity3d.com/netcode/current/about/

## Related skills
- 051 Trading and Ownership Systems
- 054 Save and Load Architecture
- 058 Multiplayer Networking Architecture
- 059 State Replication and Synchronization
- 061 Matchmaking and Session Allocation
- 064 Persistent Online World Architecture

## Version notes
Platform security guidance and networking APIs evolve. Review current official documentation and keep all testing authorized and isolated.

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