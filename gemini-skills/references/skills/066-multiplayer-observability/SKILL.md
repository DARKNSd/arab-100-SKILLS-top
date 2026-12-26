---
name: 066-multiplayer-observability
description: Instrument multiplayer sessions with correlated logs, metrics, traces, network-quality indicators, and actionable diagnostics.
---

# Multiplayer Observability

## Outcome
Provide privacy-aware telemetry that detects, localizes, and explains multiplayer failures across clients, servers, matchmaking, persistence, and network services.

## When to use
- Diagnose disconnects, rubber-banding, server stalls, failed joins, and desynchronization.
- Define reliability objectives for join time, tick health, packet delivery, and recovery.
- Correlate a player-visible issue with the responsible service and build.
### Not for

Do not use this skill to define matchmaking policy, server lifecycle, or advertising analytics.

## Required inputs
- Service topology and session lifecycle.
- Critical player journeys and reliability objectives.
- Logging, metrics, tracing stack, retention limits, and privacy policy.
- Clock behavior, correlation-ID strategy, event volume, and telemetry budget.
- Incident severity definitions and operational ownership.

## Workflow
1. Map the journey from login through lobby, matchmaking, allocation, join, simulation, persistence, and disconnect.
2. Assign scoped correlation IDs to session, party, match, server process, and request; prefer pseudonymous telemetry IDs.
3. Define bounded event schemas containing timestamp, build, region, service, outcome, and reason code.
4. Separate counters, gauges, histograms, structured logs, traces, and sampled diagnostics.
5. Instrument milestones: queue entered, match found, join requested/accepted, first state received, reconnect, and leave.
6. Instrument server health: tick duration/overruns, active players, CPU, memory, network bytes, send queue depth, and storage latency.
7. Instrument network quality: RTT, jitter, packet loss where measurable, snapshot age, correction frequency, and disconnect reason.
8. Record authoritative transitions with compact reason codes; do not log full gameplay payloads.
9. Propagate trace context across service boundaries and asynchronous jobs where supported.
10. Build dashboards around player outcomes and dependencies, not only machine utilization.
11. Alert on sustained symptoms and error-budget burn; avoid alerting on every transient spike.
12. Sample high-volume success paths while retaining counts and critical failure classes.
13. Ensure gameplay continues if analytics or telemetry export is unavailable.
14. Write runbooks with diagnostic order, owner, mitigation, rollback, and communication steps.
15. Validate instrumentation with synthetic sessions and controlled test-environment fault injection.

## Technical guidance
- Use histograms for latency distributions; averages hide tail behavior.
- Keep high-cardinality IDs out of metric labels; place them in protected trace/log fields.
- Use monotonic durations locally; do not assume client wall clocks are authoritative.
- Distinguish client-reported values from server-verified measurements.
- Redact tokens, chat contents, personal data, and sensitive account fields.
- Apply retention/deletion policy; collect only data needed for reliability.
- Use OpenTelemetry trace context and semantic conventions where supported.
- Roblox analytics, Unity services, Unreal Insights, and custom telemetry have different scopes; verify what each actually captures.
- Use bounded asynchronous exporters so telemetry cannot block the simulation loop.

## Examples
- Join success drops in one region; traces show allocation succeeded but destination admission timed out.
- Rubber-banding correlates with server tick overruns and outbound queue growth.
- A disconnect spike is isolated to one build after deployment.

## Validation
- Each critical journey has start, success, failure, and duration measurements.
- One session can be traced across client, matchmaking, allocation, and server.
- Sampling preserves meaningful counts and metric cardinality remains bounded.
- Exporter failure does not stall gameplay.
- Alerts have owners and actionable runbooks; sensitive fields are redacted.

## Gotchas
- Client clocks may be wrong or manipulated.
- Average tick rate hides periodic long stalls.
- Logging every packet can overwhelm storage and expose player data.
- Correlation IDs must not become permanent cross-service tracking identifiers.
- Alerts without mitigation paths create noise.

## Resources
- OpenTelemetry: https://opentelemetry.io/docs/
- Unreal Insights: https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-insights-in-unreal-engine
- Unity Profiler: https://docs.unity3d.com/Manual/Profiler.html
- Roblox analytics: https://create.roblox.com/docs/production/analytics

## Related skills
- 058 Multiplayer Networking Architecture
- 061 Matchmaking and Session Allocation
- 063 Dedicated Server Operations
- 064 Persistent Online World Architecture
- 065 Multiplayer Security and Trust Boundaries

## Version notes
Telemetry SDKs evolve. Verify exporter support, data residency, retention, and pricing for the deployment.

## GameForge live tools

Native Agent Skill for Claude Code and Gemini CLI. Real local helper operations run through the shared MCP server.

### Available operations
- gameforge_inspect_project
- gameforge_read_project_file
- gameforge_create_new_file
- gameforge_validate_project
- gameforge_run_checks
- gameforge_git_status
- gameforge_audit_roblox_authority

### Workflow
1. Inspect project root and engine with gameforge_inspect_project.
2. Read bounded relevant files using gameforge_read_project_file; avoid secrets.
3. Execute this specialist's workflow with explicit ownership, interfaces, budgets, acceptance checks, and rollback.
4. Edit existing source with the coding client's native editor and inspect the diff. gameforge_create_new_file creates only new paths and refuses overwrite.
5. Run gameforge_validate_project and the most focused gameforge_run_checks profile.
6. Check the final repository state with gameforge_git_status.

### Evidence
Report actual file changes, checks, output and untested platform/runtime cases. Static checks do not prove engine rendering or gameplay. Do not claim a performance improvement without measurements.

### Approval
No delete/overwrite, arbitrary shell, data reset, deployment, publishing or history rewrite is exposed. Ask before destructive changes.