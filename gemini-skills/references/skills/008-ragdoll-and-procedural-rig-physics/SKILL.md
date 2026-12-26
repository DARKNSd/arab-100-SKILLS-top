---
name: 008-ragdoll-and-procedural-rig-physics
description: >
  Designs physical character rigs and animation-to-physics transitions: bone bodies,
  joint limits, collision filtering, partial/full ragdolls, balance recovery, get-up
  states, and physical animation blending. Use when a character collapses into an
  unstable pose, limbs jitter, joints over-rotate, or physics must blend with authored
  motion. Not for cloth, player locomotion controllers, inverse-kinematics posing, or
  enemy decision-making.
---

# Ragdoll and Procedural Rig Physics

## Outcome

Build a stable physical skeleton that can blend with authored animation and recover to a controlled gameplay state. Keep the character's gameplay state, skeleton pose, and physical body state distinct.

## When to use

Use for full or partial ragdolls, physical hit reactions, balance loss, physical animation, joint limits, get-up/recovery behavior, and switching between animation-driven and physics-driven character poses.

### Not for

Do not own player movement, enemy decisions, procedural animation authoring, facial animation, or cloth. Coordinate with the character controller and animation specialists through explicit state and pose handoff contracts.

## Required inputs

- Engine/version and skeletal/rigging hierarchy.
- Bone list, rest pose, scale, and collision proxy setup.
- Which bones simulate and which remain animation-driven.
- Desired trigger, duration, recovery policy, and gameplay state.
- Joint limits, mass distribution, self-collision rules, and allowed floor contacts.
- Whether the physical result is local-only, replicated, or authoritative.

## Workflow

1. **Inspect the skeleton.** Verify bone hierarchy, rest transforms, scale, naming, and animated root. Fix rig problems before tuning physics.
2. **Define simulation coverage.** Choose full ragdoll, upper-body only, limb-only, or a small set of physical bones. Simulating every bone is rarely necessary.
3. **Create proxy bodies.** Fit simple collision shapes to body segments. Keep neighboring bodies from starting in deep overlap and avoid using detailed render meshes as physics colliders.
4. **Build joint relationships.** Align joint anchors and local axes to the rest pose. Set conservative angular limits and validate units and axis conventions.
5. **Tune mass and damping.** Avoid extreme mass ratios between connected bones. Use damping to control residual motion without hiding incorrect anchors or collision overlap.
6. **Filter self-collision.** Disable or selectively enable adjacent-body collisions according to the rig. Check body pairs that can interpenetrate or create solver loops.
7. **Define animation/physics ownership.** At any moment, specify whether animation, physics, or a blend controls each bone. Avoid writing the same transform from two systems in the same evaluation stage.
8. **Implement transitions.** On entering physics, capture the current pose and initialize bodies without a large teleport. On exit, blend toward a valid animation pose and clear stale velocities safely.
9. **Design recovery.** Determine a safe upright pose, ground/support validation, recovery timeout, and fallback if the character is blocked or lacks floor contact. Recovery is a game-state transition, not simply forcing a rotation.
10. **Integrate root and movement.** Decide whether the root follows the physical body, stays controlled by the character controller, or uses a temporary handoff. Prevent the visible skeleton from drifting away from the gameplay capsule.
11. **Handle multiplayer.** Decide which side owns the authoritative character state and how remote pose updates are represented. Avoid replicating every bone at full rate unless measurements justify it.
12. **Verify.** Test varied body scales, contact surfaces, slopes, repeated transitions, recovery, and target-device cost.

## Rig contract

For every simulated bone or body, record:
- Bone/body identity and parent relationship.
- Collision shape and local offset.
- Mass/inertia policy.
- Joint type, anchor, axes, and angular limits.
- Collision filters and excluded pairs.
- Animation influence and physics influence.
- Reset transform and velocity policy.

For every ragdoll transition, define:
- Trigger and allowed gameplay states.
- Whether velocity is inherited from the moving character.
- Which bones enter simulation.
- Whether root motion is frozen, followed, or handed off.
- Minimum and maximum simulation duration.
- Recovery eligibility and failure fallback.

## Animation handoff

A robust transition has three explicit stages:
1. **Enter:** capture the current animated pose, initialize physical bodies to matching transforms, and prevent a one-frame snap.
2. **Simulate:** physics owns the selected bones; non-simulated bones remain driven by the rig or follow their parent.
3. **Recover:** choose a valid recovery pose/orientation, blend back over a defined interval, then re-enable normal animation and movement.

Do not assume the character's forward axis points in the same direction in every rig. Derive orientation from the project's skeleton convention.

## Engine integration

- **Unity:** inspect the rig's Rigidbody/Collider/Joint setup and the project's Animator update order. Ensure the animator and physics system do not fight over bone transforms.
- **Roblox Studio:** inspect the existing character rig type, Motor6D/joint structure, collision groups, and network ownership. Avoid changing default character control without a clear handoff and respawn plan.
- **Godot:** inspect PhysicalBone3D and PhysicalBoneSimulator3D availability and the current Skeleton3D modifier workflow for the pinned version.
- **Unreal Engine:** inspect the skeletal mesh physics asset, physical animation settings, and Chaos behavior. Confirm the character's movement and network roles before changing root ownership.
- **Three.js/web:** Three.js has no built-in ragdoll solver. Use the selected physics library to create one body per chosen bone and synchronize skeleton transforms in a single, documented update stage.

## Technical guidance

Keep gameplay state, skeletal pose, and physical body state as separate contracts. Establish joint and collision stability before tuning recovery, define exactly when animation or physics owns each bone, and reset velocity and constraints during teleport, respawn, and teardown.

## Examples

- A hit reaction enters a partial physical-rig state, blends back to authored animation, and reports completion to the character state owner.
- A full ragdoll recovery validates floor contact and root placement before re-enabling the normal movement controller.

## Validation

- Physics bodies match the animated rest pose before simulation starts.
- Joints remain within configured limits during repeated tests.
- Adjacent bones do not generate persistent collision explosions.
- Enter/exit transitions do not produce visible one-frame snaps.
- Root/capsule and visible skeleton remain acceptably aligned.
- Recovery only occurs when the chosen support and state conditions are valid.
- Respawn, scene unload, and object removal clean up all bodies and joints.
- Networked characters show coherent gameplay state and acceptable remote motion.

## Gotchas

- **Limbs explode at activation:** bodies begin overlapped or joint anchors are misaligned with the captured pose.
- **Skeleton snaps on recovery:** animation reclaims bones before a matching recovery pose and blend are established.
- **Character appears to slide without moving:** the physical skeleton and gameplay root/capsule have competing owners.
- **Joint twists unpredictably:** local axes or rest-pose transforms differ from the assumed rig convention.
- **Ragdoll never settles:** inspect collision self-pairs, mass ratios, damping, and contact geometry.
- **Networked pose looks noisy:** replicate a compact, rate-controlled representation or rely on the engine's supported character movement path instead of streaming every bone blindly.

## Resources

- Godot: [PhysicalBoneSimulator3D](https://docs.godotengine.org/en/stable/classes/class_physicalbonesimulator3d.html) — read for skeletal physical simulation and start/stop behavior.
- Roblox: [BallSocketConstraint](https://create.roblox.com/docs/reference/engine/classes/BallSocketConstraint) — read for attachment alignment and angular limit behavior.
- Unreal: [Physics in Unreal Engine](https://dev.epicgames.com/documentation/en-us/unreal-engine/physics-in-unreal-engine) — read for Chaos rigid-body and physical-animation context.
- Unity: [Ragdoll wizard](https://docs.unity3d.com/Manual/wizard-RagdollWizard.html) — read when creating or inspecting a Unity ragdoll setup.
- Three.js: [Physics](https://threejs.org/manual/pages/physics.html) — read when integrating a separate rigid-body library with a skeleton.

## Related skills

- `003-character-controller-engineering` — movement and root ownership.
- `007-cloth-and-soft-body-simulation` — flexible surfaces.
- `028-procedural-animation` and `031-animation-state-machine-design` — authored/procedural pose control.
- `032-inverse-kinematics` — pose solving without owning the ragdoll solver.

## Version notes

Last reviewed 2026-12-26. Skeletal physics APIs and evaluation order are version-sensitive. Inspect the project's rig type, plugin availability, and engine version before using a specific physical-bone or ragdoll workflow.

## GameForge live tools

Native Agent Skill for Claude Code and Gemini CLI. Local operations run through the shared GameForge MCP server; this file is not an executable program alone.

### Available operations
- gameforge_inspect_project
- gameforge_read_project_file
- gameforge_create_new_file
- gameforge_validate_project
- gameforge_run_checks
- gameforge_git_status

### Execution workflow
1. Call gameforge_inspect_project and verify project root, engine and structure.
2. Use gameforge_read_project_file for bounded source/config inspection; never request credentials or secrets.
3. Follow this skill's process and define state ownership, interfaces, acceptance checks and rollback.
4. Edit existing files with the coding client's native editor and review its diff. gameforge_create_new_file only creates new files, refuses overwrite and defaults to dry-run.
5. Run gameforge_validate_project and the narrowest gameforge_run_checks profile. Report missing engine tools as not run.
6. Use gameforge_git_status to summarize final branch and working tree.

### Evidence required
- Report actual files changed, behavior, tools/checks run and output.
- Distinguish static review, unit tests, engine build, editor launch and live multi-client testing.
- Verify authoritative state and remote-client convergence separately for multiplayer.
- File creation alone does not prove a feature works.

### Safety boundary
Do not delete or overwrite files, reset saves, deploy, publish or rewrite history through these tools. Destructive operations require explicit approval and a recovery point.