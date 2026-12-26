---
name: 084-build-and-release-engineering
description: >
  Make reproducible game builds and controlled releases through versioned configuration, build automation, artifact validation, signing workflows, staged rollout, and rollback. Not porting gameplay systems.
---

# Build and Release Engineering

## Outcome
Produce traceable, reproducible, correctly packaged game artifacts and release them through controlled gates. Own build configuration, automation, artifact provenance, signing coordination, versioning, and release/rollback procedure.

## When to use
- Configure local, CI, nightly, candidate, or production game builds.
- Resolve build pipeline failures, missing content, platform packaging, or version mismatch.
- Manage build numbers, release channels, symbols, signing, and artifact retention.
- Prepare a staged release with validation, approvals, and rollback criteria.

### Not for
Adapting game behavior to a different platform belongs to 085; gameplay test design belongs to 081; compatibility coverage and release test matrices belong to 083.

## Required inputs
- Repository, branch strategy, source revision, engine/toolchain versions, and package manifests.
- Target platforms, build profiles, environment variables, content bundles, and output requirements.
- CI provider, runner capabilities, cache policy, secrets manager, and access permissions.
- Versioning rules, release channel, signing ownership, store/distribution requirements, and rollback plan.
- Required tests, quality gates, artifact size limits, and retention policy.

## Workflow
1. Inspect current build scripts, engine export settings, repository layout, dependencies, and CI configuration.
2. Record the exact source revision and toolchain versions required for a reproducible build.
3. Separate development, test, candidate, and release configuration; avoid hidden local-only settings.
4. Define deterministic build inputs and ensure generated outputs do not overwrite source assets unexpectedly.
5. Build from a clean checkout or isolated workspace to reveal undeclared dependencies.
6. Cache only immutable or safely keyed dependencies; invalidate caches when toolchain or inputs change.
7. Run static checks, focused tests, compatibility smoke tests, and content validation before packaging.
8. Generate artifacts with explicit platform, architecture, configuration, version, and commit identity.
9. Validate package contents, startup metadata, required resources, permissions, and target architecture.
10. Generate and retain debug symbols and build manifests where applicable.
11. Keep signing credentials and publishing tokens in the CI secret store; never commit them or print them in logs.
12. Define signing and notarization steps according to the target platform's current documented process.
13. Publish to a non-production channel first and verify installation, launch, update, and essential gameplay.
14. Use staged rollout or audience gating where supported; define health and stop conditions before expansion.
15. Retain previous known-good artifacts and document the rollback or hotfix decision path.
16. Record who approved the release, artifact checksums, source revision, pipeline run, and distribution channel.

## Technical guidance
- A successful editor build is not equivalent to a valid store/package artifact; validate the final output.
- Keep build secrets separate from ordinary configuration and restrict access to the minimum required jobs.
- Avoid embedding environment-specific endpoints or credentials into artifacts; inject only documented public configuration.
- Use explicit version identifiers and preserve a mapping from binary to source revision.
- Do not rely on an unpinned floating toolchain for release builds unless the resulting version is recorded and intentionally updated.
- Cache keys should include relevant OS, engine/toolchain, dependency lockfiles, and build configuration.
- Make pipeline steps idempotent where possible and fail clearly when required inputs are missing.
- Upload symbols and diagnostics separately from public packages when appropriate.
- Keep platform signing, provisioning, store submission, and notarization details version-aware; they change independently of game code.
- A rollback may not reverse server-side schema or save migrations; coordinate with 054 and backend owners before release.
- Limit parallel jobs when they write to shared project caches or generated content.
- Distinguish an unavailable runner/service from a genuine compiler or packaging failure.

## Examples
- A CI pipeline checks out a pinned revision, restores locked dependencies, runs tests, builds a platform artifact, validates its manifest, and uploads it with a build report.
- A candidate build is distributed to a small test group; launch failures exceed the predefined gate, so rollout pauses and the previous artifact remains available.
- A release manifest records commit, engine version, package version, build mode, platform, and checksum.

## Validation
- A clean workspace can reproduce the build using documented toolchain versions.
- The artifact launches on its target configuration and contains required resources.
- Build metadata traces to the source revision and pipeline run.
- Secrets are absent from repository history, public logs, and distributed artifacts.
- Tests and release gates report executed results, not assumed success.
- Rollback artifact and decision procedure are available before rollout.

## Gotchas
- Works only on one developer machine → undeclared local dependency → build from clean CI workspace.
- CI passes but package is incomplete → build output not inspected → validate final artifact contents and launch.
- Secret appears in logs → unsafe command echo → mask values and avoid printing sensitive environment.
- Cache creates stale output → weak cache key → include toolchain and dependency identity.
- Rollback restores binary but breaks migrated data → coordinate release and data migration compatibility.

## Resources
- GitHub Actions: https://docs.github.com/en/actions
- Unity command-line arguments: https://docs.unity3d.com/Manual/EditorCommandLineArguments.html
- Godot command-line tutorial: https://docs.godotengine.org/en/stable/tutorials/editor/command_line_tutorial.html
- Unreal Build Tool: https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-build-tool-in-unreal-engine
- Consult current distribution-platform documentation for signing, entitlements, package validation, and store submission.

## Related skills
- 081 Automated Gameplay Testing — provides focused gameplay acceptance tests.
- 083 Regression and Compatibility Testing — supplies release coverage and matrix results.
- 085 Cross-Platform Porting — owns platform-specific implementation changes.
- 054 Save and Load Architecture — coordinates save schema and migration safety.

## Version notes
Last reviewed: 2026-12-26. CI runners, engine build flags, signing steps, and store requirements are version- and platform-specific; verify them for the actual release target.
## GameForge live tools

Native Agent Skill discovered by Claude Code and Gemini CLI, backed by the shared local MCP server.

### Available operations
- gameforge_inspect_project
- gameforge_read_project_file
- gameforge_create_new_file
- gameforge_validate_project
- gameforge_run_checks
- gameforge_git_status

### Workflow
1. Inspect the selected project and engine using gameforge_inspect_project.
2. Read only necessary bounded files with gameforge_read_project_file; do not read credentials.
3. Follow this skill's workflow and define ownership, interface, performance budget, validation and rollback.
4. Edit existing files through native editor tools and review the diff. gameforge_create_new_file creates only missing files and refuses overwrite.
5. Run project validation and the narrowest relevant gameforge_run_checks profile.
6. Report repository changes using gameforge_git_status.

### Evidence and limitations
Report exactly what ran and what it showed. Static validation, profiling plans, unit tests, editor builds and device measurements are different. Do not claim frame-rate, memory, battery or loading improvement without a baseline and measurement.

### Approval
No delete/overwrite, arbitrary shell, deployment, publishing, data reset or history rewriting is available through the MCP tools.