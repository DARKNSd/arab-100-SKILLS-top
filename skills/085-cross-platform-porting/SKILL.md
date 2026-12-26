---
name: 085-cross-platform-porting
description: >
  Adapt an existing game to a new operating system, device class, input model, graphics backend, or distribution target while preserving its intended behavior. Not release pipeline ownership.
---

# Cross-Platform Porting

## Outcome
Move an existing game to an additional target while preserving its core design, save/network contracts, input expectations, presentation quality, and supported feature set. Own platform-difference analysis and implementation adaptation.

## When to use
- Port a game from desktop to mobile, console, web, or another supported runtime.
- Adapt graphics, input, filesystem, lifecycle, permissions, networking, or platform services.
- Replace platform-specific assumptions with capability-aware interfaces.
- Diagnose behavior or content differences between builds targeting distinct environments.

### Not for
Automating build, signing, packaging, and staged releases belongs to 084; whole-device mobile performance tuning belongs to 079; release-wide compatibility verification belongs to 083.

## Required inputs
- Source platform, destination platform, engine version, plugins, and target SDK/runtime.
- Feature inventory, target hardware limits, input devices, display modes, and lifecycle rules.
- Platform services used for storage, identity, networking, payments, achievements, audio, and notifications.
- Licensing, store, privacy, accessibility, and distribution constraints for the destination.
- Existing automated tests, save data formats, content sources, and target-device access.

## Workflow
1. Establish a known-good source build, source revision, and reproducible gameplay baseline.
2. Inventory all platform-specific assumptions in code, plugins, assets, build settings, and user experience.
3. Create a feature parity matrix: supported, adapted, degraded gracefully, replaced, or intentionally unavailable.
4. Inspect the destination platform's current technical and distribution requirements before changing code.
5. Define capability interfaces for services that differ by platform; keep game rules independent of platform APIs.
6. Separate compile-time differences from runtime capability checks and user preference choices.
7. Port input and navigation for the destination's actual devices, including focus, touch, cursor, and controller behavior.
8. Adapt filesystem access, save locations, permissions, suspend/resume, and storage failure handling.
9. Validate rendering paths, shader variants, texture compression, resolution, aspect ratios, safe areas, and display refresh behavior.
10. Check audio output, focus/route changes, spatial capabilities, and platform mute behavior.
11. Review networking, identity, matchmaking, entitlements, and cross-play boundaries where applicable.
12. Audit plugin availability, native dependencies, architecture, runtime permissions, and lifecycle callbacks.
13. Preserve save compatibility or provide explicit migration and rollback rules where formats must change.
14. Add platform-specific adapters behind stable interfaces and avoid scattering conditional compilation across gameplay logic.
15. Run representative tests on real target hardware; emulators and editor previews are supporting evidence only.
16. Compare source and destination behavior for critical player journeys and document justified differences.

## Technical guidance
- Treat platform names as capability profiles, not as proof that a particular feature exists on every device.
- Prefer documented engine abstractions first; use native plugins only when a required capability is not adequately exposed.
- Isolate native calls behind narrow adapters with explicit failure and fallback behavior.
- Keep platform-specific configuration in dedicated files or build profiles; avoid hidden manual editor changes.
- Do not assume filesystem paths, background execution, network availability, controller mappings, or GPU formats are identical.
- Design fallback behavior for unavailable services without silently corrupting game progression or purchases.
- Confirm binary architecture, plugin architecture, runtime version, and minimum OS compatibility together.
- Keep cross-platform save and multiplayer contracts versioned; avoid platform-specific data that cannot be read by other supported clients.
- Test aspect ratio and input focus separately; a UI that renders correctly can still be unusable.
- Do not claim feature parity where a destination has intentionally reduced functionality.
- Porting does not automatically imply cross-play or shared progression; those require explicit service and security design.
- Verify current platform policies before implementing permissions, account handling, monetization, or external links.

## Examples
- A desktop keyboard action maps to a context-aware touch interaction and controller action through a shared input command layer.
- A platform file API is wrapped by a save-storage adapter that reports unavailable storage and safe retry states.
- A graphics feature unsupported by an entry-level target uses a tested fallback material while preserving gameplay readability.

## Validation
- The feature parity matrix is complete and every deviation has a documented reason.
- Critical player journeys behave consistently or have approved platform-specific alternatives.
- Save, permissions, pause/resume, input, audio, rendering, and network behavior are tested on destination hardware.
- Native dependencies and plugin architectures match the target runtime.
- Platform failures degrade safely and do not silently lose player data.
- The port report identifies exact devices, OS/runtime, engine revision, and untested areas.

## Gotchas
- Port compiles but cannot launch → runtime/plugin/architecture mismatch → validate final package on target hardware.
- Mouse-only menu on touch platform → input assumptions leaked into UI → implement semantic navigation paths.
- Save path copied from desktop → sandbox/permission mismatch → use documented platform storage abstraction.
- Feature silently removed → undocumented parity gap → list unavailable/adapted behavior explicitly.
- Editor simulation passes → target-specific failure remains → test physical devices and packaged builds.

## Resources
- Unity platform-dependent compilation: https://docs.unity3d.com/Manual/PlatformDependentCompilation.html
- Roblox cross-platform development: https://create.roblox.com/docs/projects/cross-platform
- Godot exporting projects: https://docs.godotengine.org/en/stable/tutorials/export/
- Unreal platform development: https://dev.epicgames.com/documentation/en-us/unreal-engine/platform-development
- Read the destination platform's current SDK, store, lifecycle, and certification references before implementation.

## Related skills
- 079 Mobile Game Optimization — owns sustained mobile performance and device lifecycle quality.
- 083 Regression and Compatibility Testing — verifies behavior across the declared support matrix.
- 084 Build and Release Engineering — packages and distributes the port.
- 048 Inventory Architecture and 054 Save and Load Architecture — preserve item and save contracts across platforms.

## Version notes
Last reviewed: 2026-12-26. Platform APIs, SDK minimums, plugin support, and distribution policies change; validate against the exact destination runtime.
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