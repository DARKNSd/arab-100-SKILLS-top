---
name: 067-game-audio-architecture
description: Architect sound event routing, buses, voice management, asset loading, spatialization hooks, mixing, and audio lifecycle.
---

# Game Audio Architecture

## Outcome
Create a scalable audio runtime that routes sound events predictably, manages voices and assets within budgets, supports mixing, and remains decoupled from gameplay code.

## When to use
- Establish buses, mixer groups, categories, snapshots, and routing.
- Design sound-event APIs and audio ownership/lifecycle.
- Manage voice limits, priority stealing, streaming, pooling, and asynchronous loading.
- Integrate music, dialogue, ambience, UI, and spatial audio.
### Not for

Do not use this skill for interactive music composition, detailed acoustic propagation, or footsteps alone.

## Required inputs
- Target platforms, engine backend, sample rates, channel constraints, and latency needs.
- Sound categories, concurrency rules, priority policy, and mixing requirements.
- Asset formats, memory budgets, streaming policy, and localization.
- Gameplay event model, object lifecycle, pause/time-scale rules, and scene transitions.
- Accessibility, volume controls, and platform certification constraints.

## Workflow
1. Inventory categories: UI, dialogue, music, ambience, environment, character, tools, and feedback.
2. Define stable event identifiers and parameter contracts; gameplay requests semantic events, not raw asset paths.
3. Design bus hierarchy: master, music, dialogue, effects, ambience, and UI.
4. Define volume, ducking, mute, pause, and preference behavior per category.
5. Establish voice budgets by platform/category with priority, concurrency, and stealing/fade rules.
6. Separate one-shots, looping emitters, persistent ambience, and timeline-driven playback.
7. Define asset lifecycle: unloaded, requested, loading, ready, playing, releasing, failed.
8. Preload critical first-interaction sounds; stream long music and ambience where supported.
9. Provide graceful fallback for missing or late assets; never block gameplay waiting for audio.
10. Define ownership by scene, entity, UI, or global service; clean up when owners are destroyed.
11. Define pause behavior independently for gameplay, UI, music, and voice chat.
12. Add mix snapshots for menus, combat, underwater, interiors, and cinematics.
13. Expose parameters for intensity, distance, occlusion, and gameplay state.
14. Profile CPU, memory, streaming bandwidth, active voices, and peak simultaneous playback.
15. Test rapid events, scene changes, device changes, suspend/resume, and low-memory behavior.

## Technical guidance
- Route engine calls through a small event/service layer rather than scattering them across gameplay scripts.
- Use data-driven event definitions with explicit defaults and validation.
- Distinguish emitter, asset, and logical event identity.
- Pool sources only when profiling justifies it; reset all parameters on reuse.
- Stop or transfer loops deterministically to prevent orphaned audio.
- Fade stolen/stopped voices to avoid clicks.
- Keep user volume preferences separate from authored mix values.
- Unity AudioMixer, Unreal Audio Mixer/MetaSounds, Godot Audio Buses, and Roblox SoundService differ; document fallbacks.
- Validate loudness and dynamic range on headphones, speakers, and mobile devices.
- Use original or properly licensed music and effects.

## Examples
- A weapon event requests a semantic heavy-fire cue; the service chooses variant, bus, priority, and concurrency group.
- Entering pause applies a mix snapshot while UI navigation remains audible.
- Destroying a vehicle releases attached engine loops and streaming resources.

## Validation
- Every event resolves or produces a non-blocking fallback.
- Voice budgets hold under stress scenes.
- No loop outlives its owner unless explicitly transferred.
- Volume controls affect the intended bus and persist as designed.
- Audio survives scene changes and suspend/resume.
- Measure active voices, CPU, memory, load latency, and clipping.

## Gotchas
- Quiet voices still consume CPU and memory.
- Reused sources can leak pitch, filters, spatial blend, and routing.
- Global pause can mute UI/accessibility cues accidentally.
- Streaming may delay first playback without prewarming.
- Mix problems may originate in inconsistent asset loudness.

## Resources
- Unity Audio: https://docs.unity3d.com/Manual/Audio.html
- Unreal Audio: https://dev.epicgames.com/documentation/en-us/unreal-engine/audio-in-unreal-engine
- Godot audio buses: https://docs.godotengine.org/en/stable/tutorials/audio/audio_buses.html
- Roblox SoundService: https://create.roblox.com/docs/reference/engine/classes/SoundService

## Related skills
- 068 Spatial Audio and Acoustics
- 069 Interactive Music Systems
- 070 Footstep and Surface Audio
- 040 Particle and VFX Systems

## Version notes
Audio APIs and codec support vary by engine/platform. Confirm import, streaming, and mixer behavior for the shipped version.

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