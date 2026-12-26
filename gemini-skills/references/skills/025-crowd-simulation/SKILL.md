---
name: 025-crowd-simulation
description: >
  Designs multi-agent movement at crowd scale: local avoidance, density flow,
  group movement, formation spacing, bottleneck handling, agent LOD, and stable
  large-population updates. Use when many characters move through shared spaces and
  collide, bunch up, oscillate, or block one another. Not for one-agent route
  finding, individual NPC decisions, or authored level pacing.
---

# Crowd Simulation

## Outcome

Coordinate many moving agents so their combined motion is stable, performant, and readable. Own group-scale movement coordination, local separation/avoidance policy, flow density, and crowd performance. Individual route selection and character physics remain separate systems.

## When to use

Use for crowds, civilians, spectators, herds as moving groups, mass NPC traffic, formation spacing, queues, bottlenecks, and debugging congestion or oscillation among many agents.

### Not for

- Computing an individual agent's route: 024-navigation-and-pathfinding.
- Choosing an NPC's goal or behavior: 021-npc-behavior-architecture.
- Player character locomotion: 003-character-controller-engineering.
- Whole-level spatial readability: 017-level-design-and-spatial-pacing.
- Creature ecology/population growth: 097-ecosystem-and-creature-simulation.

## Required inputs

- Engine/version and chosen navigation/physics packages.
- Expected total/active agent counts, agent radius/height, speed distribution, and update rates.
- Movement environment: open areas, corridors, doors, stairs, lifts, moving platforms, and one-way passages.
- Group semantics: independent crowd, queue, flock-like group, formation, or directed evacuation as a game mechanic.
- Collision/avoidance fidelity, visual density, target device, frame budget, and memory budget.
- Whether agents are local-client visuals or authoritative multiplayer/gameplay entities.

## Workflow

1. **Measure the scenario.** Record active agents, density, bottleneck width, average speed, frame time, route-query cost, and the exact congestion symptom.
2. **Separate global route from local motion.** Navigation supplies a route or flow direction; crowd simulation supplies short-horizon steering/separation; the movement controller applies the result.
3. **Choose a representation.** Use individual agents for small interactive groups, flow fields for large similar-direction populations, density grids for broad crowd pressure, or hybrid tiers for mixed importance.
4. **Define neighbor queries.** Use spatial hashing, grids, trees, or engine-supported neighbor data. Bound query radius and maximum neighbors; avoid testing every pair in a large population.
5. **Set movement constraints.** Record personal radius, preferred speed, acceleration, turn rate, collision response, and allowed overlap tolerance.
6. **Add local avoidance.** Use a bounded prediction horizon and clear priority policy. Ensure avoidance does not push agents through forbidden areas or break their route goals.
7. **Handle bottlenecks.** Add capacity/queue rules at narrow doors, bridges, elevators, and stairs. Decide who yields and how long they may wait before replanning.
8. **Coordinate groups.** Use a group anchor/flow target with soft spacing constraints; define when agents may split, rejoin, or abandon formation.
9. **Prevent oscillation.** Use hysteresis, stable neighbor ordering, bounded steering changes, and deterministic tie-breaking where replay/networking requires it.
10. **Apply crowd LOD.** Reduce decision, sensing, animation, and collision update rates by importance/distance; preserve essential gameplay and safety constraints.
11. **Separate visual density from authoritative agents.** Decorative far crowds can use impostors/instancing or client-local motion only when they cannot affect gameplay.
12. **Instrument bottlenecks.** Visualize neighbor counts, density, preferred versus actual velocity, avoidance forces, queue waits, and stalled-agent causes.
13. **Stress test.** Test crowd spawn/despawn bursts, narrow passages, opposing flows, moving obstacles, fast goal changes, and maximum density.
14. **Profile target hardware.** Measure worst-frame spikes, not only average frame time. Establish a hard agent/query budget.

## Core data and behavior

A crowd agent should expose stable ID, position, velocity, preferred velocity, radius, priority class, current route/flow target, and active state.

A local steering solution should be bounded and explainable:
- Preferred movement from route or group goal.
- Separation from nearby agents.
- Obstacle avoidance from valid collision/navigation data.
- Queue/priority constraints at bottlenecks.
- Acceleration and turn-rate limits from the movement controller.

Do not let the avoidance solver silently rewrite the global destination or gameplay state.

## Group and density rules

- Independent crowds may use local avoidance with route-level coordination.
- Queues require an explicit ordering and slot ownership rule.
- Formations need a leader/anchor contract and a defined split/rejoin policy.
- Large homogeneous flows may be represented by a grid/flow field rather than one full AI graph per visual person.
- Use stable IDs and deterministic update ordering when identical input must produce repeatable results.
- Define what happens when crowd density exceeds capacity: queue, reroute, slow, despawn cosmetic agents, or reject additional spawns.

## Technical guidance

Use a clear fidelity hierarchy: global flow, group/formation coordination, local avoidance, and individual movement. Bound neighbor queries and update frequency; prevent separation forces from overriding hard navigation and collision constraints.

## Engine integration

- **Unity:** inspect AI Navigation plus any local-avoidance package in use. Profile NavMeshAgent avoidance quality and agent count; do not assume it solves arbitrary high-density crowds.
- **Roblox Studio:** benchmark server/client physics and instance replication at target avatar counts. Use simplified non-authoritative visual crowds where appropriate; keep gameplay-critical collisions and outcomes authoritative.
- **Godot:** inspect NavigationServer avoidance and the current NavigationAgent3D status in the exact version. Measure physics-frame processing with the actual number of agents before enabling avoidance globally.
- **Unreal Engine:** inspect Detour Crowd, Mass Entity/related systems if enabled, and project-specific agent support; verify which features are available in the shipping target and plugin setup.
- **Three.js/web:** Three.js is not a crowd simulator. Implement spatial neighbor indexing and steering in application code or use a verified library; batch visual agents with instancing and keep simulation data independent of meshes.

## Examples

- A crowd flows toward an exit while local avoidance prevents overlap and preserves a reserved accessible lane.
- Distant crowd groups update at a lower rate but retain stable density and route intent when players approach.

## Validation

- Agents avoid overlap within the declared tolerance without jittering or freezing.
- Opposing flows and bottlenecks resolve using a documented queue/yield policy.
- Group members maintain spacing and recover after temporary obstruction.
- Local avoidance does not push agents through walls or forbidden zones.
- Agent LOD preserves gameplay-critical behavior.
- Complexity and frame time stay within target budgets at peak population.
- Spawn/despawn bursts do not cause unbounded neighbor-query spikes.
- Multiplayer visual approximations cannot alter authoritative game outcomes.

## Gotchas

- **Agents vibrate in place:** avoidance horizon, update ordering, or steering correction is unstable.
- **Crowd blocks a doorway forever:** no capacity/queue/yield policy exists.
- **Agents leave their intended route:** local steering has too much authority over global navigation.
- **Frame time rises quadratically:** neighbor search is doing all-pairs comparisons instead of spatial filtering.
- **Far crowds still consume full AI cost:** visual agents and gameplay agents have no LOD tiers.
- **Formation never reforms:** split/rejoin rules and stable group slots are undefined.

## Resources

- Unity: [AI Navigation](https://docs.unity3d.com/Manual/com.unity.ai.navigation.html) — navigation surfaces and agent infrastructure; benchmark crowd-specific avoidance separately.
- Roblox: [Physics](https://create.roblox.com/docs/physics) — physical constraints and network ownership to account for in crowd movement.
- Godot: [NavigationAgent3D](https://docs.godotengine.org/en/stable/classes/class_navigationagent3d.html) — avoidance settings; verify current experimental status and performance.
- Unreal: [Mass Entity](https://dev.epicgames.com/documentation/unreal-engine/overview-of-mass-entity-in-unreal-engine?lang=en-US) — large-scale entity processing; confirm URL/version and enabled plugins in project documentation before use.
- Three.js: [InstancedMesh](https://threejs.org/docs/#api/en/objects/InstancedMesh) — efficient repeated crowd rendering, not simulation.

## Related skills

- 021-npc-behavior-architecture owns individual agent decisions.
- 024-navigation-and-pathfinding owns route data and path queries.
- 003-character-controller-engineering owns physical movement execution.
- 017-level-design-and-spatial-pacing owns intended player routes and chokepoint design.
- 097-ecosystem-and-creature-simulation owns population/ecology dynamics outside movement.

## Version notes

Last reviewed 2026-12-26. Crowd avoidance and large-agent frameworks vary substantially by engine, package, and platform. Verify exact module availability and benchmark a representative peak-density scene before choosing a production architecture.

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