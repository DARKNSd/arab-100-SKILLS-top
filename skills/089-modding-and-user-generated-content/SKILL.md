---
name: 089-modding-and-user-generated-content
description: >
  Design safe user-generated content and mod support through versioned formats, capability boundaries, validation, moderation hooks, and compatibility. Not the general plugin API used by trusted extensions.
---

# Modding and User-Generated Content

## Outcome
Allow players or external creators to add supported content through documented, constrained formats without granting arbitrary control over trusted game systems. Own mod/content packaging, validation, compatibility, creator rules, and safe activation lifecycle.

## When to use
- Add custom maps, cosmetics, items, levels, scripts, configuration packs, or community-created content.
- Define a mod package format, manifest, dependency declarations, version compatibility, or load order.
- Validate user uploads and isolate untrusted content from trusted game services.
- Design creator-facing submission, preview, disable, and removal workflows.

### Not for
Trusted code extension APIs and in-process plugin lifecycle belong to 090; asset source conversion belongs to 088; durable player save ownership belongs to 054.

## Required inputs
- Supported content types, creator capabilities, target platforms, and game/runtime version.
- Trust model: local-only, curated, community-reviewed, server-hosted, or fully public distribution.
- Package format, size limits, dependency policy, versioning, and load/unload expectations.
- User-generated content rules, moderation needs, reporting path, and data retention constraints.
- Multiplayer fairness, server authority, licensing, privacy, and compatibility requirements.

## Workflow
1. Define which content types may be extended and which game rules, services, or privileged capabilities remain closed.
2. Identify whether content is data-only, declarative, sandboxed script, or trusted executable code; do not treat them as equivalent.
3. Specify a versioned manifest with creator identity, content ID, package version, game compatibility range, dependencies, permissions, and checksums.
4. Define package size, file count, path, compression, nesting, and resource limits.
5. Validate archive paths and reject traversal, duplicate names, unexpected executable formats, and malformed metadata.
6. Parse content using safe, bounded parsers; impose limits on recursion, memory, CPU time, and asset dimensions where applicable.
7. Define explicit capability grants and deny access to filesystem, network, identity, economy, or privileged game state unless safely brokered and authorized.
8. Keep authoritative multiplayer outcomes server-validated; never trust a client mod to grant rewards, ownership, damage, or progression.
9. Separate client-only cosmetic modifications from gameplay-affecting content and define where each is permitted.
10. Resolve dependencies deterministically and detect missing, incompatible, cyclic, or conflicting packages.
11. Establish signature or publisher-trust policy where applicable; a checksum detects change but does not establish trust by itself.
12. Create preview, enable, disable, update, and uninstall flows with clear data retention and rollback behavior.
13. Provide reporting and moderation hooks for public or shared content; define takedown and appeal procedures appropriate to the service.
14. Test malformed packages, oversized content, malicious filenames, dependency conflicts, interrupted downloads, and rollback.
15. Document creator guidelines, supported APIs/data schema, compatibility policy, and support lifecycle.

## Technical guidance
- Treat all user-submitted package data as untrusted even when it comes from a known account.
- Prefer declarative content and constrained data schemas over arbitrary executable code.
- If scripting is supported, use a deliberately limited sandbox with capability-based access, resource quotas, and a clear escape-risk review.
- Never expose secret keys, privileged service tokens, unrestricted filesystem paths, or trusted server functions to mod scripts.
- Validate content again on the server when it affects shared state; client-side validation is only an early filter.
- Avoid loading arbitrary native binaries or libraries from community packages.
- Make version and dependency resolution deterministic so the same package set yields the same content selection.
- Define conflict resolution for duplicate IDs, asset overrides, load order, and dependency version ranges.
- Keep mod data separate from official game data so disabling a mod does not corrupt a player's base save.
- Make compatibility failures explicit and preserve a safe option to launch without incompatible packages.
- Use quotas and cancellation for downloads and processing; protect the game from decompression bombs and unbounded asset counts.
- A moderation system should support evidence and review; do not infer user attributes from submitted content.
- Multiplayer servers should declare allowed content policies and verify that all clients meet required content compatibility before joining.

## Examples
- A map package contains only approved scene data and references to permitted assets; the loader rejects unknown script fields.
- A cosmetic pack may change local appearance but cannot alter server-authoritative hitboxes, currency, or item ownership.
- A mod manifest declares a game version range and required package IDs; the resolver explains why an incompatible dependency prevents activation.

## Validation
- Invalid and oversized packages are rejected before activation with clear reasons.
- Untrusted content cannot access privileged services or alter authoritative state.
- Dependencies and conflicts resolve deterministically.
- Enable/disable/uninstall preserves official content and the player's base save.
- Multiplayer compatibility checks reject mismatched required content safely.
- Reporting, moderation, and removal workflows are testable for public content.

## Gotchas
- Client mod changes shared gameplay outcome → server trusts client claims → validate all authority-bearing actions on server.
- Archive writes outside package directory → unsafe path handling → canonicalize and restrict extraction paths.
- Checksum treated as proof of safety → integrity mistaken for trust → verify publisher policy and validate contents.
- Uninstall deletes official asset → shared storage ownership → isolate mod data and references.
- Dependency order changes between launches → nondeterministic resolver → define stable ordering and conflict policy.

## Resources
- Roblox community standards: https://www.roblox.com/info/community-guidelines
- Steam Workshop documentation: https://partner.steamgames.com/doc/features/workshop
- Unreal modding overview: https://dev.epicgames.com/documentation/en-us/unreal-engine/modular-game-features-in-unreal-engine
- OWASP File Upload Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html
- Review platform terms and current content policies before opening public creator submissions.

## Related skills
- 090 Plugin and Extension Architecture — owns trusted software extension points and API lifecycle.
- 088 Asset Pipeline Automation — validates and processes accepted asset files.
- 065 Multiplayer Security and Trust Boundaries — secures client/server requests and shared state.
- 054 Save and Load Architecture — protects official player data and mod-related persistence boundaries.

## Version notes
Last reviewed: 2026-12-26. Platform creator policies, sandbox capabilities, and distribution rules vary; verify the current terms and technical model for each target.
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