---
name: 028-procedural-animation
description: >
  Builds runtime-generated character motion layered with authored clips: secondary
  motion, procedural locomotion adjustments, look direction, lean, additive pose
  offsets, contact response, and motion constraints. Use when character movement
  needs responsive procedural motion beyond fixed clips. Not for motion matching,
  facial performance, rig asset creation, or a standalone inverse-kinematics solver.
---

# Procedural Animation

## Outcome

Create stable, controllable runtime motion that complements authored animation and responds to gameplay state. Own procedural pose generation and the blending contract with authored animation; delegate pose-database search, facial systems, rig asset production, and specialized IK solving.

## When to use

Use for secondary motion, procedural look direction, body lean, stride adjustment, dynamic pose offsets, procedural idle variation, gameplay-driven pose layers, and responsive motion that cannot be represented cleanly by a fixed clip alone.

### Not for

- Motion database search and pose selection: 029-motion-matching-systems.
- Dedicated foot/hand reach and constraint solving: 032-inverse-kinematics.
- Facial animation and expression: 030-facial-animation-and-expression.
- Skeleton/skin authoring: 046-character-rigging-pipeline.
- Animation state graph architecture: 031-animation-state-machine-design.

## Required inputs

- Engine/version, animation runtime, rig hierarchy, skeleton proportions, and target platforms.
- Authored base clips and their coordinate/root-motion conventions.
- Which joints/bones may be modified and which layers have priority.
- Gameplay inputs: velocity, acceleration, grounded state, turn rate, aim/look target, surface/contact data.
- Update timing: render, animation, fixed physics, and network replication policy.
- Motion quality targets, maximum pose correction, animation budget, and reproduction examples.

## Workflow

1. **Inspect the rig and animation pipeline.** Confirm bone names, local axes, bind pose, retargeting, root motion, update order, and which system currently writes each transform.
2. **Define exclusive bone ownership.** Create a layer/priority map so base animation, additive clips, procedural offsets, IK, and ragdoll do not overwrite one another.
3. **Choose procedural inputs.** Consume stable gameplay values such as velocity, acceleration, turn intent, contact, and look target. Avoid reading visual transforms that are themselves outputs of the procedural layer.
4. **Choose a motion model.** Use spring-damper response for secondary movement, bounded interpolation for look/lean offsets, phase-based stride adjustments for locomotion, or a deterministic rule model for simple variation.
5. **Normalize coordinate spaces.** Define whether calculations use world, root, component, or bone-local axes. Convert once at the boundary and document sign conventions.
6. **Design bounded outputs.** Clamp rotation, translation, angular velocity, and blend weights. Invalid input must fall back to the last safe pose or neutral offset.
7. **Separate base pose and procedural delta.** Evaluate authored animation first, compute procedural deltas from inputs, then blend them using documented layer weights and masks.
8. **Respect update order.** Align physics-derived input sampling with animation evaluation; avoid one-frame feedback loops and mixing render delta with fixed-step state without an explicit interpolation policy.
9. **Handle discontinuities.** Reset or damp procedural state on teleport, respawn, cutscene ownership change, ragdoll handoff, and large time jumps.
10. **Support deterministic variants.** Use per-character seeded variation where repeatability matters; do not use arbitrary per-frame randomness that causes jitter.
11. **Add debug visualization.** Display input vectors, joint axes, procedural delta, layer weights, and clamp/constraint activations.
12. **Profile at scale.** Count modified bones, characters, allocations, and per-frame math. Skip inactive layers and use distance/importance LOD.
13. **Verify across motion extremes.** Test idle, acceleration, braking, sharp turns, slopes, jumps, moving platforms, low frame rate, and blend transitions.

## Procedural layer contract

Each layer should state:
- Input source and update timestamp.
- Output bones/controls and coordinate space.
- Priority relative to authored animation, IK, and physics.
- Maximum positional/angular correction.
- Blend-in/out behavior and reset trigger.
- Whether the result is deterministic and replicable.
- Fallback when inputs or rig references are invalid.

Procedural layers should output deltas where possible, rather than becoming a second base-pose author.

## Motion stability rules

- Use critically damped or otherwise deliberately tuned smoothing where appropriate; test response time against desired responsiveness.
- Clamp sudden input spikes and handle invalid/NaN values before writing transforms.
- Do not integrate render-frame delta into a fixed-step state twice.
- Keep local-axis assumptions consistent across differently oriented rigs.
- Avoid feeding output transforms back as the next frame's target without separating reference pose from final pose.
- Reset state on teleport/respawn rather than letting springs pull a character toward an obsolete position.

## Technical guidance

Keep procedural pose offsets separate from the authored base pose and define a single evaluation order. Clamp offsets, use stable damping/time sources, and provide reset behavior for teleports, animation changes, and missing targets.

## Engine integration

- **Unity:** inspect Animator update mode, rigging package order, animation jobs, and root-motion settings. Verify execution order and avoid modifying transforms concurrently with Animator/physics.
- **Roblox Studio:** inspect Motor6D/Animator ownership and allowed client/server animation behavior for the rig. Use constraints or procedural pose APIs only when verified for the current runtime and platform.
- **Godot:** inspect Skeleton3D modification, AnimationTree evaluation, and process priority for the pinned version. Ensure procedural changes run in the correct phase relative to animation evaluation.
- **Unreal Engine:** inspect Anim Blueprint update/evaluate, Control Rig, layered blend per bone, and thread-safety constraints. Keep game-thread data collection separate from animation-thread evaluation as required.
- **Three.js/web:** use the selected skeleton/bone API and update matrices after pose changes. Keep procedural state outside the render loop when it needs fixed-step simulation; interpolate to display time deliberately.

## Examples

- A character adds foot placement and secondary motion after the authored locomotion pose, then fades those offsets when entering a rigid animation state.
- A procedural look-at layer returns to neutral when its target disappears.

## Validation

- Procedural layers do not fight authored animation, IK, or physics ownership.
- Outputs remain within documented joint and motion limits.
- Motion is stable at variable frame rates and during pause/resume.
- Teleport, respawn, and ragdoll transitions reset stale procedural state.
- Character proportions/retargeted rigs do not invert local-axis behavior.
- LOD reduces cost without breaking essential feedback.
- No unbounded allocations occur per character per frame.
- Debug views explain inputs, outputs, blend weights, and clamped values.

## Gotchas

- **Joint snaps on the first frame:** procedural state initializes from an incorrect bind/reference pose.
- **Motion oscillates:** feedback uses the final output as a moving target or spring damping is inadequate.
- **Procedural lean doubles:** two layers apply the same physical intent.
- **Rig works only on one skeleton:** bone-local axes and reference poses were assumed.
- **Motion differs by frame rate:** time step is mixed or integrated inconsistently.
- **Ragdoll recovery pops:** procedural offsets were not reset or blended during ownership handoff.

## Resources

- Unity: [Animation Rigging package](https://docs.unity3d.com/Packages/com.unity.animation.rigging@latest) — rig constraints and layered procedural controls; pin the package version.
- Roblox: [Animator](https://create.roblox.com/docs/reference/engine/classes/Animator) — animation playback ownership and blending.
- Godot: [SkeletonModifier3D](https://docs.godotengine.org/en/stable/classes/class_skeletonmodifier3d.html) — skeleton modification pipeline; verify version availability and evaluation order.
- Unreal: [Animation Blueprints](https://dev.epicgames.com/documentation/en-us/unreal-engine/animation-blueprints-in-unreal-engine) — animation update/evaluation and layered pose processing.
- Three.js: [Skeleton](https://threejs.org/docs/pages/Skeleton.html) — skeletal pose data and bone hierarchy.

## Related skills

- 029-motion-matching-systems owns motion-database search and pose selection.
- 030-facial-animation-and-expression owns facial pose and speech-driven expression.
- 031-animation-state-machine-design owns authored animation graph structure.
- 032-inverse-kinematics owns explicit limb/reach constraints.
- 046-character-rigging-pipeline owns skeleton and skin preparation.

## Version notes

Last reviewed 2026-12-26. Animation update order, rigging packages, animation-thread behavior, and procedural pose APIs vary significantly by engine release. Verify the pinned version and profile the target platform before adopting per-bone procedural work.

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