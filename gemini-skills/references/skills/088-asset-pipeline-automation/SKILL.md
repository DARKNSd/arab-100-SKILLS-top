---
name: 088-asset-pipeline-automation
description: >
  Automate source-asset intake, naming and metadata checks, conversion, import settings, validation, and reproducible content processing. Not runtime asset streaming or general editor UI tooling.
---

# Asset Pipeline Automation

## Outcome
Turn incoming source content into validated, reproducible, engine-ready assets with explicit settings, traceable outputs, and actionable failure reports. Own the processing steps between source files and accepted project assets.

## When to use
- Automate model, texture, audio, animation, font, or data-file import rules.
- Enforce naming, metadata, dimensions, format, hierarchy, and dependency conventions.
- Convert or compress source assets in a repeatable pipeline.
- Detect missing source files, invalid settings, duplicate identifiers, or unexpected import changes.

### Not for
Runtime load scheduling and residency belong to 080; custom editor panels and authoring tools belong to 086; final engine-side model/material correctness belongs to 043.

## Required inputs
- Engine/importer version, source formats, asset directory rules, and destination layout.
- Artist/content export requirements, naming schema, metadata conventions, and license/source records.
- Target platforms, compression/quality settings, LOD policies, and expected output variants.
- Existing import hooks, build pipeline, source control rules, and generated-file ownership.
- Validation severity levels and procedure for handling failed assets.

## Workflow
1. Map the source-to-runtime asset lifecycle, including authoring application, export, intake, conversion, import, and validation.
2. Identify which files are authoritative source, generated intermediates, engine imports, and build outputs.
3. Define naming, folder, identifier, metadata, version, and provenance requirements before writing automation.
4. Inspect current engine importer APIs and confirm which settings are stable and supported in the pinned version.
5. Create a dry-run report that lists intended conversions, setting changes, generated outputs, and skipped files.
6. Validate file type, dimensions, duration, channel layout, mesh structure, hierarchy, naming, and required metadata as appropriate.
7. Use deterministic conversion settings and pin external tool versions when output reproducibility matters.
8. Preserve source assets; write generated outputs to owned directories and never overwrite source files silently.
9. Make processing idempotent so unchanged inputs do not create duplicate outputs or unstable identifiers.
10. Record source hash, processor version, configuration, and output identity where traceability is needed.
11. Handle malformed files, missing dependencies, unsupported options, and partial conversion failures with per-asset diagnostics.
12. Apply platform-specific variants through explicit profiles rather than hidden machine-local settings.
13. Run import validation after conversion and check that engine references remain intact.
14. Integrate asset checks into CI or pre-commit validation only when execution time and developer workflow are appropriate.
15. Provide a report with processed, unchanged, skipped, failed, and manually reviewed asset counts.

## Technical guidance
- Keep source files recoverable; conversion should be reversible by re-running from the authoritative source and recorded settings.
- Avoid editing engine-generated metadata or import caches by undocumented direct file manipulation.
- Do not infer meaning from filenames alone when metadata or structured manifests can provide stable identifiers.
- Separate validation from automatic repair; unsafe repairs should produce a suggested change rather than silently mutate content.
- Use content hashes to detect actual input changes, not timestamps alone.
- Define output ownership clearly so two tools cannot write the same generated asset.
- Preserve stable GUIDs/IDs where the engine relies on them for references.
- Validate color space, texture compression, normal-map interpretation, audio sample rate, mesh scale, and coordinate conventions when relevant.
- Use bounded parallelism; high-throughput conversion can exhaust memory, file handles, or CPU resources.
- Keep logs concise but include asset path, rule, severity, and remediation.
- Treat licenses, attribution, and third-party source provenance as metadata requirements when applicable.
- Avoid writing to editor cache internals unless the engine explicitly documents that workflow.
- Re-import and rebuild checks are needed after importer-setting changes; a successful conversion tool exit is not proof that the engine accepted the result.

## Examples
- A texture intake check rejects dimensions outside the project policy and reports the asset path and required correction.
- A model conversion step applies a pinned export profile and verifies scale, skeleton names, and material slots after import.
- An audio processor checks format and loudness metadata, then writes normalized game-ready variants to a generated directory.

## Validation
- Running the pipeline twice with unchanged inputs produces no unintended changes or duplicate outputs.
- Every generated asset can be traced to source identity, processor version, and settings.
- Invalid inputs fail with an actionable per-file report.
- Source files remain untouched and recoverable.
- Engine import succeeds and references remain stable after processing.
- CI validation reports accurate processed/skipped/failed counts and does not claim a build passed when only file checks ran.

## Gotchas
- Re-import changes many unrelated assets → unstable settings or generated metadata → pin importer configuration and review diffs.
- Duplicate output appears on every run → unstable names or non-idempotent generation → derive identity from stable source metadata.
- Source file overwritten by conversion → unclear ownership → use separate source and generated directories.
- Asset passes custom validator but engine rejects it → importer contract not checked → validate the actual engine import.
- CI consumes excessive resources → unbounded parallel conversion → cap concurrency and measure peak memory.

## Resources
- Unity Asset Import Pipeline: https://docs.unity3d.com/Manual/AssetWorkflow.html
- Roblox asset management: https://create.roblox.com/docs/projects/assets
- Godot importing assets: https://docs.godotengine.org/en/stable/tutorials/assets_pipeline/importing_3d_scenes.html
- Unreal importing assets: https://dev.epicgames.com/documentation/en-us/unreal-engine/importing-assets-in-unreal-engine
- Consult the exact importer settings and format restrictions for each engine version and target platform.

## Related skills
- 043 3D Asset Integration — owns engine-side asset hierarchy, materials, collision, and runtime readiness.
- 086 Editor and Developer Tooling — owns interactive editor-side utilities and authoring controls.
- 080 Loading and Asset Streaming Optimization — owns runtime load requests and unload sequencing.
- 045 Texture and Surface Authoring — owns source texture and PBR content quality.

## Version notes
Last reviewed: 2026-12-26. Importer behavior, format support, and conversion defaults are engine- and platform-version-specific; verify real import results.
## GameForge live tools

Native specialist Agent Skill for Claude Code and Gemini CLI; local project operations use the shared MCP server.

### Available operations
- gameforge_inspect_project
- gameforge_read_project_file
- gameforge_create_new_file
- gameforge_validate_project
- gameforge_run_checks
- gameforge_git_status
- gameforge_check_asset_manifest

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