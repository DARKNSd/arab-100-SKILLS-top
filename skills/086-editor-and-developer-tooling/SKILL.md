---
name: 086-editor-and-developer-tooling
description: >
  Build custom editor utilities, inspectors, scene tools, asset browsers, diagnostics, and safe authoring workflows for developers and content creators. Not runtime gameplay or visual scripting language design.
---

# Editor and Developer Tooling

## Outcome
Create reliable tools that reduce repetitive editor work, expose project-specific information, prevent common authoring errors, and make content workflows observable. Own editor-facing utilities and their integration with the development environment.

## When to use
- Build custom inspectors, property drawers, editor windows, scene tools, asset browsers, or batch commands.
- Add validation menus, project audits, content reports, migration helpers, and diagnostics panels.
- Improve level-design, balancing, animation, or content-authoring workflows through editor automation.
- Create safe utilities for repetitive edits across many assets or scenes.

### Not for
Visual graph language design and graph runtime semantics belong to 087; automated import/conversion pipelines belong to 088; runtime player-facing systems belong to their gameplay specialist.

## Required inputs
- Engine/editor version, project structure, scripting language, and supported editor platforms.
- Target users, repeated task, expected inputs/outputs, and acceptable workflow changes.
- Asset/scene types, serialization formats, project conventions, and ownership rules.
- Undo/redo requirements, permissions, batch size, and recovery strategy for destructive edits.
- Existing extensions, editor plugins, build hooks, and test setup.

## Workflow
1. Observe the actual authoring workflow and identify the repeated task or source of error.
2. Define the tool's user, entry point, scope, input validation, output, and failure recovery.
3. Inspect existing editor APIs and project conventions for the pinned engine version.
4. Decide whether the task needs a menu command, inspector, dockable window, scene overlay, import hook, or command-line utility.
5. Keep editor-only code out of runtime builds using the engine's documented editor-only boundaries.
6. Design a preview or dry-run mode before batch edits or generated-file changes.
7. Validate selections, paths, asset types, and serialized data before making changes.
8. Provide undo/redo or an explicit backup/restore path where the editor API supports it.
9. Make actions idempotent where possible; repeated execution should not duplicate components or corrupt metadata.
10. Show actionable progress, affected-object counts, warnings, and a clear completion summary.
11. Keep long-running tasks cancellable and avoid freezing the editor main thread.
12. Handle missing references, locked files, version mismatch, deleted assets, and partial failure.
13. Add tests for pure helper logic and editor-level validation for UI interactions and asset modifications.
14. Test the tool on a small fixture project before applying it to the full project.
15. Document permissions, side effects, supported engine versions, and recovery steps.

## Technical guidance
- Separate editor assemblies/modules from player/runtime assemblies through the engine's official project structure.
- Treat editor selection and active scene as user context, not as guaranteed valid input.
- Do not write project files by string replacement when a supported serialization/editor API exists.
- Preserve stable asset identifiers and references when moving, renaming, or regenerating assets.
- Use explicit confirmation for irreversible operations; preview affected items before applying.
- Avoid silently modifying imported source files or generated cache files.
- Keep batch tools deterministic and log each item that was skipped or failed.
- Use cancellation and progress reporting for large scans; do not assume editor callbacks may block indefinitely.
- Keep custom windows resilient to domain reloads, project reopen, and missing selection.
- Validate that editor scripts do not leak into a runtime build or introduce editor-only dependencies into player code.
- Unity Editor scripting, Roblox Studio plugins, Godot EditorPlugins, and Unreal Editor Utility tools have distinct APIs and lifecycle models. Confirm the exact version and permission behavior before implementation.

## Examples
- A scene audit window lists missing spawn points, duplicate IDs, and invalid references, then allows the user to inspect each issue.
- A batch rename tool previews old/new names, preserves references, and supports undo or backup.
- A custom inspector exposes validated game-specific tuning fields while leaving the serialized source of truth intact.

## Validation
- Tool appears only in the intended editor and supported project context.
- Invalid selections and missing assets produce actionable messages without corrupting data.
- Preview and dry-run accurately predict affected objects.
- Undo/recovery works for supported edits and failure midway leaves a recoverable project.
- Large scans remain responsive and can be cancelled safely.
- Runtime builds contain no editor-only dependencies or accidental editor UI.

## Gotchas
- Tool works in one scene only → hidden active-selection assumption → validate explicit inputs and scene scope.
- Running twice creates duplicates → non-idempotent operation → query existing generated objects before creation.
- Batch edit partially fails → no transaction strategy → preview, journal changes, and support recovery.
- Editor hangs during scan → synchronous unbounded work → batch operations and report progress.
- Runtime build fails on editor namespace → editor code leaked into player assembly → use documented editor-only separation.

## Resources
- Unity Editor scripting: https://docs.unity3d.com/Manual/editor-CustomEditors.html
- Roblox Studio plugins: https://create.roblox.com/docs/studio/plugins
- Godot EditorPlugin: https://docs.godotengine.org/en/stable/classes/class_editorplugin.html
- Unreal Editor Utility Widgets: https://dev.epicgames.com/documentation/en-us/unreal-engine/editor-utility-widgets-in-unreal-engine
- Use the official API reference matching the project's engine release.

## Related skills
- 087 Visual Scripting and Node Graphs — owns graph authoring conventions and graph execution semantics.
- 088 Asset Pipeline Automation — owns repeatable import and content-processing automation.
- 043 3D Asset Integration — owns runtime-ready imported asset correctness.
- 099 Game Data and Configuration Architecture — owns schemas and validation for game configuration.

## Version notes
Last reviewed: 2026-12-26. Editor extension APIs and packaging rules differ by engine version; check domain reload, permissions, and editor-only build behavior in the pinned version.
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