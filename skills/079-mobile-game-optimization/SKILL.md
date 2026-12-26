---
name: 079-mobile-game-optimization
description: >
  Optimize the complete mobile game experience for device tiers, thermal behavior, battery, frame pacing, touch, lifecycle, and platform constraints. Not just memory or asset streaming.
---

# Mobile Game Optimization
## Outcome
Deliver a stable, responsive mobile game across defined device tiers while respecting thermal, battery, memory, frame pacing, touch, and operating-system lifecycle constraints.
## When to use
- Prepare a game for Android/iOS or improve performance on supported phones/tablets.
- Diagnose thermal throttling, battery drain, touch latency, frame pacing, app suspension, or device fragmentation.
- Define scalable device profiles and mobile release acceptance tests.
### Not for
General CPU bottleneck analysis belongs to 076; GPU bottlenecks to 077; memory ownership to 078; asset load sequencing to 080.
## Required inputs
- Minimum and recommended device matrix, OS versions, GPU/CPU tiers, and target frame-rate modes.
- Build type, graphics APIs, resolution, thermal/battery constraints, and platform policies.
- Touch/UI requirements, sensor use, background behavior, and network conditions.
- Profiling captures from physical devices and representative session duration.
## Workflow
1. Define minimum, recommended, and high-end device tiers from actual supported hardware.
2. Establish per-tier CPU, GPU, memory, storage, thermal, and frame-pacing budgets.
3. Build a repeatable device test scene with gameplay load, effects, UI, network, and camera movement.
4. Measure cold start, warm start, sustained play, peak load, battery use, and thermal behavior over meaningful sessions.
5. Configure scalable quality profiles for resolution, shadows, effects, view distance, texture quality, and simulation load.
6. Validate dynamic resolution and frame-rate modes on physical devices; avoid assuming maximum FPS is always best.
7. Tune touch targets, safe areas, aspect ratios, orientation, input latency, and accidental gesture conflicts.
8. Audit memory allocation, texture residency, shader compilation, and background asset activity with 078/080 owners.
9. Reduce unnecessary wakeups, polling, network chatter, and background work when the app is idle or suspended.
10. Handle app pause/resume, audio focus, device rotation, permission changes, and OS process recreation.
11. Test thermal throttling and long-session degradation; use adaptive quality policies with hysteresis rather than rapid oscillation.
12. Validate low-memory warnings and graceful recovery according to platform-supported lifecycle hooks.
13. Check install size, patch size, storage availability, and first-run asset acquisition.
14. Test on real devices across OS versions and network conditions; emulators alone are insufficient for thermal/battery claims.
15. Produce a device-tier report with measured results, known exclusions, and release gates.
## Technical guidance
- Separate short benchmark peaks from sustained thermal performance.
- Do not target a single nominal FPS without considering refresh rate, frame pacing, and device power.
- Dynamic quality changes should be gradual and observable; avoid oscillation around thresholds.
- Use device capability profiles, not model-name assumptions alone.
- Keep touch interaction usable with varied screen sizes, safe areas, and accessibility settings.
- Avoid continuous background polling and unnecessary sensor/network activity.
- Respect OS lifecycle and platform privacy/permission rules; do not assume an app remains alive while backgrounded.
- Verify graphics API, shader variants, compression formats, and plugin compatibility on actual target devices.
- Coordinate CPU/GPU/memory changes with 076, 077, and 078 rather than duplicating their specialist analyses.
## Examples
- A mid-tier device lowers shadow and particle quality after sustained thermal pressure, with a minimum readable quality floor.
- The app resumes from suspension without duplicate network sessions or stuck audio.
- Touch HUD layout adapts to notches and aspect ratios without covering critical controls.
## Validation
- Each declared device tier passes sustained gameplay, not only a short startup benchmark.
- Frame pacing remains within project-defined limits during representative and peak scenes.
- Thermal and battery measurements are recorded on physical devices under repeatable conditions.
- Pause/resume, rotation, permission, audio focus, and low-memory paths are tested.
- Touch controls and safe-area layouts remain usable across supported screen sizes.
- Release report lists tested device/OS combinations and untested exclusions honestly.
## Gotchas
- Test only on flagship device → low-tier failures hidden → test declared minimum hardware.
- Short FPS test passes → thermal throttling appears later → include sustained sessions.
- Max FPS always enabled → excess power use → define tiered frame modes.
- Ignore app suspension → duplicated state on resume → test lifecycle transitions.
- Emulators used for thermal claims → invalid evidence → use physical devices.
## Resources
- Android performance: https://developer.android.com/games/optimize
- Apple game performance: https://developer.apple.com/documentation/xcode/improving-your-app-s-performance
- Unity mobile optimization: https://docs.unity3d.com/Manual/MobileOptimization.html
- Unreal mobile development: https://dev.epicgames.com/documentation/en-us/unreal-engine/mobile-development
## Related skills
- 076 CPU Performance Optimization — CPU frame cost.
- 077 GPU Performance Optimization — rendering cost.
- 078 Memory and Resource Optimization — memory and residency.
- 080 Loading and Asset Streaming Optimization — startup and content acquisition.
## Version notes
Last reviewed: 2026-12-26. Mobile device behavior and platform policies change; validate on the OS/device matrix for the release.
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