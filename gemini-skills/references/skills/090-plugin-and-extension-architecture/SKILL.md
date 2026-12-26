---
name: 090-plugin-and-extension-architecture
description: >
  Design trusted software extension points, stable plugin contracts, registration, dependency resolution, lifecycle, isolation, and API compatibility. Not user-submitted mod content or asset import automation.
---

# Plugin and Extension Architecture

## Outcome
Provide a deliberate, versioned way for trusted modules to extend a game or development tool without coupling extensions to unstable internals. Own extension contracts, registration, dependency rules, lifecycle, compatibility, and failure isolation.

## When to use
- Design a plugin system for a game runtime, editor, server, or internal development tool.
- Expose documented extension points, events, service interfaces, or module registration.
- Manage plugin dependencies, enable/disable behavior, version compatibility, and unload.
- Refactor tightly coupled optional features into modules with stable contracts.

### Not for
Player-created maps, cosmetics, mod packages, or untrusted uploaded content belong to 089; editor-facing one-off utilities belong to 086; source asset conversion belongs to 088.

## Required inputs
- Host application, engine version, module system, supported runtime environments, and distribution model.
- Trusted plugin authors, trust level, packaging format, and update authority.
- Extension use cases, public/private API boundary, lifecycle events, and performance requirements.
- Dependency/version policy, failure behavior, and backward-compatibility commitments.
- Multiplayer/server authority implications and platform restrictions on dynamic code loading.

## Workflow
1. List concrete extension use cases and identify which capabilities must remain internal.
2. Define the host/plugin trust model and whether plugins are built-in, first-party, signed third-party, or dynamically loaded.
3. Design the smallest stable API surface that serves the use cases without exposing internal implementation details.
4. Specify plugin identity, semantic version, host API version, dependencies, optional features, and entry contract.
5. Define registration and discovery; prevent duplicate IDs and ambiguous provider selection.
6. Specify lifecycle states such as discovered, validated, loaded, initialized, active, stopping, unloaded, and failed.
7. Define ordering and dependency resolution, including cycles, missing dependencies, incompatible versions, and optional dependencies.
8. Establish ownership for subscriptions, commands, assets, threads/tasks, callbacks, and allocated resources.
9. Provide explicit cancellation and teardown contracts; ensure unload removes registrations and releases owned resources.
10. Use capability-scoped service interfaces rather than handing plugins unrestricted access to global application objects.
11. Version public interfaces and define deprecation windows, migration guides, and compatibility tests.
12. Isolate failures where the host architecture permits; one optional extension should not silently corrupt core state.
13. Validate plugin configuration and permissions before activation.
14. Profile startup, registration, event dispatch, memory, and update costs with representative extension counts.
15. Add contract tests and a sample plugin that exercises initialization, events, error handling, and cleanup.
16. Document installation, enable/disable, diagnostics, support policy, and recovery from incompatible extensions.

## Technical guidance
- A plugin boundary is a product contract, not merely a folder or dynamically loaded assembly.
- Prefer explicit interfaces and event contracts over reflection against private fields or undocumented engine internals.
- Avoid unrestricted service locators that grant every extension access to every subsystem.
- Do not allow arbitrary plugins to mutate authoritative multiplayer state unless the host explicitly trusts and validates that extension.
- Define whether plugin callbacks run on the main thread, worker thread, or an engine-managed scheduler.
- Make event ordering and callback error policy explicit; catch and report extension failures at the boundary without hiding core failures.
- Keep extension-owned resources in a scope that can be disposed or invalidated during disable/unload.
- Dynamic code loading may be prohibited or restricted on some platforms; provide a statically linked or data-driven alternative when necessary.
- Do not confuse API compatibility with binary compatibility; both may need separate version guarantees.
- Avoid allowing two plugins to claim the same exclusive capability without a deterministic conflict policy.
- Keep plugin manifests declarative and validate dependencies before executing extension code.
- Measure overhead before adding complex isolation or dispatch infrastructure.
- Treat third-party plugin updates as supply-chain changes; document publisher identity and update review policy.
- Keep a known-good host mode that can start with optional plugins disabled to support recovery.

## Examples
- A trusted analytics extension subscribes to approved gameplay events through a read-only event interface and cannot grant currency.
- A server module registers a validated game mode through a typed factory contract and declares its host API version.
- A plugin fails during initialization; the host records the failure, cleans its partial registrations, and continues without the optional module.

## Validation
- A sample plugin can register, receive documented events, and release all owned resources.
- Missing, duplicate, cyclic, and incompatible dependencies fail before activation with clear diagnostics.
- Disabling a plugin removes commands, event subscriptions, and callbacks without restarting when the host promises live unload.
- Plugin failure does not corrupt core host state or silently bypass authority rules.
- Public API changes are covered by compatibility tests and a documented migration path.
- Startup and runtime overhead are measured for the expected plugin count and target platform.

## Gotchas
- Plugin accesses private host fields → upgrades break extensions → expose documented interfaces and contract tests.
- Disable leaves callbacks active → incomplete teardown → track registrations and dispose them by owner.
- Plugin can grant privileged rewards → trust boundary too broad → expose narrow validated capabilities.
- Dynamic loading fails on a platform → unsupported runtime model → use static registration or data-only extensions.
- Dependency cycle freezes startup → resolver lacks cycle detection → detect cycles and report a dependency path.

## Resources
- Unity packages and assembly definitions: https://docs.unity3d.com/Manual/Packages.html
- Roblox packages: https://create.roblox.com/docs/projects/assets/packages
- Godot GDExtension: https://docs.godotengine.org/en/stable/tutorials/scripting/gdextension/
- Unreal plugins: https://dev.epicgames.com/documentation/en-us/unreal-engine/plugins-in-unreal-engine
- Confirm dynamic loading, signing, and platform restrictions for the exact host and target.

## Related skills
- 089 Modding and User-Generated Content — owns untrusted community content and sandbox limits.
- 086 Editor and Developer Tooling — builds editor tools that may use plugin APIs.
- 088 Asset Pipeline Automation — owns source content processing, not executable extensions.
- 065 Multiplayer Security and Trust Boundaries — owns server authority and privileged request validation.

## Version notes
Last reviewed: 2026-12-26. Plugin packaging, runtime loading, and extension APIs differ by engine and platform; validate exact host/version support before promising binary compatibility.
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