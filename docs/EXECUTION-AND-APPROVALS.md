# Execution and Approval Model

Inspection, bounded file reads, manifest validation, asset checks, heuristic Luau audits, and Git status are read-only.

gameforge_create_new_file creates a missing path only, blocks traversal, secrets, symlink escapes, oversized content, and existing targets. Dry-run is default; actual creation requires dry_run=false and confirm_write=true.

gameforge_scaffold_project creates a fresh destination only and refuses existing non-empty project folders. Dry-run is default; actual creation requires confirm_create=true. Unity requires an exact editor version.

gameforge_run_checks accepts named profiles only: node-tests, python-pytest, godot-headless, rojo-sourcemap, luau-analyze, unity-batchmode. It does not accept arbitrary shell strings.

The server exposes no delete, overwrite, database reset, force-push, deploy, or publish tool. Existing-file edits use the client editor and a reviewable diff.
