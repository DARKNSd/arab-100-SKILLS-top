---
name: 054-save-and-load-architecture
description: >
  Designs durable game-state persistence: save schemas, snapshots, checkpoints,
  write scheduling, atomicity, version migrations, corruption handling, cloud
  concurrency, and load restoration. Use when game progress must survive sessions
  and application failures. Not for live replication or gameplay domain rules.
---

# Save and Load Architecture

## Outcome

Deliver a versioned persistence design that records only required durable state, writes it safely, validates it on load, and restores the game in a deterministic order. The system must define failure recovery, schema migration, conflict policy, and observability.

This skill owns the **durable boundary between runtime state and stored data**, not live multiplayer replication or the meaning of gameplay fields.

## When to use

- Player progress, settings, inventory, quests, world state, or construction must persist between sessions.
- Autosave, checkpoints, manual save slots, cloud saves, or cross-device continuation are required.
- A save file is corrupted, partially written, incompatible, or unexpectedly stale.
- Version updates change serialized fields or remove/rename content IDs.
- Multiple devices/servers may write the same profile concurrently.
- Large saves cause frame stalls or data loss during application shutdown.

### Not for

- Live state broadcast between connected players: use [059 State Replication and Synchronization](../059-state-replication-and-synchronization/SKILL.md).
- Client/server transport and session authority: use [058 Multiplayer Networking Architecture](../058-multiplayer-networking-architecture/SKILL.md).
- Inventory or quest domain rules: use [048 Inventory Architecture](../048-inventory-architecture/SKILL.md) and [052 Quest and Objective Frameworks](../052-quest-and-objective-frameworks/SKILL.md).
- General backend data service design beyond game save lifecycle: coordinate with the backend owner when available.

## Required inputs

- Durable fields and their owning gameplay systems.
- Platform storage APIs, quotas, write limits, offline support, and cloud/local model.
- Save frequency, checkpoint semantics, profile/slot requirements, and data-loss tolerance.
- Schema version history, content ID stability, and migrations from older releases.
- Multi-device/server concurrency behavior and conflict-resolution policy.
- Expected save size, serialization cost, encryption/integrity requirements, and recovery UX.
- Existing failure logs or reproducible interrupted-write/corruption examples.

## Workflow

1. Inventory persisted fields and confirm their domain owner, data type, default, and compatibility requirement.
2. Exclude transient presentation state, derived values, caches, and data that can be rebuilt.
3. Define a versioned schema with stable IDs, explicit types, default behavior, and unknown-field policy.
4. Design save boundaries: profile, slot, world region, checkpoint, or transaction journal.
5. Choose write strategy: snapshot, journal/delta, or hybrid based on data size and recovery requirements.
6. Define autosave triggers and coalescing so frequent changes do not cause excessive writes.
7. Serialize a consistent snapshot. Prevent mutation during snapshot capture or use revisioned immutable data.
8. Write through a safe storage operation with checksums/version markers and an atomic/replace strategy where available.
9. Record success/failure and preserve the previous valid save until the new save is confirmed.
10. On load, validate envelope, schema version, size limits, and required fields before constructing runtime objects.
11. Apply migrations sequentially and idempotently; preserve a backup or recovery copy before risky transformations.
12. Restore dependencies in order: definitions/catalog, player/profile state, world objects, then derived systems and UI.
13. Handle partial/missing/corrupt data with safe defaults or rollback; never silently replace valid progress with an empty profile.
14. Test crashes, repeated requests, simultaneous writers, storage throttling, disconnects, and old-version saves.

## Technical guidance

### Save schema and boundaries

- Use a clear envelope: schema version, profile/world ID, logical revision, timestamp, payload, and integrity metadata.
- Store stable content IDs, not editor array positions or transient object references.
- Keep definitions separate from runtime state. Save the item/quest ID and required instance data, not a copy of all static content.
- Persist values that cannot be reconstructed. Rebuild caches, derived totals, and transient UI state.
- Define optional versus required fields and a defaulting policy. Unknown fields should be handled intentionally.
- Avoid oversized monolithic saves when independent sections can be versioned and written safely.
- Keep personally identifying information out of save payloads unless essential and explicitly justified.

### Write safety and scheduling

- Coalesce frequent updates into one pending save while preserving the latest revision.
- Use a dirty flag/revision counter so a save completion cannot clear changes made after its snapshot.
- Prefer asynchronous writes for large or gameplay-time saves when the platform supports them.
- Retain the last known-good version until the new write is confirmed.
- Do not assume a successful local serialization means durable storage succeeded.
- Apply per-profile serialization queues to prevent two writes completing out of order.
- Save at meaningful checkpoints and lifecycle boundaries, but do not rely exclusively on shutdown callbacks.
- Apply retry with bounded backoff for transient failures; avoid tight retry loops and respect platform rate limits.

### Migration and recovery

- Migrations should be deterministic, sequential, and testable from every supported historical version.
- Keep a copy of the original payload before migration where storage permits.
- Convert renamed/removed item and quest IDs using explicit compatibility maps.
- If data is invalid, quarantine/report it and attempt a known-good backup before applying defaults.
- Never convert a parse failure into a successful empty save without explicit recovery policy.
- Maintain a migration test corpus and validate both forward upgrade and expected load behavior.
- Make recovery visible to users when it materially changes restored progress.

### Concurrent writes and ownership

- Define one authoritative writer for each profile or world partition.
- Include revision/compare-and-swap semantics where the storage API supports them.
- Merge only fields with safe merge semantics; do not last-write-win complex inventory/quest state without a policy.
- Use transaction IDs for grants, purchases, and other non-repeatable changes.
- Separate durable persistence from live replication; replication may be frequent, saving should be bounded and deliberate.

### Engine integration

- **Unity:** choose a project serialization format and storage abstraction. Unity serialization rules differ from general .NET serializers; explicitly test polymorphism, dictionaries, and asset references.
- **Roblox Studio:** DataStoreService provides persistent cross-session data. Use UpdateAsync for updates that must account for concurrent servers, protect calls with error handling, and keep its transform callback non-yielding. Studio can access the same stores as a live experience when API access is enabled, so isolate test data and never use production keys for casual testing.
- **Godot:** FileAccess and JSON or binary serialization can implement local saves. Validate input before restoring nodes/resources and keep a schema version in the payload.
- **Unreal Engine:** USaveGame classes and slot APIs provide a structured save workflow; use asynchronous save/load for larger operations where appropriate.
- **Three.js:** browser persistence may use IndexedDB or a server API depending on data size and account ownership. Treat browser storage as untrusted and not guaranteed durable; authoritative cloud progress belongs on the server.

## Examples

### Save envelope

~~~text
SaveEnvelope
SchemaVersion: 7
ProfileId: stable account/profile identifier
Revision: monotonic logical revision
SavedAt: timestamp for diagnostics, not conflict ordering alone
Payload:
  inventory, quest state, settings, world progression
Integrity: checksum or backend validation metadata
Migration: explicit path from supported older versions
~~~

This is an illustrative schema, not a storage API.

## Validation

- Every persisted field has an owner, type, default, and compatibility rule.
- Old supported schema versions migrate to current schema with deterministic results.
- Interrupted writes do not destroy the previous known-good save.
- Repeated save/load cycles preserve item IDs, quest state, settings, and world ownership.
- Concurrent writers cannot silently overwrite newer critical data.
- Invalid, oversized, missing, or corrupt payloads follow documented recovery behavior.
- Failed storage calls are visible, retried within limits, and do not report success prematurely.
- Loading order resolves definitions and dependencies before runtime objects reference them.
- Test on target platform storage, not only an in-memory mock.

## Gotchas

- **Save appears successful but progress vanishes** → only serialization succeeded, not durable write → await storage confirmation and retain the prior version.
- **New version resets old players** → schema migration missing or too strict → test from archived historical payloads.
- **Two servers overwrite each other** → no revision/ownership policy → serialize writes and use conditional update semantics.
- **Autosave stalls gameplay** → synchronous or oversized snapshot → move work off the critical frame and split sections where safe.
- **Corrupt save becomes empty profile** → parse failure falls through to defaults → quarantine and recover from known-good backup.
- **Recent progress is missing after crash** → save cadence relies only on shutdown → add checkpoints and bounded autosave triggers.

## Resources

- [Roblox Data Stores](https://create.roblox.com/docs/cloud-services/data-stores) — UpdateAsync, concurrency, request limits, and persistent data behavior.
- [Roblox DataStore versioning](https://create.roblox.com/docs/cloud-services/data-stores/versioning-listing-and-caching) — key versions and recovery considerations.
- [Godot 4.5 saving games](https://docs.godotengine.org/en/4.5/tutorials/io/saving_games.html) — local save workflow.
- [Unreal Engine 5.9 save/load](https://dev.epicgames.com/documentation/unreal-engine/saving-and-loading-your-game-in-unreal-engine?application_version=5.9) — USaveGame, slots, and asynchronous operations.
- [Unity JSON serialization](https://docs.unity3d.com/6000.0/Documentation/Manual/JSONSerialization.html) — Unity JsonUtility constraints and serialization behavior.

## Related skills

- [058 Multiplayer Networking Architecture](../058-multiplayer-networking-architecture/SKILL.md) owns connection/session architecture.
- [059 State Replication and Synchronization](../059-state-replication-and-synchronization/SKILL.md) owns live network state distribution.
- [048 Inventory Architecture](../048-inventory-architecture/SKILL.md) owns item data invariants.
- [052 Quest and Objective Frameworks](../052-quest-and-objective-frameworks/SKILL.md) owns quest state transitions.

## Version notes

Last reviewed: 2026-12-26. Roblox DataStore, Godot 4.5 saving, Unreal Engine 5.9 SaveGame, and Unity 6 JSON documentation were checked. Storage behavior differs by platform and quotas. No production save data was accessed or migrated.
## GameForge live tools

Native Agent Skill for Claude Code and Gemini CLI. Local executable operations are provided by the shared GameForge MCP server.

### Available operations
- gameforge_inspect_project
- gameforge_read_project_file
- gameforge_create_new_file
- gameforge_validate_project
- gameforge_run_checks
- gameforge_git_status
- gameforge_check_asset_manifest

### Execution workflow
1. Inspect the project with gameforge_inspect_project and confirm engine/version.
2. Read relevant files with gameforge_read_project_file, respecting bounded size and credential-path blocks.
3. Follow this specialist's technical workflow and define state ownership, acceptance checks and rollback.
4. Use native editor tools for existing files, then review the diff. gameforge_create_new_file creates new files only and refuses overwrite.
5. Validate with gameforge_validate_project and an appropriate gameforge_run_checks profile.
6. Inspect final changes with gameforge_git_status.

### Evidence and boundaries
Report files actually changed, tool output, test environments and untested paths. Static checks, unit tests, engine builds and live client tests are not interchangeable. Do not claim success because source files exist. No delete, overwrite, data reset, publish, deploy or history rewrite is exposed; destructive work requires approval and backup.