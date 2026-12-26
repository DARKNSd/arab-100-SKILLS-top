---
name: 070-footstep-and-surface-audio
description: Build responsive footstep systems using animation events, physical surface classification, material-specific variations, and movement context.
---

# Footstep and Surface Audio

## Outcome
Deliver contact sounds that match actual movement, surface, speed, footwear, and gameplay state without duplicate or mistimed playback.

## When to use
- Add walk, run, sprint, sneak, landing, jump-off, slide, and surface-contact audio.
- Select sounds from terrain, physics materials, or tagged gameplay zones.
- Support different rigs, footwear, creatures, and movement modes.
### Not for

Do not use this skill for full animation systems, character controller physics, or all-purpose spatial audio.

## Required inputs
- Character rig and animation system.
- Foot contact markers, animation events, or procedural contact signals.
- Surface taxonomy and mapping from collision/terrain data to audio categories.
- Movement states, speed ranges, character variants, and mix.
- Variation assets, concurrency limits, and performance budget.

## Workflow
1. Define contact types: left/right step, shuffle, landing, jump-off, slide, climb, and creature contacts.
2. Choose one authoritative trigger per animation path: animation notify, contact curve, or procedural ground contact.
3. Prevent the same step firing from both animation events and fallback timers.
4. At contact, resolve foot position and query ground with filtered ray/shape tests or trusted locomotion data.
5. Classify the hit surface using stable material IDs, terrain layers, or gameplay tags.
6. Normalize raw materials into a compact taxonomy: stone, wood, metal, soil, grass, sand, snow, water, and soft interior.
7. Define fallback for missing hit data, moving platforms, stairs, slopes, and streamed terrain.
8. Select variants with controlled randomness; avoid immediate repeats per surface/contact pool.
9. Scale gain/pitch within authored ranges using movement speed and contact weight.
10. Account for animation cadence; do not simply scale volume with speed.
11. Attach emitter at contact position or character root according to spatial precision needs.
12. Add concurrency/distance rules so crowds do not create excessive identical events.
13. Handle animation blends, interrupted locomotion, ragdoll, teleport, and respawn.
14. Visualize contact marker, ground hit, resolved surface, selected clip, and trigger reason.
15. Test combinations of locomotion, surface, slope, and character variant in a repeatable map.

## Technical guidance
- Author animation events at audible contact, not arbitrary equal intervals.
- Procedural contact needs a stable ground signal and hysteresis to prevent chatter.
- Filter out own colliders, triggers, and non-walkable decorative geometry.
- Prefer stable surface IDs over parsing material display names.
- Use deterministic seeds in automated tests and controlled randomization in live playback.
- Decouple surface mapping from animation asset paths so rigs can share data.
- For moving platforms, sample the supporting surface and consider relative motion.
- Treat landing as a separate event based on contact velocity/weight.
- Unity Animation Events/Physic Materials, Unreal Anim Notifies/Physical Materials, Godot AnimationPlayer/PhysicsMaterial, and Roblox materials/raycast results differ; verify exact APIs.
- Reset spatial blend, pitch, filters, and routing when reusing pooled sources.

## Examples
- Alternating run contacts query the floor and select a non-repeating clip for the resolved surface.
- A character moves from wood to stone; the next step uses the stone pool immediately.
- A heavy landing chooses a different layer from an ordinary step.

## Validation
- Onset aligns with visible contact for walk/run/sprint.
- Airborne and ragdoll states do not emit ordinary steps.
- Mapping works on terrain, mesh colliders, moving platforms, and streamed areas.
- No duplicates occur during animation blending or fallback.
- Variations avoid obvious rapid repeats and respect voice budgets.
- Debug data explains each selected surface and clip.

## Gotchas
- Animation retiming can move events away from visible foot plant.
- Raycasts may hit triggers, foliage, or the character unless filtered.
- Material names are unstable identifiers.
- Excessive pitch variation makes surfaces sound inconsistent.
- Landing and first walking step can overlap after a jump.

## Resources
- Unity Animation Events: https://docs.unity3d.com/Manual/script-AnimationWindowEvent.html
- Unreal Animation Notifies: https://dev.epicgames.com/documentation/en-us/unreal-engine/animation-notifies-in-unreal-engine
- Godot AnimationPlayer: https://docs.godotengine.org/en/stable/classes/class_animationplayer.html
- Roblox raycasting: https://create.roblox.com/docs/workspace/raycasting

## Related skills
- 003 Character Controller Engineering
- 028 Procedural Animation
- 067 Game Audio Architecture
- 068 Spatial Audio and Acoustics

## Version notes
Animation event, material, and raycast APIs vary by engine version. Verify exact names and event timing in the target release.

## GameForge live tools

Native Agent Skill for Claude Code and Gemini CLI. Real local helper operations run through the shared MCP server.

### Available operations
- gameforge_inspect_project
- gameforge_read_project_file
- gameforge_create_new_file
- gameforge_validate_project
- gameforge_run_checks
- gameforge_git_status

### Workflow
1. Inspect project root and engine with gameforge_inspect_project.
2. Read bounded relevant files using gameforge_read_project_file; avoid secrets.
3. Execute this specialist's workflow with explicit ownership, interfaces, budgets, acceptance checks, and rollback.
4. Edit existing source with the coding client's native editor and inspect the diff. gameforge_create_new_file creates only new paths and refuses overwrite.
5. Run gameforge_validate_project and the most focused gameforge_run_checks profile.
6. Check the final repository state with gameforge_git_status.

### Evidence
Report actual file changes, checks, output and untested platform/runtime cases. Static checks do not prove engine rendering or gameplay. Do not claim a performance improvement without measurements.

### Approval
No delete/overwrite, arbitrary shell, data reset, deployment, publishing or history rewrite is exposed. Ask before destructive changes.