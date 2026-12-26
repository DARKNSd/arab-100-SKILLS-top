---
name: 032-inverse-kinematics
description: >
  Designs inverse-kinematics solvers and target constraints for character limbs,
  look-at, foot placement, hand interaction, and rig-aware contact. Use when a
  skeletal chain must reach a target while respecting joint limits, poles, reach,
  and animation blending. Not for complete procedural animation or ragdoll physics.
---

# Inverse Kinematics

## Outcome

Produce stable, rig-aware IK behavior that moves a defined end effector toward a target while respecting chain topology, joint limits, coordinate spaces, and animation ownership. Define unreachable-target behavior and blending with authored animation.

This skill owns solving skeletal reach constraints, not deciding what gameplay action should occur.

## When to use

- Feet must follow slopes, stairs, uneven ground, or moving platforms.
- Hands must reach a handle, tool grip, steering wheel, or interaction point.
- A head or upper body must orient toward a target with controlled joint contribution.
- Elbows or knees flip, limbs stretch, targets jitter, or chains twist unexpectedly.
- Several chains need prioritized contact targets or stable hand/foot placement.

### Not for

- General pose layering and secondary motion: use [028 Procedural Animation](../028-procedural-animation/SKILL.md).
- Physical skeleton simulation and ragdoll recovery: use [008 Ragdoll and Procedural Rig Physics](../008-ragdoll-and-procedural-rig-physics/SKILL.md).
- Route selection: use [024 Navigation and Pathfinding](../024-navigation-and-pathfinding/SKILL.md).

## Required inputs

- Skeleton hierarchy, bind pose, bone naming, chain root, end effector, and joint axes.
- Target coordinate space, transform, update rate, and expected range.
- Solver preference and acceptable CPU/GPU budget.
- Joint limits, pole direction, twist limits, and stretch policy.
- Animation evaluation order and intended influence/weight behavior.
- Contact source (raycast, shape query, authored socket, or gameplay target) and collision filters.
- Representative rigs, including varied limb proportions when supported.

## Workflow

1. Inspect the skeleton hierarchy and bind pose; draw the exact root-to-effector chain.
2. Define the target in a named coordinate space. Convert at system boundaries instead of mixing spaces inside the solver.
3. Define reach, joint limits, pole direction, preferred bend plane, twist handling, and stretch policy.
4. Select the simplest viable solver: analytic two-bone, FABRIK, or CCD.
5. Add unreachable-target handling. Clamp or apply documented stretch; reject invalid/NaN transforms.
6. Smooth target motion or solver output with a time-step-aware method; avoid excessive smoothing in both stages.
7. Resolve contacts from stable queries using correct surface normals and collision filters.
8. Establish evaluation order: authored animation, IK modification, then final rig constraints as required by the engine.
9. Blend IK influence using contact confidence and action phase. Fade out when the target is invalid.
10. Test extreme reach, fast targets, mirrored limbs, rotated characters, uneven terrain, and interruption.
11. Profile representative worst-case character counts and record the solver iteration budget.

## Technical guidance

### Solver selection

- **Analytic two-bone:** suitable for upper-arm/forearm or thigh/shin chains. It is fast, but requires a defined bend plane and policies for targets inside/outside the reachable annulus.
- **FABRIK:** iteratively adjusts joint positions while preserving segment lengths. For longer chains, restore rotations and local constraints after position solving.
- **CCD:** rotates joints iteratively to reduce end-effector error. It is simple, but can twist or converge to an undesirable configuration.
- Compare solver output on the actual rig, joint axes, and constraints rather than choosing by algorithm name alone.

### Constraint and stability rules

- Compare target distance against total chain length. Clamp unreachable targets or handle stretch explicitly.
- Keep pole vectors away from near-collinear configurations. Define a fallback bend direction if projection degenerates.
- Apply limits in the correct local reference frame. Euler clamping without a defined rotation order is not a robust joint-limit model.
- Preserve segment lengths unless stretch is an explicit design choice.
- Filter target motion or use a confidence weight to avoid abrupt target teleportation.
- Use surface normals to orient feet, but clamp extreme slopes and ankle rotation.
- Exclude surfaces that are behind the character or on non-walkable collision layers.

### Contact planning

- Use a short prediction window for foot placement. Do not chase a raycast forever while the foot should be planted.
- Store a planted foot's world contact or platform-relative contact, then release it at a defined gait event.
- For hands, use named grip sockets and offsets rather than arbitrary world coordinates.
- Resolve chain ownership when several systems request the same limb. Define explicit priority between interaction, tool grip, locomotion, and cosmetic look-at.

### Engine integration

- **Unity:** Animation Rigging provides rig constraints layered with Animator output. Check package version and constraint availability against the project manifest.
- **Roblox Studio:** IKControl supports chain root, end effector, target, pole, type, weight, and smoothing. It must be under a Humanoid or AnimationController with an Animator and correctly configured references.
- **Godot:** inspect the installed SkeletonModifier3D and available modifier/IK classes. Verify modifier order in the target release.
- **Unreal Engine:** IK Rig and Control Rig provide editor/runtime rigging workflows. Keep goals, chains, retargeting, and graph integration explicit.
- **Three.js:** core Three.js does not provide a universal character IK stack. Use a project-owned solver or compatible package and verify its write order relative to AnimationMixer.

## Examples

### Reach clamp

Illustrative pseudocode:

~~~text
maxReach = sum(segmentLengths) - safetyMargin
direction = safeNormalize(target - chainRoot)
solvedTarget = chainRoot + direction * min(distance(target, chainRoot), maxReach)
solveChain(solvedTarget, pole, jointLimits)
~~~

A production implementation must handle zero-length vectors, minimum reach, poles, and local-space conversion.

## Validation

- End-effector error stays within a defined tolerance for reachable targets.
- Segment lengths and joint limits stay within tolerance.
- Unreachable targets use documented clamp/stretch behavior without flipping or invalid transforms.
- Mirrored chains bend in expected directions.
- Fast targets do not introduce unacceptable jitter or lag.
- Foot contacts remain planted during their contact interval and release cleanly.
- Animation and IK blend without popping or double-transforming bones.
- Compare iteration counts and frame cost at expected active-rig counts.

## Gotchas

- **Elbow/knee flips** → unstable pole or collinear chain → add a fallback and test singular poses.
- **Unexpected stretching** → unreachable target or incorrect segment lengths → clamp reach and validate bind-pose measurements.
- **IK fights animation** → unclear evaluation order or multiple bone writers → define pose ownership and blend stages.
- **Foot jitters on moving ground** → repeated world-space reacquisition → store platform-relative contact.
- **Hand twists around grip** → missing orientation constraint → define position and orientation goals.
- **Only one rig works** → hard-coded axes/lengths → derive chain data from the skeleton and test varied proportions.

## Resources

- [Roblox inverse kinematics](https://create.roblox.com/docs/animation/inverse-kinematics) — IK concepts and IKControl setup.
- [Roblox IKControl reference](https://create.roblox.com/docs/reference/engine/classes/IKControl) — chain, target, pole, type, weight, and smoothing.
- [Godot 4.5 SkeletonModifier3D](https://docs.godotengine.org/en/4.5/classes/class_skeletonmodifier3d.html) — skeleton modifier stage.
- [Unity Animation Rigging](https://docs.unity3d.com/Packages/com.unity.animation.rigging@1.3/manual/index.html) — constraint-based rigging; confirm package compatibility.
- [Unreal Engine IK Rig](https://dev.epicgames.com/documentation/en-us/unreal-engine/ik-rig-in-unreal-engine) — chains, goals, and retargeting.

## Related skills

- [028 Procedural Animation](../028-procedural-animation/SKILL.md) owns broader procedural pose layers.
- [008 Ragdoll and Procedural Rig Physics](../008-ragdoll-and-procedural-rig-physics/SKILL.md) owns physics-driven skeleton behavior.
- [003 Character Controller Engineering](../003-character-controller-engineering/SKILL.md) owns locomotion and contact intent.

## Version notes

Last reviewed: 2026-12-26. Roblox IKControl and Godot 4.5 SkeletonModifier3D references were checked. Unity package and Unreal rigging features are version-sensitive. No project or rig was available for runtime testing.
## GameForge live tools

This is a native specialist Agent Skill for Claude Code and Gemini CLI. Real local operations are provided by the shared GameForge MCP server.

### Available operations
- gameforge_inspect_project
- gameforge_read_project_file
- gameforge_create_new_file
- gameforge_validate_project
- gameforge_run_checks
- gameforge_git_status

### Required workflow
1. Inspect the target with gameforge_inspect_project and confirm the root and engine.
2. Read relevant bounded files with gameforge_read_project_file; do not request credentials or secrets.
3. Apply the specialist workflow after defining state ownership, interface boundaries, acceptance criteria and rollback.
4. Use native editor tools for existing-file edits and inspect the diff. gameforge_create_new_file only creates new files, refuses overwrite and defaults to dry-run.
5. Run gameforge_validate_project and the narrowest relevant gameforge_run_checks profile.
6. Check final branch and changes with gameforge_git_status.

### Proof of completion
Report exact changes, actual tool calls, test output, and untested runtime cases. Static review, unit testing, engine builds, editor launch, and live multiplayer are separate evidence levels. Do not claim a feature works because its file exists.

### Approval boundary
Do not delete, overwrite, publish, deploy, reset data, or rewrite history through the base MCP tools. Ask for approval and preserve a rollback point for destructive work.