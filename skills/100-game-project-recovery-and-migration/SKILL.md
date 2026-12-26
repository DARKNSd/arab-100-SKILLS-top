---
name: 100-game-project-recovery-and-migration
description: >
  Recover damaged or abandoned game projects and migrate engines, packages, data, assets, and project structure through evidence-preserving, reversible steps. Not routine build/release automation.
---

# Game Project Recovery and Migration

## Outcome
Restore a project to a known, inspectable, buildable state or migrate it to a new engine/toolchain while preserving source history, assets, identifiers, saves, and intended behavior. Own recovery assessment, backup strategy, migration sequencing, and verification evidence.

## When to use
- A project is partially broken, missing dependencies, corrupted, or no longer builds.
- Recover work from backups, branches, local copies, generated artifacts, or an incomplete repository.
- Upgrade an engine version, replace deprecated packages, reorganize project structure, or migrate data formats.
- Move an abandoned project into a maintainable repository with reproducible setup instructions.

### Not for
Normal CI build/release orchestration belongs to 084; general defect diagnosis belongs to 082; player save schema design belongs to 054; routine content import processing belongs to 088.

## Required inputs
- All available project copies, repository remotes, branches, tags, backups, and known-good builds.
- Engine/toolchain versions, operating system, dependency manifests, plugins, and platform targets.
- Known symptoms, last working revision, recent edits, data-loss concerns, and recovery objectives.
- Asset source files, generated content, stable IDs, scenes/maps, save fixtures, and external service configuration.
- Authorization boundaries for destructive repair, dependency replacement, history rewriting, or remote publishing.

## Workflow
1. Stop destructive cleanup and preserve every available project copy before investigating.
2. Create a read-only inventory of repositories, branches, backups, archives, engine versions, dependencies, assets, and build outputs.
3. Record provenance and timestamps without assuming the newest copy is the healthiest.
4. Identify a known-good reference revision or artifact and keep it immutable during recovery.
5. Compare copies and histories to locate missing files, divergent changes, damaged metadata, or incompatible project settings.
6. Establish a recovery branch or isolated worktree and keep original source copies untouched.
7. Inspect project entry points, manifests, plugin lists, package locks, build configuration, and generated-file ownership.
8. Classify files as authoritative source, generated cache, external dependency, user data, or disposable output before removing anything.
9. Restore dependencies from pinned manifests or trusted sources; avoid replacing several packages at once.
10. Rebuild a minimal baseline and capture exact errors before applying fixes.
11. Prioritize recovery of source assets, stable identifiers, scenes/maps, scripts, and data over regenerating presentation from incomplete outputs.
12. For engine upgrades, read the official upgrade notes and build a compatibility inventory for scripts, plugins, rendering, physics, input, serialization, and platforms.
13. Upgrade in controlled stages, keeping a reversible checkpoint after each major engine/package/data change.
14. Migrate project data with versioned scripts and copied fixtures; never test destructive migrations on the only original save or asset database.
15. Compare scene/object counts, references, IDs, import results, gameplay behavior, and package output before and after migration.
16. Run focused tests, full available tests, editor validation, clean build, and target-runtime smoke checks as the environment permits.
17. Document recovered files, discarded duplicates, unresolved gaps, required manual actions, and exact setup/build instructions.
18. Only replace canonical branches or publish migrated artifacts after explicit approval and verified backup.

## Technical guidance
- Treat recovery as evidence preservation before repair; do not overwrite the only known copy.
- Use Git history and diffs to identify changes, but verify remote and local refs before resetting, rebasing, or force-pushing.
- Do not assume ignored or untracked files are disposable; they may contain unique source assets or configuration.
- Distinguish editor caches from imported metadata and authoritative source files according to the engine's documented project model.
- Keep secrets and environment-specific credentials out of recovered commits and diagnostic reports.
- Pin replacement dependencies and record why a version was selected; avoid speculative mass-upgrades.
- Preserve GUIDs, resource paths, object IDs, serialized references, and save compatibility whenever the engine relies on them.
- Use checksums or file inventories to detect accidental loss during copy/restore operations.
- A project opening in the editor is not proof that scenes, plugins, scripts, or target builds are healthy.
- Treat engine migration warnings as a work queue; do not suppress them globally without understanding the affected content.
- Separate required source restoration from optional modernization so recovery does not turn into an uncontrolled rewrite.
- Do not claim a project is fully restored when only static checks or one editor launch succeeded.
- For online games, coordinate client, server, protocol, data, and service versions before enabling a migrated build.

## Examples
- An abandoned project has two divergent local copies; preserve both, compare file inventories and Git history, then integrate missing source files on a recovery branch.
- An engine upgrade changes serialized resource behavior; migrate copied fixtures, compare scene references, and keep the old project version as a fallback.
- A repository builds only on one machine; record toolchain/plugin versions, restore dependencies from a clean checkout, and remove undocumented local assumptions.

## Validation
- Original copies and backups remain intact and recoverable.
- Every restored or migrated file has a traceable source or documented reconstruction reason.
- Dependencies and engine versions are recorded and reproducible from clean setup instructions.
- Stable asset IDs, scene references, save data, and project structure pass comparison checks.
- The editor opens without blocking migration errors and the project passes available tests/build/runtime checks.
- Unverified platforms, missing assets, manual steps, and known behavior differences are explicitly listed.
- Canonical branch replacement or publishing occurs only after backup and approval.

## Gotchas
- Latest copy overwrites older unique work → timestamp mistaken for correctness → compare all copies before selecting a baseline.
- Clean-up deletes ignored source assets → file ownership unknown → classify and inventory before removal.
- Upgrade changes object references → identifiers not preserved → snapshot IDs and validate references on fixtures.
- Plugin upgrade causes unrelated failures → too many changes at once → isolate package and engine changes.
- Editor opens but game is broken → editor launch mistaken for acceptance → run gameplay tests and target builds.

## Resources
- Git documentation: https://git-scm.com/doc
- Unity upgrade guides: https://docs.unity3d.com/Manual/UpgradeGuides.html
- Godot migration guides: https://docs.godotengine.org/en/stable/tutorials/migrating/index.html
- Unreal Engine release notes: https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-engine-release-notes
- Review the exact source and destination engine versions before running automated project conversion.

## Related skills
- 082 Debugging and Root-Cause Analysis — diagnoses specific faults during recovery.
- 084 Build and Release Engineering — owns reproducible packaging after recovery.
- 054 Save and Load Architecture — owns player data compatibility and migration semantics.
- 088 Asset Pipeline Automation — validates source assets and repeatable import processing.

## Version notes
Last reviewed: 2026-12-26. Recovery procedures and engine migration behavior are version-specific; test on preserved copies and verify exact source/destination versions before committing canonical changes.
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