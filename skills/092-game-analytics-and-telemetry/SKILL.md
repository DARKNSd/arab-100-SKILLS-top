---
name: 092-game-analytics-and-telemetry
description: >
  Define privacy-aware gameplay measurement, event schemas, funnels, cohorts, progression and economy metrics, and telemetry quality. Not operational server observability or diagnostic logging.
---

# Game Analytics and Telemetry

## Outcome
Create a trustworthy measurement system that answers defined product and game-design questions through well-specified events, metrics, cohorts, and validated reports. Own gameplay/product telemetry contracts, interpretation, data quality, and privacy boundaries.

## When to use
- Measure onboarding completion, feature discovery, progression pacing, session patterns, or gameplay balance.
- Define event names, schemas, identity rules, funnels, cohorts, and metric definitions.
- Investigate whether a design change improves a player experience using evidence.
- Validate event delivery, duplicate handling, missing fields, sampling, and dashboard correctness.

### Not for
Server health, traces, uptime, and production incident diagnosis belong to 066; gameplay rule implementation belongs to its feature specialist; crash diagnosis belongs to 082.

## Required inputs
- Product or design question, decision owner, hypothesis, and action that may follow from the result.
- Game modes, player journeys, session boundaries, progression and economy definitions.
- Data sources, analytics provider, event transport, identity model, retention policy, and access permissions.
- Applicable privacy rules, platform policies, consent requirements, age-related protections, and regional release scope.
- Existing event taxonomy, dashboards, data dictionary, and known data-quality issues.

## Workflow
1. Start with a decision question; reject events that have no clear analytical use or operational owner.
2. Define the unit of analysis: player, account, session, match, character, item, or event.
3. Define metric semantics precisely, including numerator, denominator, time window, exclusions, and deduplication.
4. Create a versioned event taxonomy with stable names, ownership, purpose, and schema version.
5. Specify required and optional fields, types, allowed values, timestamp semantics, and validation rules.
6. Minimize collected data; avoid direct identifiers or sensitive attributes unless strictly necessary, permitted, and transparently disclosed.
7. Define consent and opt-out behavior, retention, deletion, access control, aggregation, and data export policy.
8. Instrument meaningful lifecycle events at the authoritative source when possible; do not infer server-confirmed outcomes from untrusted client claims.
9. Separate gameplay outcome events from UI exposure, user intent, client errors, and operational logs.
10. Establish event idempotency or deduplication rules for retries, reconnects, queued delivery, and offline buffering.
11. Validate schema compatibility and reject or quarantine malformed events without blocking gameplay.
12. Create test fixtures and compare emitted events against expected player journeys.
13. Build funnels, cohorts, retention views, progression distributions, and economy-flow metrics only from validated definitions.
14. Check sampling, missingness, clock skew, bot/test traffic, platform mix, and delayed event delivery before interpreting trends.
15. Compare cohorts and releases with confounders documented; do not claim causation from correlation alone.
16. Present uncertainty, sample size, time window, exclusions, and decision limitations alongside every conclusion.

## Technical guidance
- Treat event names and schemas as public internal contracts; changes require versioning and compatibility planning.
- Prefer domain events such as match_completed or item_crafted over low-level UI click names as the only evidence of outcomes.
- A client event may report an attempted action; authoritative systems should confirm consequential outcomes.
- Do not use analytics as a substitute for logs, traces, metrics, or alerts needed for live operations.
- Keep event payloads small and bounded; avoid uploading free-form chat, raw player content, or unnecessary personal information.
- Use stable pseudonymous identifiers only where permitted and necessary; protect re-identification keys and restrict access.
- Document sessionization rules, inactivity thresholds, timezone handling, and late-arriving events.
- Track schema version and source build so incompatible releases are not silently merged.
- Use data-quality checks for duplicates, null rates, impossible values, event ordering, and unexpected volume changes.
- Distinguish DAU/MAU, session duration, retention, conversion, and progression metrics by exact definitions; naming alone is not a specification.
- A/B tests require assignment integrity, predeclared outcomes, adequate sample size, and checks for contamination; do not overstate small differences.
- For games used by minors, apply stronger minimization and platform-specific privacy requirements; never design telemetry to profile sensitive traits.

## Examples
- An onboarding funnel records tutorial started and completed as distinct domain events with a versioned tutorial identifier.
- An economy report compares currency sources and sinks by mode while excluding test accounts and duplicate grants.
- A progression analysis measures time-to-unlock using defined eligible sessions rather than elapsed wall-clock time alone.

## Validation
- Each event has a documented purpose, owner, schema, and privacy basis.
- Test journeys emit the expected event sequence and field values.
- Duplicate, missing, delayed, malformed, and out-of-order events are handled as documented.
- Dashboards expose metric definitions, windows, sample counts, and known exclusions.
- Consent, opt-out, retention, and deletion behavior are verified for each applicable platform/region.
- Analytical conclusions distinguish correlation, experiment evidence, and causal claims.

## Gotchas
- Dashboard count differs from actual outcomes → retries or duplicated events → add event identity and reconciliation checks.
- Metric name is ambiguous → teams calculate it differently → document formula, unit, window, and filters.
- Client says purchase/reward succeeded → authority not verified → measure confirmed server-side outcome.
- Retention rises after a release → user mix changed → compare cohorts and disclose confounding.
- Telemetry collects more data than needed → privacy risk increases → remove fields with no decision purpose.

## Resources
- Google Analytics event guidance: https://developers.google.com/analytics/devguides/collection
- OpenTelemetry concepts: https://opentelemetry.io/docs/concepts/  (use for technical context, not as a replacement for product analytics governance)
- Unity Analytics documentation: https://docs.unity.com/ugs/en-us/manual/analytics/manual/overview
- Roblox analytics: https://create.roblox.com/docs/production/analytics
- Review the selected provider's current privacy, retention, consent, and data-deletion documentation.

## Related skills
- 066 Multiplayer Observability — owns live operational visibility and incident diagnosis.
- 081 Automated Gameplay Testing — validates emitted events during deterministic scenarios.
- 050 In-Game Economy Simulation — owns economy rules and balance, not measurement definitions.
- 065 Multiplayer Security and Trust Boundaries — protects authoritative outcomes and service boundaries.

## Version notes
Last reviewed: 2026-12-26. Analytics providers, privacy requirements, platform policies, and consent rules change; validate applicable current requirements before shipping instrumentation.
## GameForge live tools

Native specialist Agent Skill for Claude Code and Gemini CLI; local project operations use the shared MCP server.

### Available operations
- gameforge_inspect_project
- gameforge_read_project_file
- gameforge_create_new_file
- gameforge_validate_project
- gameforge_run_checks
- gameforge_git_status

### Workflow
1. Call gameforge_inspect_project to establish project root, engine and structure.
2. Inspect necessary bounded files with gameforge_read_project_file, without requesting secrets.
3. Apply this skill's process with explicit ownership, interface contracts, acceptance criteria, and rollback.
4. Use the client's native editor for existing files and review its diff. gameforge_create_new_file creates new files only and refuses overwrite.
5. Run gameforge_validate_project and the most focused applicable gameforge_run_checks profile.
6. Use gameforge_git_status to inspect final changes.

### Evidence
Report actual changes, executed checks, output, environment and limitations. A plan, fixture or static review is not a completed runtime test. Do not invent benchmarks, compatibility or build results.

### Safety
The MCP tools do not delete/overwrite project files, reset data, deploy, publish, or rewrite Git history. Explicit approval and a recovery point are required for destructive actions.