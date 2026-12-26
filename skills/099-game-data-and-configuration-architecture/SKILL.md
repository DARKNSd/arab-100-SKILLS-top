---
name: 099-game-data-and-configuration-architecture
description: >
  Design typed, versioned game data definitions and runtime configuration with validation, layering, stable identity, and safe migration. Not player save lifecycle or source asset import processing.
---

# Game Data and Configuration Architecture

## Outcome
Provide a reliable source of truth for game definitions and configuration that can be authored, validated, loaded, queried, and evolved without scattering hard-coded values or breaking existing content. Own schema design, data contracts, configuration layering, and definition migration.

## When to use
- Move gameplay definitions, tuning values, item metadata, enemy profiles, level parameters, or feature settings into structured data.
- Establish schemas, validation rules, defaults, references, and stable IDs for content definitions.
- Support environment-specific or platform-specific configuration without hidden code branches.
- Refactor duplicated constants and inconsistent data representations across systems.

### Not for
Player progress, save slots, snapshots, and user-data migrations belong to 054; source asset conversion/import belongs to 088; runtime asset request scheduling belongs to 080.

## Required inputs
- Engine/runtime version, serialization formats, content authoring tools, and source-control conventions.
- Data categories, ownership boundaries, consumers, update frequency, and runtime lookup needs.
- Existing definitions, hard-coded constants, IDs, references, and known data inconsistencies.
- Schema versioning, default behavior, override policy, and platform/environment configuration needs.
- Whether data is trusted, downloadable, remotely configured, or editable by players.

## Workflow
1. Inventory current game definitions, configuration values, duplicated constants, and their consumers.
2. Classify data by lifecycle: static definition, tunable configuration, live session state, player save, telemetry, or imported asset.
3. Assign one authoritative owner and stable identifier format to each definition type.
4. Design typed schemas with required/optional fields, allowed ranges, defaults, references, and validation errors.
5. Separate immutable content definitions from mutable runtime instances and temporary computed state.
6. Choose serialization formats based on tooling, readability, performance, compatibility, and security needs.
7. Create a schema validation stage that runs before content is accepted into the project or loaded into runtime.
8. Validate cross-references, duplicate IDs, missing dependencies, cycles, enum values, numeric ranges, and incompatible combinations.
9. Define configuration layers and precedence explicitly, such as project defaults, platform overrides, environment settings, and user preferences.
10. Prevent secret values or privileged server configuration from entering client-distributed game data.
11. Build typed access interfaces so gameplay systems do not parse raw JSON, YAML, CSV, or engine text assets directly.
12. Define safe fallback behavior for missing or invalid optional values; reject invalid critical definitions with actionable diagnostics.
13. Version schemas and write deterministic migrations for content format changes.
14. Keep migrations idempotent where possible and test them on copied fixtures from every supported historical schema.
15. Generate documentation or editor validation from the schema where this reduces divergence.
16. Record data provenance, authoring tool version, schema version, and build identity for reproducible diagnosis.

## Technical guidance
- Stable IDs must not depend on display names, folder paths, or translated strings.
- Use integer minor units or a documented numeric representation for prices and quantities that require exact arithmetic.
- Validate bounds and cross-field invariants; type correctness alone does not ensure meaningful data.
- Distinguish default values from absent values when absence has domain meaning.
- Keep configuration precedence deterministic and visible in diagnostics.
- Treat downloaded or user-editable data as untrusted; validate size, schema, references, and permitted values before use.
- Do not load executable code from configuration files or interpret data strings as commands.
- Avoid allowing remote configuration to silently override safety, payment, authority, or security-critical rules.
- For multiplayer, server-owned definitions and client-visible presentation data must have clear trust boundaries.
- Keep schema migrations separate from player save migrations when their lifecycle and rollback requirements differ.
- Use generated constants/types only when the generation source remains authoritative and regeneration is repeatable.
- Validate content in CI and in the editor; runtime validation should still protect against unavailable or corrupted external data.
- Document units, coordinate spaces, time bases, and normalization for numerical fields.

## Examples
- An item definition stores stable ID, display localization key, icon asset reference, stack limit, and category; inventory instances store quantity and owner separately.
- A platform profile overrides texture quality and maximum active effects while gameplay rule definitions remain shared.
- A schema migration renames a field and converts its units on copied test fixtures while preserving stable IDs.

## Validation
- Every definition type has an owner, stable ID, schema, and documented consumers.
- Duplicate IDs, broken references, invalid ranges, and unsupported schema versions fail with actionable errors.
- Configuration layers resolve in a deterministic order and expose the final effective value.
- Client packages contain no server secrets or authority-only configuration.
- Migrations preserve required semantics across representative historical data fixtures.
- Rebuilding generated types or documentation produces no unexplained diff.

## Gotchas
- Renaming an item breaks saves → display name used as identity → introduce stable IDs and migration aliases.
- Different systems read different values → duplicated sources of truth → centralize schema ownership and typed access.
- Missing field silently becomes zero → absence semantics were ignored → define required fields and explicit defaults.
- Remote config changes authoritative rules → trust boundary is weak → restrict remote values and validate server-side.
- Old data cannot load after schema update → migration fixtures missing → preserve versioned fixtures and test migrations before release.

## Resources
- JSON Schema: https://json-schema.org/
- Protocol Buffers: https://protobuf.dev/
- Unity ScriptableObject documentation: https://docs.unity3d.com/Manual/class-ScriptableObject.html
- Godot Resources: https://docs.godotengine.org/en/stable/tutorials/scripting/resources.html
- Choose formats and engine data containers based on verified version support and actual project requirements.

## Related skills
- 054 Save and Load Architecture — owns player/session persistence and save migrations.
- 088 Asset Pipeline Automation — owns source asset processing and import validation.
- 080 Loading and Asset Streaming Optimization — owns when content definitions/assets are loaded and released.
- 002 Gameplay Systems Engineering — consumes definitions to implement game rules.

## Version notes
Last reviewed: 2026-12-26. Serialization libraries, engine resource formats, and configuration delivery systems change; verify schema and runtime behavior in the pinned project version.
## GameForge live tools

Native specialist Agent Skill for Claude Code and Gemini CLI with local operations supplied by the shared GameForge MCP server.

### Available operations
- gameforge_inspect_project
- gameforge_read_project_file
- gameforge_create_new_file
- gameforge_validate_project
- gameforge_run_checks
- gameforge_git_status

### Workflow
1. Inspect the selected project with gameforge_inspect_project.
2. Read relevant bounded files using gameforge_read_project_file and avoid secret files.
3. Follow the specialist workflow, defining owners, interfaces, acceptance checks and rollback.
4. Use native editor tools for existing files and review diffs. gameforge_create_new_file creates only new paths and refuses overwrite.
5. Run project validation and the narrowest relevant gameforge_run_checks profile.
6. Review final Git state using gameforge_git_status.

### Evidence
Report exact changes and actual tool/test output. Separate design recommendations, static review, unit tests, builds, editor launch and runtime verification. Never claim a game is complete because files exist.

### Approval boundary
No file deletion/overwrite, data reset, publish, deploy or history rewrite through the MCP server. Require explicit approval and a recovery point for destructive actions.