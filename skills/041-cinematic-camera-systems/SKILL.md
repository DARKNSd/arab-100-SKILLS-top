---
name: 041-cinematic-camera-systems
description: >
  Designs player-facing and cinematic camera behavior: follow/orbit rigs, framing,
  composition, damping, camera collision, lens choices, shot transitions, cutscene
  handoff, and camera feedback. Use when camera movement, framing, or cinematic
  continuity is the primary problem. Not for post-process effects or locomotion.
---

# Cinematic Camera Systems

## Outcome

Deliver a camera system with explicit ownership, predictable framing, smooth transitions, collision/occlusion policy, input behavior, and a clear handoff between gameplay and authored cinematics. It must preserve player control expectations and remain readable across screen sizes and camera modes.

This skill owns camera pose, projection, framing, and shot orchestration. It does not own post-processing or the movement of the character being filmed.

## When to use

- A third-person camera clips through walls, oscillates, lags behind, or loses the player.
- Orbit, lock-on, vehicle, spectator, photo, replay, or dialogue cameras need a consistent controller.
- A cinematic needs shot composition, focal length, focus behavior, camera cuts, or sequenced movement.
- Gameplay camera transitions pop, retain stale input, or fight a cutscene camera.
- Camera shake or impact motion needs limits and centralized ownership.
- Split-screen, picture-in-picture, or multiple viewports need deterministic priority.

### Not for

- Character movement, grounding, and collision response: use [003 Character Controller Engineering](../003-character-controller-engineering/SKILL.md).
- Animation state selection: use [031 Animation State-Machine Design](../031-animation-state-machine-design/SKILL.md).
- Screen-space effects and color grading: use [042 Post-Processing and Color Pipeline](../042-post-processing-and-color-pipeline/SKILL.md).
- Render-pass scheduling: use [033 Rendering Architecture](../033-rendering-architecture/SKILL.md).

## Required inputs

- Engine/version, camera framework/package version, target platforms, and display aspect ratios.
- Camera modes, priorities, player input mapping, and gameplay state activating each mode.
- Character/vehicle target transforms, follow offsets, desired framing, and movement speeds.
- Level collision geometry, camera obstruction masks, safe distances, and shoulder/aim offsets.
- Cinematic references, shot duration, subject list, lens/framing intent, and timeline ownership.
- Multiplayer spectator/replay requirements and whether the camera is client-only.
- Reproduction steps for clipping, jitter, snapping, disorientation, or transition errors.

## Workflow

1. Inspect active cameras, controllers, camera stacks, update loops, and scripts that write camera transforms.
2. Identify one camera-pose owner for each mode. Remove competing transform writers or define a strict composition order.
3. Build a mode map: gameplay follow, aim/lock-on, vehicle, dialogue, spectator, cinematic, and fallback.
4. Define target selection, pivot, offset, projection, field of view/orthographic size, and framing guides.
5. Select damping behavior and update timing. Match the camera update stage to target movement and animation.
6. Add obstruction handling using a documented collision mask, desired camera radius, and recovery behavior.
7. Design mode transitions with duration, easing, blend source, interruption policy, and input carry-over rules.
8. Compose cinematic shots using screen-space subject placement, headroom, lead room, focal length, focus target, and camera movement.
9. Route camera shake/impulses through a bounded layer so effects do not corrupt the base camera pose.
10. Add debug overlays for target, pivot, collision probe, framing guides, active mode, and blend progress.
11. Test moving targets, narrow corridors, rapid direction changes, cutscene interruption, respawn, and viewport resize.
12. Profile camera queries/update frequency and document modes unavailable on lower-tier devices.

## Technical guidance

### Camera ownership and update order

- Separate desired camera pose from final rendered pose. Compose follow, aim, collision correction, shake, and cinematic override in an explicit order.
- Keep gameplay decisions outside the camera update callback. Consume a stable target and mode snapshot.
- Update after target movement has been applied, or use the engine's supported camera stage to avoid one-frame lag.
- Use unscaled time for menu/cinematic transitions only when pause behavior requires it; otherwise use the intended game clock.
- On mode changes, initialize from the current rendered pose when appropriate to avoid snapping.
- Define whether the camera is client-owned in multiplayer. Camera transforms are not authoritative game state.

### Framing, optics, and comfort

- Design framing in screen space. Define subject anchor, dead zone, soft zone, look-ahead, and safe margins.
- Treat focal length/FOV and camera distance as separate composition controls.
- For dialogue, keep eye-lines, subject scale, camera height, and screen direction consistent between reverse shots.
- Use depth of field only when the visual pipeline supports it and gameplay readability is preserved.
- Limit acceleration, angular velocity, and shake amplitude. Cosmetic noise must not obscure navigation or objectives.
- Consider FOV changes on mobile and ultrawide screens; do not rely on one aspect ratio.

### Collision and occlusion

- Use a dedicated camera collision mask that excludes the player and irrelevant triggers.
- Probe from a stable pivot toward the desired camera position. Define behavior for multiple hits, thin walls, ceilings, and narrow gaps.
- Smooth recovery after obstruction without allowing the camera to remain behind geometry.
- Avoid scaling the camera through walls as the only solution; this distorts perspective.
- For shoulder cameras, define a side-switch policy when the current side is blocked.
- Treat transparent/one-way geometry separately when collision does not match visual occlusion.

### Cinematic shot design

- Give every shot a purpose: establish space, reveal information, follow action, emphasize a reaction, or transition focus.
- Use cuts when a continuous move would be confusing; use blends when spatial continuity matters.
- Keyframe subject movement and camera movement together. Moving actors may require focus/target rebinding.
- Define start/end transforms, interpolation curve, lens/focus changes, and cut points.
- Specify what happens if the sequence is skipped, interrupted, or the bound actor is destroyed.
- Restore gameplay camera mode and input through a guaranteed completion/cancel path.

### Engine integration

- **Unity:** Cinemachine provides camera controllers and virtual-camera workflows. Cinemachine 3.x is a distinct package line; upgrading from 2.x can require migration. Pin the package version and read its matching manual.
- **Roblox Studio:** the client Camera is controlled through Workspace.CurrentCamera; camera type, subject, CFrame, and field of view are client-side concerns. Keep server gameplay authority separate.
- **Godot:** Camera3D belongs to a Viewport; only one camera is active per viewport at a time. Make camera handoff explicit and test subviewports independently.
- **Unreal Engine:** use Camera Actors/Camera Components for gameplay and Cine Camera Actor plus Sequencer tracks for authored shots. Define camera cuts and bindings explicitly.
- **Three.js:** PerspectiveCamera and OrthographicCamera define projection, not a full controller. Implement tracking, collision, blending, and resize handling in project code.

## Examples

### Camera mode contract

~~~text
Mode: ThirdPersonFollow
Target: character camera pivot
Projection: perspective, project-defined FOV
Composition: subject anchor and dead-zone bounds
Collision: camera-only mask, desired radius, recovery smoothing
Input: orbit sensitivity and pitch limits
Exit: transition to aim, vehicle, spectator, or cinematic
Fallback: close-follow framing when no safe camera position exists
~~~

This is a design contract, not a built-in engine resource.

## Validation

- Exactly one defined system owns final camera pose per viewport.
- Camera remains outside blocking geometry in corridors, corners, stairs, and ceilings.
- Target remains in the intended screen-space region during normal and high-speed motion.
- Camera motion has no visible one-frame lag, jitter, or discontinuity at mode changes.
- Cutscenes can finish, be skipped, or be interrupted without leaving input disabled or the wrong camera active.
- Subject framing and screen direction remain consistent across dialogue cuts.
- Shake respects amplitude and angular-velocity limits.
- Resize tests cover supported aspect ratios, safe areas, and split-screen/subviewport layouts.
- Record editor-preview checks separately from packaged build and device validation.

## Gotchas

- **Camera jitters behind the player** → update order or multiple pose writers conflict → centralize ownership and align update stages.
- **Camera snaps when entering aim mode** → new mode starts from a hard-coded pose → initialize from the current pose and blend.
- **Camera clips on corners** → one ray or incorrect mask misses obstruction → use an appropriate shape probe and inspect hit filtering.
- **Cutscene ends with no control** → cancellation path does not restore mode/input → implement one guaranteed cleanup path.
- **Subject leaves frame during fast movement** → look-ahead/soft zone is underspecified → tune against velocity and clamp lead distance.
- **Shake makes play unreadable** → effects have no shared limit → use a bounded impulse layer and comfort option.

## Resources

- [Unity Cinemachine 3.1 manual](https://docs.unity3d.com/Packages/com.unity.cinemachine@3.1/manual/index.html) — camera controllers, framing, blending, and package workflows.
- [Roblox Camera reference](https://create.roblox.com/docs/reference/engine/classes/Camera) — client camera properties and control.
- [Godot 4.5 Camera3D](https://docs.godotengine.org/en/4.5/classes/class_camera3d.html) — viewport camera activation and projection.
- [Unreal Engine cinematic cameras](https://dev.epicgames.com/documentation/en-us/unreal-engine/cinematic-cameras-in-unreal-engine?lang=en-US) — Cine Camera Actor, filmback, lens, and focus.
- [Unreal Sequencer camera cuts](https://dev.epicgames.com/documentation/unreal-engine/creating-camera-cuts-using-sequencer-in-unreal-engine) — camera tracks and shot changes.
- [Three.js PerspectiveCamera](https://threejs.org/docs/pages/PerspectiveCamera.html) — projection, FOV, aspect, and clipping planes.

## Related skills

- [003 Character Controller Engineering](../003-character-controller-engineering/SKILL.md) owns character motion and grounding.
- [017 Level Design and Spatial Pacing](../017-level-design-and-spatial-pacing/SKILL.md) owns spatial readability and player paths.
- [033 Rendering Architecture](../033-rendering-architecture/SKILL.md) owns camera/render-pass resource composition.
- [042 Post-Processing and Color Pipeline](../042-post-processing-and-color-pipeline/SKILL.md) owns image effects and final color treatment.

## Version notes

Last reviewed: 2026-12-26. Unity Cinemachine 3.1, Godot 4.5 Camera3D, and Unreal Engine 5.9 cinematic-camera references were checked. Camera APIs and package migrations vary by release. No project camera was runtime-tested.
## GameForge live tools

This specialist is discovered natively by Claude Code and Gemini CLI. Its local executable operations use the shared GameForge MCP server.

### Available operations
- gameforge_inspect_project
- gameforge_read_project_file
- gameforge_create_new_file
- gameforge_validate_project
- gameforge_run_checks
- gameforge_git_status

### Workflow
1. Inspect the selected project with gameforge_inspect_project.
2. Read only relevant bounded files using gameforge_read_project_file; avoid secrets.
3. Follow the specialist's workflow and define ownership, contracts, acceptance tests, and rollback.
4. Edit existing files through the coding client's editor and review the diff. gameforge_create_new_file only creates new files, refuses overwrite, and defaults to dry-run.
5. Run gameforge_validate_project and the smallest relevant gameforge_run_checks profile.
6. Use gameforge_git_status to inspect final changes.

### Evidence
Report actual files, tools, output, test environments, and untested paths. Separate static checks, unit tests, engine builds, editor validation, and live multi-client tests. Never infer success from generated source alone.

### Approval boundary
No deletion, overwriting, data reset, deployment, publishing, or history rewrite through the base tools. Destructive work requires explicit approval and a backup.