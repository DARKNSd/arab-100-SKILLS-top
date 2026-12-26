---
name: 068-spatial-audio-and-acoustics
description: Implement 3D sound positioning, attenuation, listener behavior, occlusion, reverberation zones, and acoustic transitions.
---

# Spatial Audio and Acoustics

## Outcome
Make sound sources perceptually consistent with world geometry, listener movement, room boundaries, and acoustic materials across supported output devices.

## When to use
- Implement positional emitters, attenuation, spatial blend, and listener selection.
- Add obstruction, occlusion, portals, room sends, and reverberation zones.
- Support interiors/exteriors, moving vehicles, large worlds, and multiple listeners.
### Not for

Do not use this skill for global event/bus architecture or adaptive score composition.

## Required inputs
- Coordinate system, world scale, listener/camera relationship, and output modes.
- Source categories and intended distance ranges.
- Collision/acoustic geometry and material tags.
- Room/portal layout, reverb zones, and performance budget.
- Headphone, speaker, mono fallback, and accessibility requirements.

## Workflow
1. Define listener source: active camera, controlled character, split-screen listener, or explicit selection.
2. Confirm world units and calibrate attenuation at representative distances.
3. Define emitter ownership, local offset, orientation, velocity, and update frequency.
4. Choose attenuation curves per source class; avoid one curve for all sounds.
5. Configure panning/spatialization and distance behavior for each output mode.
6. Treat obstruction and occlusion separately; define how geometry filters or attenuates direct sound.
7. Use simplified acoustic geometry instead of querying every render triangle each frame.
8. Cache or stagger queries; update nearby important sources more frequently.
9. Define acoustic material properties such as transmission, absorption, and reflection category.
10. Add room volumes and portals; blend sends/filters smoothly across boundaries.
11. Use environment-appropriate reverb for large open spaces and interiors.
12. Add doppler only where intended; smooth velocity and clamp extreme values.
13. Define teleport, listener switch, respawn, camera cut, and streaming-unload behavior.
14. Test headphones, stereo speakers, mono downmix, and low-end devices.
15. Profile spatial queries and audio processing at peak source count.

## Technical guidance
- Use the audio engine's supported transform-update path; avoid unnecessary per-frame churn.
- Derive velocity from stable simulation data and smooth noisy measurements.
- Add hysteresis at room boundaries to prevent rapid switching.
- Prioritize occlusion queries for nearby audible sources and important cues.
- Avoid expensive per-source DSP when a bus/zone approximation is sufficient.
- Preserve dialogue intelligibility and provide mono-compatible output.
- Unity spatializer/reverb zones, Unreal attenuation/submix, Godot AudioListener3D/Area3D, and Roblox rolloff settings differ; verify support.
- Browser audio must respect autoplay and user-gesture requirements.
- Do not claim binaural/HRTF output unless the selected plugin and device path provide it.

## Examples
- A wall reduces direct high frequencies while a source remains audible through an open doorway.
- Entering a stone chamber blends reverb smoothly.
- A moving vehicle emitter uses smoothed velocity for a controlled doppler effect.

## Validation
- Calibrate near, mid, and far reference distances.
- Test thin/thick walls, doors, windows, and open portals.
- Check boundary chatter around room volumes.
- Verify dialogue intelligibility and mono downmix.
- Measure query count, DSP cost, and active spatial sources.

## Gotchas
- Incorrect world scale breaks attenuation and doppler.
- Multiple listeners can double or conflict spatialization.
- Overlapping reverb zones need explicit blend rules.
- Decorative collision geometry can cause false occlusion.
- Excessive filtering erases important cues.

## Resources
- Unity Audio Spatializer: https://docs.unity3d.com/Manual/AudioSpatializerSDK.html
- Unreal sound attenuation: https://dev.epicgames.com/documentation/en-us/unreal-engine/sound-attenuation-in-unreal-engine
- Godot AudioListener3D: https://docs.godotengine.org/en/stable/classes/class_audiolistener3d.html
- Roblox Sound: https://create.roblox.com/docs/reference/engine/classes/Sound

## Related skills
- 067 Game Audio Architecture
- 069 Interactive Music Systems
- 070 Footstep and Surface Audio
- 017 Level Design and Spatial Pacing

## Version notes
Spatializer plugins and HRTF support are platform-specific. Verify exact engine version, plugin license, and output path.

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