---
name: 063-dedicated-server-operations
description: Build headless game servers with controlled startup, health checks, capacity, graceful shutdown, deployment, and fleet lifecycle.
---

# Dedicated Server Operations

Dedicated-server operations own process and fleet reliability, not game matchmaking policy or replication algorithms.

## Outcome
Deliver a repeatable operational model for authoritative game-server processes: build, launch, admit players, report health, drain traffic, recover, and shut down without losing critical state.

## When to use
- Run headless authoritative servers in containers, VMs, orchestration platforms, or managed game-server fleets.
- Define server startup contracts, readiness, liveness, capacity, and graceful termination.
- Roll out server builds, rotate fleets, drain sessions, and recover crashed instances.
- Investigate server CPU, memory, tick time, network, or capacity problems.

### Not for

Do not use this skill to design matchmaking quality (061), lobby UX (062), or gameplay replication semantics (059).

## Required inputs
- Engine, target OS/architecture, server build pipeline, and runtime dependencies.
- Expected players per process, simulation tick target, memory/CPU budgets, and network limits.
- Hosting provider, regions, autoscaling policy, and deployment strategy.
- Session admission contract, health reporting endpoint, and server identity scheme.
- Shutdown deadline, save/flush requirements, reconnect policy, and crash recovery behavior.
- Secrets, telemetry, log retention, and access-control requirements.

## Workflow
1. Separate server-only code and assets from client presentation; ensure the build can run without a display or graphics device.
2. Produce immutable, versioned server artifacts with build ID, commit, engine version, configuration schema, and content hash.
3. Define startup phases: process boot, config load, dependency connection, world initialization, health registration, and ready-for-admission.
4. Expose distinct liveness and readiness signals. A live process may not yet be safe to receive players.
5. Define admission capacity from measured resource headroom, not a hard-coded player count alone.
6. Register server identity and session assignment with a trusted control plane.
7. Validate every join reservation and build/content compatibility before admitting a player.
8. Track server lifecycle states: provisioning, starting, ready, active, draining, terminating, stopped, and unhealthy.
9. Implement graceful drain: stop new joins, notify connected clients, allow a bounded reconnect/save window, persist required state, then exit.
10. Define forced-shutdown behavior when the grace period expires; never wait indefinitely on a broken dependency.
11. Use health probes that test meaningful progress, such as simulation tick advancement and backend connectivity.
12. Capture structured logs, metrics, crash dumps where permitted, and per-session correlation IDs.
13. Roll out gradually by region or fleet slice; compare error rate, startup time, tick health, and player impact.
14. Test process termination, node loss, network partition, storage timeout, and full fleet capacity.
15. Document operator runbooks for rollback, draining, stuck servers, and incident communication.

## Technical guidance
- Keep secrets out of command lines, crash dumps, client payloads, and source control.
- Use environment/config injection with schema validation and safe defaults; fail closed for missing security-critical values.
- Pin runtime and native library versions; test the exact production image.
- Use container resource requests/limits and observe actual peak memory, not only idle usage.
- Ensure logs are bounded and rotated; avoid synchronous high-volume disk writes in the simulation loop.
- Use a monotonic clock for tick duration and deadlines.
- Make shutdown hooks idempotent; a second termination signal must not corrupt state.
- Unity Dedicated Server builds, Unreal dedicated server targets, Godot headless mode, and Roblox managed server instances have different lifecycle controls. Verify engine-specific packaging and provider capabilities.
- Do not assume a local headless run proves production networking, firewall, NAT, or orchestration behavior.
- Keep fleet control-plane credentials separate from game-session credentials.

## Examples
- A rolling deployment marks old instances draining, stops new admissions, and lets active sessions finish or migrate under a defined policy.
- A server that has stopped advancing simulation ticks becomes unhealthy even if its process responds to a basic HTTP probe.
- A crash loop is quarantined from matchmaking until the artifact or configuration is corrected.

## Validation
- Cold-start and warm-start timing meet documented service objectives.
- Readiness is not reported before world and required dependencies are initialized.
- A draining server rejects new joins but preserves valid active sessions during the grace period.
- Forced termination completes within the platform deadline.
- Load tests establish safe player capacity and headroom at peak tick load.
- Simulate region outage, fleet exhaustion, backend latency, and process crash.

## Gotchas
- A process can be alive but deadlocked or no longer simulating.
- Overly aggressive autoscaling can churn active sessions and increase cost.
- Graceful shutdown is ineffective if the orchestrator kills the process before its grace window.
- Server and client builds must agree on protocol/content compatibility.
- Never use player count alone as a proxy for server health.

## Resources
- Unity Dedicated Server: https://docs.unity.com/ugs/en-us/manual/game-server-hosting/manual/concepts/dedicated-server
- Unreal dedicated servers: https://dev.epicgames.com/documentation/en-us/unreal-engine/setting-up-dedicated-servers-in-unreal-engine
- Godot headless mode: https://docs.godotengine.org/en/stable/tutorials/editor/command_line_tutorial.html
- Kubernetes probes: https://kubernetes.io/docs/concepts/configuration/liveness-readiness-startup-probes/

## Related skills
- 058 Multiplayer Networking Architecture
- 061 Matchmaking and Session Allocation
- 062 Lobby and Party Systems
- 064 Persistent Online World Architecture
- 067 Game Audio Architecture

## Version notes
Dedicated-server packaging and hosting products evolve independently. Confirm current engine licensing, platform support, and provider region availability.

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