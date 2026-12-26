---
name: 024-navigation-and-pathfinding
description: >
  Builds game navigation data and path-query systems: NavMesh/grid graphs, agent
  dimensions, area costs, links, dynamic obstacles, partial paths, repathing,
  traversal handoff, and navigation debugging. Use when NPCs cannot find or follow
  valid routes. Not for player locomotion physics, level layout design, or crowd-level
  movement coordination.
---

# Navigation and Pathfinding

## Outcome

Provide reliable route queries and navigation data that match the actual walkable world and agent dimensions. Own navigation representation, route computation, query policy, and failure recovery. Delegate actual character movement and group-level crowd control.

## When to use

Use for NavMesh/grid creation, path queries, agent radius/height, step/slope, off-mesh links, dynamic obstacles, blocked-path recovery, partial routes, navigation layers, and debugging why an NPC cannot reach a destination.

### Not for

- Player movement/controller physics: 003-character-controller-engineering.
- Level blockout and player-facing navigation readability: 017-level-design-and-spatial-pacing.
- Multi-agent group flow and density: 025-crowd-simulation.
- NPC behavior selection: 021-npc-behavior-architecture.
- World region loading/unloading: 018-open-world-streaming.

## Required inputs

- Engine/version and navigation package/plugin version.
- World collision/geometry source, walkable surfaces, nav layers/areas, and build settings.
- Agent shape, height, step, slope, jump/climb/fall capabilities, and movement speed.
- Dynamic obstacles, moving platforms, doors, one-way links, and region streaming behavior.
- Query volume, expected agent count, update frequency, and performance budget.
- Exact failure case: start/end positions, path status, debug visualization, and movement-controller output.

## Workflow

1. **Inspect source geometry.** Verify collision, walkable surfaces, navigation layers, modifiers, agent type, and bake/runtime generation settings.
2. **Match navigation to the real agent.** Set radius/height/step/slope according to the actual collision envelope and movement capability, not visual model proportions.
3. **Choose representation.** Use a NavMesh for continuous 3D walkable surfaces; a grid/graph for discrete or tile-based movement; a hierarchical graph for large worlds; or a hybrid with explicit handoffs.
4. **Build and inspect data.** Visualize polygons/cells, off-mesh links, excluded areas, island boundaries, and agent-specific layers.
5. **Define query filters.** State permitted regions, material/area costs, forbidden zones, goal tolerance, and partial-path policy.
6. **Handle path status.** Distinguish success, partial, invalid start, invalid goal, unreachable, stale, and canceled outcomes using the engine's available statuses.
7. **Integrate movement separately.** Return waypoints or steering targets to the movement controller; do not set transforms directly from the path solver unless the framework explicitly owns movement.
8. **Process route progress.** Advance waypoints using tolerance suited to agent radius and speed. Avoid overshoot loops and premature arrival.
9. **Recover from dynamic changes.** React to blocked routes, closed doors, moved obstacles, or streamed-out regions with bounded repath/backoff and fallback goals.
10. **Support special traversal.** Represent jumps, ladders, elevators, doors, and moving platforms as explicit links with preconditions, execution ownership, and completion events.
11. **Handle many agents.** Cache only safe reusable queries; stagger recalculation and use navigation LOD for distant/inactive agents.
12. **Test edge cases.** Check narrow passages, overlapping floors, steep slopes, moving obstacles, world-boundary coordinates, partial paths, and region transitions.

## Navigation data contract

Every query should define:
- Start and goal in the same documented world coordinate frame.
- Agent profile (radius, height, slope, step, movement mode).
- Traversal filter and area costs.
- Goal acceptance radius and partial-path policy.
- Cancellation/deadline behavior.
- Result status, waypoint list, cost/length if available, and nav-data revision.

The movement owner must report whether it actually follows the route. A valid path does not guarantee that a controller can execute it.

## Pathfinding and recovery rules

- Do not recompute every frame; use meaningful goal changes, stale-path signals, blocked events, or bounded intervals.
- Avoid retry storms with backoff and a maximum retry/timeout policy.
- Treat a partial path as a meaningful result, not successful arrival.
- Use stable target positions to prevent tiny target jitter from constantly invalidating paths.
- Rebuild/update navigation only for affected geometry when the engine supports safe partial updates.
- Keep agent dimensions and nav-data build settings consistent.
- Revalidate special-link endpoints after scene/region changes.

## Technical guidance

Separate navigation data generation, route queries, agent dimensions, dynamic obstacle updates, and movement execution. Validate paths against the real collision/traversal contract and provide explicit failure/recovery results for unreachable goals.

## Engine integration

- **Unity:** AI Navigation provides NavMesh surfaces, agents, obstacles, and links; inspect package version and build settings. NavMeshAgent can report stale/partial routes—do not ignore path status.
- **Roblox Studio:** use PathfindingService:CreatePath() with agent parameters and handle compute errors, PathStatus, waypoints, and Path.Blocked. Check current docs before choosing legacy async methods.
- **Godot:** NavigationServer/navigation regions plus NavigationAgent3D provide route queries and avoidance. Current stable documentation labels NavigationAgent3D experimental; verify version, physics-frame calls, and API stability.
- **Unreal Engine:** inspect Navigation System, NavMesh bounds, supported agent configs, links, and dynamic runtime generation settings for the pinned release.
- **Three.js/web:** Three.js core is a renderer, not a complete navigation solution. Select a maintained pathfinding/navmesh library or implement a project-specific grid/graph; document coordinate conversion and movement integration.

## Examples

- A route query for a large agent rejects a passage that is valid only for a smaller agent radius.
- A newly blocked corridor invalidates affected routes and triggers a bounded replanning attempt.

## Validation

- Routes match the agent's real collision dimensions and locomotion limits.
- Successful, partial, invalid, and unreachable outcomes are distinguished.
- A blocked route is recovered without constant recomputation or infinite retry.
- Special links have clear entry/exit ownership and cannot leave agents suspended.
- Navigation debug views agree with actual collision and walkability.
- Multi-floor and narrow-passage cases behave as expected.
- Query/rebuild cost stays inside the declared agent-count budget.
- Navigation correctness is not mistaken for movement-controller correctness.

## Gotchas

- **Agent clips through a narrow gap:** nav-agent dimensions are smaller than the character collider.
- **Agent refuses a visible floor:** source collision/layer was not included in navigation bake.
- **NPC never reaches target:** arrival tolerance is too strict or the controller cannot follow the final segment.
- **NPC repeatedly replans:** target jitter, blocked-event spam, or missing backoff.
- **Path succeeds but movement fails:** solver and controller use different step, slope, or jump capabilities.
- **Agent gets stranded on a link:** traversal action has no timeout, cancellation, or completion acknowledgement.

## Resources

- Unity: [AI Navigation](https://docs.unity3d.com/Manual/com.unity.ai.navigation.html) — NavMesh surfaces, agents, obstacles, and links.
- Roblox: [PathfindingService](https://create.roblox.com/docs/reference/engine/classes/PathfindingService) — CreatePath() and path object API.
- Roblox: [Pathfinding guide](https://create.roblox.com/docs/characters/pathfinding) — waypoint following and blocked-path handling.
- Godot: [NavigationAgent3D](https://docs.godotengine.org/en/stable/classes/class_navigationagent3d.html) — path/avoidance API and current experimental status.
- Unreal: [Navigation System](https://dev.epicgames.com/documentation/en-us/unreal-engine/navigation-system-in-unreal-engine) — navigation data and agent setup.

## Related skills

- 003-character-controller-engineering executes player movement.
- 021-npc-behavior-architecture decides which goal an NPC should pursue.
- 025-crowd-simulation manages many agents moving together.
- 018-open-world-streaming coordinates navigation with region residency.
- 017-level-design-and-spatial-pacing owns player-facing route readability.

## Version notes

Last reviewed 2026-12-26. Unity AI Navigation package versions, Roblox path APIs, Godot navigation stability, and Unreal runtime generation settings change. Verify the project version and test route plus controller behavior in the packaged target.

## GameForge live tools

Native Agent Skill for Claude Code and Gemini CLI. Local operations run through the shared GameForge MCP server; this file is not executable by itself.

### Available operations
- gameforge_inspect_project
- gameforge_read_project_file
- gameforge_create_new_file
- gameforge_validate_project
- gameforge_run_checks
- gameforge_git_status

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