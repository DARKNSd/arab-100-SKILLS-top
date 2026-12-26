---
name: 069-interactive-music-systems
description: Design adaptive game scores with layered stems, intensity states, transition rules, synchronization points, and interruption recovery.
---

# Interactive Music Systems

## Outcome
Create a music system that adapts to gameplay without abrupt cuts, timing drift, accidental repetition, or uncontrolled layering.

## When to use
- Implement exploration/combat/boss layers and adaptive ambience.
- Transition between sections, loops, stingers, and synchronized musical states.
- Coordinate music with game events, animation, cutscenes, and player actions.
- Manage pause, resume, save/load, and scene changes.
### Not for

Do not use this skill for general SFX routing, spatial propagation, or unlicensed music reproduction.

## Required inputs
- Original or properly licensed music assets, stems, loops, and cue metadata.
- Gameplay states, events, priority rules, and transition conditions.
- Tempo, meter, bar/beat markers, loop points, and sample-rate assumptions.
- Transition budget, platform latency, and engine/middleware.
- Pause, time-scale, cutscene, and user-volume policies.

## Workflow
1. Inventory cues: ambience, exploration, tension, combat, boss, victory, defeat, menu, and stinger.
2. Record tempo, meter, bar length, loop points, intro/outro, compatible stems, and transition markers.
3. Define finite music states with explicit entry, sustain, exit, and interruption behavior.
4. Separate gameplay intent from cue selection using semantic state events.
5. Define transition priority so urgent events interrupt lower-priority states without oscillation.
6. Choose quantization: immediate, next beat, next bar, marker, or authored transition segment.
7. Build stem groups with matching tempo, phase, length, and loop points.
8. Implement crossfade curves and gain staging; check phase cancellation between related stems.
9. Add hysteresis and minimum hold time to intensity thresholds.
10. Use stingers for short events while preserving the underlying timeline where intended.
11. Handle cancelled transitions, repeated triggers, and deterministic return behavior.
12. Decide whether save/load resumes, restarts, or selects a fresh cue.
13. Define pause/time-scale behavior independently from gameplay simulation.
14. Test rapid combat entry/exit, boss phase changes, death, cutscene interruption, and streaming.
15. Review on actual headphones, speakers, and mobile output levels.

## Technical guidance
- Use a centralized music director/state machine; gameplay objects should not start tracks independently.
- Keep cue selection data-driven and deterministic for reproducible QA.
- Align stems to a shared musical clock; unrelated timers drift.
- Use DSP/sample scheduling for beat-accurate transitions where supported; frame timers are not sample-accurate.
- Add hysteresis to prevent intensity flicker near thresholds.
- Keep dialogue/accessibility cues above music with explicit ducking.
- Unity DSP scheduling, Unreal Quartz, and FMOD/Wwise provide different timing models; verify current support.
- Browser audio must handle context suspension, autoplay, and device latency.
- Use original or licensed recordings only.

## Examples
- Exploration continues while a tension stem fades in at the next bar.
- A boss stinger plays at a marker before transitioning to a higher-intensity loop.
- Pause ducks gameplay music while preserving UI feedback.

## Validation
- Every transition has priority, timing rule, and fallback.
- Compatible stems remain phase-aligned across loops.
- Rapid state changes do not create chatter or abrupt gain jumps.
- Pause/resume does not leave duplicate music instances.
- Test missing stems, interrupted transitions, tempo changes, and device suspend/resume.
- Measure transition latency, voice count, loudness, and headroom.

## Gotchas
- Different loop lengths drift out of phase.
- Frame timers cannot guarantee beat accuracy.
- No hysteresis causes rapid toggling near thresholds.
- Crossfading correlated signals can create loudness dips/peaks.
- Saved playback timestamps may become invalid after asset updates.

## Resources
- Unity DSP time: https://docs.unity3d.com/ScriptReference/AudioSettings.DSPTime.html
- Unreal Quartz: https://dev.epicgames.com/documentation/en-us/unreal-engine/overview-of-quartz-in-unreal-engine
- FMOD: https://www.fmod.com/docs/2.03/studio/
- Wwise: https://www.audiokinetic.com/en/library/

## Related skills
- 067 Game Audio Architecture
- 068 Spatial Audio and Acoustics
- 070 Footstep and Surface Audio
- 021 NPC Behavior Architecture
- 023 Boss Encounter Design

## Version notes
Middleware synchronization and engine scheduling APIs change. Verify timing precision and platform behavior for the shipped version.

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