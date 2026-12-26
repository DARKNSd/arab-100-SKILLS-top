---
name: 017-level-design-and-spatial-pacing
description: >
  Plans and reviews player-facing level flow: blockouts, landmarks, sightlines,
  route choice, challenge rhythm, encounter spacing, onboarding, navigation clarity,
  and playtest iteration. Use when shaping how a player moves through a level and
  experiences its beats. Not for procedural world generation, dungeon graph
  construction, or terrain technology.
---

# Level Design and Spatial Pacing

## Outcome

Create a level that communicates where to go, offers intentional choices, teaches and tests mechanics at the right moments, and supports the expected emotional/gameplay rhythm. Own the player experience through space, not the technical implementation of terrain or procedural geometry.

## When to use

Use for level blockouts, mission flow, player navigation, sightline design, encounter placement, pacing, onboarding spaces, checkpoints, exploration loops, and evaluating why a level feels confusing, flat, unfair, or repetitive.

### Not for

- World/region generation algorithms: 011-procedural-world-generation.
- Terrain representation and collision: 012-terrain-and-landscape-systems.
- Artificial room/corridor grammar: 016-dungeon-and-interior-generation.
- Enemy decision logic: 022-enemy-encounter-ai.
- Camera implementation: 041-cinematic-camera-systems.

## Required inputs

- Game genre, player verbs, movement capabilities, camera behavior, and interaction range.
- Target level length, player skill assumptions, difficulty curve, and intended emotional beats.
- Required objectives, optional discoveries, checkpoints, multiplayer constraints, and fail/retry behavior.
- Available mechanics, enemies, hazards, props, and traversal systems.
- Engine/editor version, blockout tools, navigation/debug tools, and target platform.
- Existing level or reference footage, playtest notes, and measurable failure points.

## Workflow

1. **Define the experience promise.** State what the player should learn, feel, decide, and achieve during the level.
2. **List player verbs and constraints.** Identify movement, interaction, combat, stealth, traversal, camera, and accessibility limits. Design to the actual controller.
3. **Create a beat map.** Sequence introduction, safe practice, escalation, decision, mastery test, recovery, and payoff. Adjust for the genre; avoid a formula when it harms the experience.
4. **Sketch route topology.** Mark critical path, optional routes, loops, gates, shortcuts, sightline links, and backtracking.
5. **Block out at player scale.** Use simple geometry with accurate collision, doorway sizes, cover dimensions, jump distances, and camera clearance.
6. **Design visual guidance.** Establish landmark hierarchy, contrast, framing, lighting cues, silhouette, and readable affordances. Avoid relying on color alone.
7. **Place challenge deliberately.** Align enemy/hazard pressure, resource availability, arena shape, entry/exit control, and recovery opportunities with player knowledge.
8. **Protect decision space.** Give players time and visibility to understand consequential choices; avoid simultaneous unseen threats and unclear interactables.
9. **Add checkpoints and failure recovery.** Define restart point, retained progress, resource reset, and expected retry time.
10. **Instrument playtests.** Record navigation hesitation, wrong turns, missed objectives, damage/death locations, time-to-complete, route selection, and player explanation.
11. **Iterate from evidence.** Change one or two spatial variables at a time and compare sessions; do not redesign based only on the designer's memory.
12. **Validate accessibility and platform.** Test alternate control schemes, camera comfort, text/interaction legibility, and target-device performance.

## Spatial design principles

- **Readable hierarchy:** primary route, optional route, and background dressing must have distinguishable visual priority.
- **Landmarks:** use memorable shapes, silhouettes, sound/lighting cues, and repeated references to support orientation.
- **Sightline intent:** ensure a player can see the next goal, a useful clue, or a safe planning point when appropriate; conceal deliberately, not accidentally.
- **Route cost:** compare time, risk, resource cost, and information value across route choices.
- **Challenge fairness:** telegraph hazards and mechanics before requiring mastery, unless surprise is an explicit design goal.
- **Breathing space:** alternate pressure with safe observation, reward, or recovery.
- **Camera-aware composition:** test the actual camera; third-person obstruction and top-down readability differ.
- **Multiplayer circulation:** account for spawn fairness, sightline abuse, congestion, and teammate visibility when relevant.

## Playtest evidence

Capture both quantitative and qualitative observations:
- Completion time and objective completion rate.
- Wrong turns, idle/hesitation windows, and backtracking.
- Damage/failure clusters and whether players understood the cause.
- Optional content discovery and route choice.
- Player explanation of the intended goal without prompting.
- Device/input mode and whether a failure was design-, control-, or performance-related.

A metric is useful only when its interpretation is clear. Do not label hesitation as confusion without checking what the player was doing.

## Technical guidance

Design around player goals, sightlines, landmarks, risk/reward choices, and pacing beats. Prototype with blockout geometry first, validate routes through observation, and distinguish intended challenge from navigation confusion.

## Engine integration

- **Unity:** use ProBuilder or the project's blockout tools, Gizmos, profiler, and play mode; preserve scale and collider behavior when replacing blockout art.
- **Roblox Studio:** test at real avatar scale and camera settings; use Team Test for multiplayer flow and check network ownership/replication where it affects navigation.
- **Godot:** use graybox scenes, collision layers, navigation visualization, and remote inspector tools; check the actual camera/controller combination.
- **Unreal Engine:** use blockout geometry, editor viewport/player start testing, navigation visualization, and World Partition only where map scale requires it.
- **Three.js/web:** build an explicit debug/blockout mode, visible bounds and collision proxies, and repeatable route replay or input scripts for browser playtests.

## Examples

- A blockout test compares the intended critical path with actual player routes and notes where players miss the next landmark.
- An exploration loop offers a visible return route and a meaningful optional detour without blocking the main objective.

## Validation

- New players can identify the primary goal without an unexplained verbal instruction.
- Critical paths are traversable with the shipped movement and camera systems.
- Optional routes communicate their risk/reward and rejoin the main flow intentionally.
- Challenge escalation matches the mechanics already taught.
- Checkpoints reduce unnecessary repetition without removing meaningful consequences.
- Playtest results include recorded observations and a documented change based on evidence.
- The level remains readable at expected resolution, field of view, and device performance.
- Multiplayer levels are tested with the intended player count where applicable.

## Gotchas

- **Players miss the obvious route:** visual hierarchy or framing competes with the intended destination.
- **Blockout feels good but final art does not:** scale, silhouette, lighting, or collision changed during art replacement.
- **Players die without understanding why:** threat telegraph, line of sight, or cause/effect feedback is unclear.
- **A level is long but not deep:** repeated travel lacks new decisions, changing context, or meaningful rewards.
- **Metrics contradict playtest comments:** segment results by input/device/experience and observe sessions before changing the design.
- **Multiplayer spawns are unfair:** test sightlines and travel time for every spawn, not only the designer's route.

## Resources

- Unity: [ProBuilder manual](https://docs.unity3d.com/Packages/com.unity.probuilder@latest) — graybox and iterative level blockout; pin the package version.
- Roblox: [Studio testing modes](https://create.roblox.com/docs/studio/testing-modes) — solo and multiplayer test workflows.
- Godot: [Using navigation meshes](https://docs.godotengine.org/en/stable/tutorials/navigation/navigation_using_navigationmeshes.html) — visualize and validate walkable spaces.
- Unreal: [Level design documentation](https://dev.epicgames.com/documentation/en-us/unreal-engine/level-design) — editor-level layout and iteration concepts.
- Three.js: [Raycaster](https://threejs.org/docs/#api/en/core/Raycaster) — useful for debug selection and interaction probes in a custom blockout tool.

## Related skills

- 016-dungeon-and-interior-generation builds room/corridor topology.
- 024-navigation-and-pathfinding owns runtime pathfinding.
- 022-enemy-encounter-ai owns enemy decisions and encounter roles.
- 041-cinematic-camera-systems owns camera behavior and cutscene implementation.
- 074-accessibility-engineering owns configurable accessibility features.

## Version notes

Last reviewed 2026-12-26. Level-design principles are engine-neutral; editor workflows, blockout packages, camera tools, and navigation visualizers are version-specific. Validate the final layout with the actual shipped camera/controller and target hardware.

## GameForge live tools

Native Agent Skill for Claude Code and Gemini CLI. Local operations run through the shared GameForge MCP server; this file is not executable by itself.

### Available operations
- gameforge_inspect_project
- gameforge_read_project_file
- gameforge_create_new_file
- gameforge_validate_project
- gameforge_run_checks
- gameforge_git_status
- gameforge_check_asset_manifest

### Execution workflow
1. Call gameforge_inspect_project and verify project root, engine and structure.
2. Use gameforge_read_project_file for bounded source/config inspection; never request secrets.
3. Follow the specialist workflow and define ownership, interfaces, acceptance checks and rollback.
4. Edit existing files with the client's native editor and review the diff. gameforge_create_new_file creates only new files, refuses overwrites and defaults to dry-run.
5. Run gameforge_validate_project and the narrowest suitable gameforge_run_checks profile. Mark unavailable engine tools as not run.
6. Use gameforge_git_status to report the final branch and working tree.

### Evidence required
- Report actual files, behavior, checks run and results.
- Separate static review, unit tests, engine build/editor launch and live multiplayer tests.
- For networking, verify server authority and observer convergence separately.
- File creation alone is not proof of a working feature.

### Safety boundary
No deletion, overwrite, database reset, deployment, publishing or history rewriting through these tools. Destructive actions need approval and a recovery point.