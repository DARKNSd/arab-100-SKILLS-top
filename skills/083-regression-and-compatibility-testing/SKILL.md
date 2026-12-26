---
name: 083-regression-and-compatibility-testing
description: >
  Protect established behavior across changes, engine versions, devices, operating systems, graphics backends, and input configurations with risk-based test matrices. Not one-feature gameplay tests or build automation.
---

# Regression and Compatibility Testing

## Outcome
Provide evidence that a change has not broken previously working behavior and that the game remains usable across its declared support matrix. Own the coverage strategy, compatibility matrix, regression selection, and result reporting.

## When to use
- Validate a release candidate or a change that touches shared systems.
- Test supported engine upgrades, device tiers, operating systems, graphics APIs, controllers, or screen sizes.
- Investigate a defect that appears only on a specific platform/configuration.
- Build smoke, upgrade, migration, and backward-compatibility suites.

### Not for
A single new gameplay behavior's focused automated tests belong to 081; causal defect isolation belongs to 082; compilation, packaging, signing, and pipeline execution belong to 084.

## Required inputs
- Declared supported platforms, device tiers, OS/driver ranges, engine versions, and input devices.
- Change list, affected subsystems, dependency map, release risk, and known regressions.
- Existing automated suites, manual smoke procedures, saved fixtures, and test accounts.
- Required visual, performance, networking, storage, and accessibility baselines.
- Release gates, severity definitions, test ownership, and environment availability.

## Workflow
1. Read the release scope and identify changed code, content, packages, engine version, and configuration.
2. Map each change to impacted player journeys and dependent systems.
3. Define the supported configuration matrix; distinguish required, recommended, and unsupported combinations.
4. Use risk-based selection rather than testing every possible combination without prioritization.
5. Cover critical paths first: launch, profile/save, core loop, progression, purchases where applicable, multiplayer, pause/resume, and exit.
6. Add representative device, OS, graphics, resolution, language, input, and network variations.
7. Reuse stable automated gameplay checks from 081 and add platform-specific execution and smoke checks.
8. Preserve known-good baselines for startup, memory, performance, rendering, input, and network behavior.
9. Test upgrades and migrations with copies of representative older data; never experiment on the only production save.
10. Verify both clean install and update-in-place paths where the product supports both.
11. Include interruption and recovery: app suspension, low storage, disconnect, failed download, and restart as applicable.
12. Record exact build identifier, configuration, device, OS, driver, test data, and test-runner version.
13. Triage failures by severity, reproducibility, affected scope, and available workaround.
14. Re-run failed cases after a fix, then execute a focused regression set for adjacent systems.
15. Produce a release report with pass/fail/blocked/not-tested states and explicit exclusions.

## Technical guidance
- A compatibility matrix is a coverage model, not a promise that every combination was executed.
- Use pairwise or risk-based combinations when the full Cartesian product is too large; keep critical combinations explicit.
- Do not mix test failures with infrastructure failures; mark unavailable devices and flaky runners separately.
- Compare performance baselines only when build mode, device state, thermal state, scene, and measurement method are comparable.
- Keep test fixtures versioned and reproducible; anonymize or synthesize user data.
- Test input behavior by capability, not only by device brand: keyboard, mouse, touch, gamepad, remapping, and focus.
- Check UI layout with supported aspect ratios, safe areas, text scaling, and localization expansion.
- Validate network behavior under representative latency, loss, reconnect, and server-version combinations without treating unstable internet as a deterministic assertion.
- Distinguish a visual difference from a functional regression; use approved image tolerances and review intentional changes.
- Every exception to a release gate needs an owner, reason, impact statement, and expiry or follow-up.
- Do not describe a platform as supported merely because it compiles; require runtime evidence on declared target configurations.

## Examples
- A camera change triggers a regression run for locomotion, interaction, UI focus, cutscenes, and camera collision.
- An engine upgrade is checked on minimum and recommended devices with clean install, save migration, and controller navigation.
- A multiplayer patch is tested with two clients, reconnect, mixed supported build versions, and authoritative state checks.

## Validation
- The support matrix lists all declared configurations and labels each as tested, blocked, not tested, or unsupported.
- Critical player journeys have repeatable smoke coverage.
- High-risk changes have mapped regression tests and documented ownership.
- Upgrade and migration paths are tested using preserved fixture copies.
- Each failure has reproducible evidence or a documented infrastructure blocker.
- Release evidence identifies the exact build and environment, not only a general pass statement.

## Gotchas
- Tested on one flagship device only → support matrix remains unverified → include minimum supported hardware.
- Build succeeds but runtime fails → compilation is not compatibility evidence → run target-device smoke tests.
- Old save not tested → migration regressions remain hidden → maintain versioned representative fixtures.
- Every combination listed as passed → matrix overstates execution → distinguish planned coverage from executed evidence.
- Flaky test hidden as pass → release risk remains → track retries and quarantine with an owner and expiry.

## Resources
- Unity platform development: https://docs.unity3d.com/Manual/PlatformSpecific.html
- Roblox testing and publishing: https://create.roblox.com/docs/studio/testing-modes
- Godot exporting projects: https://docs.godotengine.org/en/stable/tutorials/export/
- Unreal platform development: https://dev.epicgames.com/documentation/en-us/unreal-engine/platform-development
- Read platform-specific limitations for the exact engine and release target.

## Related skills
- 081 Automated Gameplay Testing — owns deterministic feature-level behavior tests.
- 082 Debugging and Root-Cause Analysis — isolates a failure discovered by the matrix.
- 084 Build and Release Engineering — packages the exact builds under test.
- 085 Cross-Platform Porting — implements platform adaptations identified by compatibility testing.

## Version notes
Last reviewed: 2026-12-26. Platform availability, certification requirements, and device behavior change; verify the release's supported matrix and current platform documentation.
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