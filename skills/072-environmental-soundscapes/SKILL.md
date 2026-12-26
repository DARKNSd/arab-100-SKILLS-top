---
name: 072-environmental-soundscapes
description: >
  Compose and operate layered ambient environments, biome/region beds, transitions, and reactive environmental loops. Not general routing (067), spatial acoustics (068), or adaptive score (069).
---

# Environmental Soundscapes
## Outcome
Create coherent environmental ambience that communicates place, time, weather, and nearby activity through controlled layers and smooth transitions.
## When to use
- Build forest, city, cave, interior, ocean, weather, or biome ambience.
- Transition ambient beds as players move between zones or world states.
- Add reactive loops for wind, insects, machinery, crowds, and distant activity.
### Not for
Global audio buses and event APIs belong to 067; positional attenuation and occlusion belong to 068; composed adaptive music belongs to 069.
## Required inputs
- World/zone taxonomy, biome tags, day-night and weather state sources.
- Ambient source recordings or procedural generators, loop points, and licensing status.
- Listener/zone volumes, transition distances, priority rules, and platform budgets.
- Desired mood, density, variation, and rules for multiplayer or shared world state.
## Workflow
1. Inventory existing ambient systems and identify who owns zone state and environmental facts.
2. Define a soundscape profile schema: zone class, layers, state predicates, intensity, variation, and fallback.
3. Separate continuous beds, intermittent events, distant landmarks, and reactive one-shots.
4. Author each layer with intentional loop boundaries, headroom, and a clear frequency/temporal role.
5. Map world conditions to profiles without coupling audio clips to raw level object names.
6. Define zone membership with stable volumes/tags and deterministic priority for overlapping zones.
7. Blend adjacent profiles using crossfades or parameter interpolation with hysteresis to avoid boundary chatter.
8. Set time-of-day, weather, season, and gameplay modifiers as bounded parameters, not duplicate full profiles unless needed.
9. Schedule intermittent events with density limits, cooldowns, and non-repetition rules.
10. Use seeded variation where reproducibility matters and controlled random variation for normal play.
11. Distinguish nearby positional emitters from broad non-positional beds; hand spatial treatment to 068.
12. Define indoor/outdoor transitions and whether exterior ambience is filtered, reduced, or replaced indoors.
13. Handle pause, time scale, fast travel, teleport, streaming, and listener changes without stale ambience.
14. Expose debug overlays for active profile, layer gains, zone priority, and state predicates.
15. Validate transitions by walking routes that cross every important boundary and condition.
## Technical guidance
- Keep the soundscape profile data separate from scene scripts and raw asset paths.
- Avoid stacking multiple full-volume biome beds; define layer roles and explicit crossfade weights.
- Use hysteresis or minimum dwell times when zone/state values fluctuate near thresholds.
- Avoid hard loop seams by checking waveform continuity and perceptual repetition, not only file duration.
- Use random scheduling with density budgets so intermittent events do not become constant noise.
- Treat weather and time-of-day as inputs from authoritative world systems, not locally guessed clocks in multiplayer.
- For streamed worlds, define what happens before a zone profile is loaded and when it unloads.
- Unity, Unreal, Godot, Roblox, and browser audio engines differ in mixer, emitter, and streaming features; verify the target version.
## Examples
- Entering a cave gradually reduces forest layers, introduces low cave tone, and then enables sparse water drips.
- Rain intensity increases a rain layer while wind and distant thunder remain separately controlled.
- A town ambience profile changes at night through parameter changes and event-density adjustments.
## Validation
- Every zone resolves to a valid profile or documented fallback.
- Adjacent zones blend without clicks, abrupt gain jumps, or rapid toggling.
- Day/night/weather transitions are repeatable and do not create duplicate schedulers.
- Ambient event density stays within configured limits during long sessions.
- Teleport, pause, scene unload, and world streaming clean up prior zone ownership.
- Debug output identifies the active layers and the reason each is active.
## Gotchas
- Overlapping zones add loudness unexpectedly → normalize blend weights and priorities.
- Random one-shots repeat too often → track recent events and apply cooldowns.
- Audio state disagrees with shared weather → consume authoritative world state.
- Loops feel artificial → vary layer timing and preserve intentional gaps.
- Every biome gets a unique monolithic mix → use reusable layers and profile inheritance.
## Resources
- Unity Audio Sources: https://docs.unity3d.com/Manual/AudioSource.html
- Unreal Audio Engine: https://dev.epicgames.com/documentation/en-us/unreal-engine/audio-in-unreal-engine
- Godot audio buses: https://docs.godotengine.org/en/stable/tutorials/audio/audio_buses.html
- Roblox sound objects: https://create.roblox.com/docs/sound
## Related skills
- 020 Weather and Climate Systems — supplies environmental state.
- 067 Game Audio Architecture — owns buses and playback lifecycle.
- 068 Spatial Audio and Acoustics — owns source/listener spatial behavior.
- 069 Interactive Music Systems — owns adaptive musical score.
## Version notes
Last reviewed: 2026-12-26. Sound mixer and zone APIs vary by engine and release; validate in the target project.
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