---
name: 075-haptics-and-controller-feedback
description: >
  Design configurable, platform-aware tactile feedback patterns for gameplay events, controllers, and supported devices. Not input mapping or audio architecture.
---

# Haptics and Controller Feedback
## Outcome
Provide intentional, readable, configurable tactile feedback that reinforces gameplay without overwhelming players or relying on unsupported hardware.
## When to use
- Add vibration for impacts, movement, events, UI confirmation, or environmental feedback.
- Build reusable haptic patterns and device capability fallbacks.
- Tune intensity, duration, cooldown, and accessibility controls.
### Not for
Input abstraction and bindings belong to 048; audio event routing belongs to 067; accessibility-wide policy and audits belong to 074.
## Required inputs
- Target devices/controllers and their documented haptic capabilities.
- Gameplay event taxonomy, event severity, frequency, and multiplayer authority source.
- User settings, accessibility requirements, and platform certification constraints.
- Existing input/output abstraction and device reconnect lifecycle.
## Workflow
1. Inventory supported devices and distinguish rumble motors, trigger effects, phone vibration, and unsupported outputs.
2. Define a device capability interface with explicit feature detection and safe no-op fallback.
3. Create a small pattern vocabulary for confirmation, impact, sustained force, warning, and environmental texture.
4. Map gameplay events to semantic haptic intents rather than direct device commands.
5. Set intensity, duration, frequency, and channel parameters only where supported by the device API.
6. Establish priority and cooldown rules so simultaneous events do not produce an unreadable vibration stream.
7. Blend or interrupt patterns according to event importance and a documented policy.
8. Expose master intensity, category toggles, and complete disable controls.
9. Keep haptics optional and never make them the sole channel for critical information.
10. Handle pause, focus loss, device disconnect, reconnect, scene teardown, and app suspension.
11. Test with multiple controller/device classes and verify no output on unsupported hardware.
12. Tune patterns through repeatable event sequences and player feedback; document the intended sensation in neutral terms.
## Technical guidance
- Keep game event semantics separate from platform-specific haptic calls.
- Do not assume all controllers expose the same frequency range, trigger actuators, or continuous effect support.
- Avoid high-frequency repeated pulses for sustained states; use bounded patterns and cooldowns.
- Respect system-level haptic preferences and platform restrictions.
- Clamp values and durations to documented API limits; never infer undocumented ranges.
- Use local presentation for immediate feedback only when the event is already valid; networked events should follow authoritative gameplay state.
- Ensure UI confirmation feedback does not duplicate system-level device feedback unexpectedly.
- Roblox, Unity, Unreal, Godot, console, and mobile APIs differ; verify capability and platform policy for each release target.
## Examples
- A confirmed hit sends a short impact intent, while a major world event uses a longer but capped pattern.
- A device without supported haptics silently falls back to visual/audio feedback.
- A player disables combat vibration while retaining menu confirmation feedback.
## Validation
- Every haptic intent has a documented event, priority, and fallback.
- Unsupported devices do not throw errors or block gameplay.
- Intensity settings and disable controls affect every owned pattern.
- Rapid events remain bounded and do not create continuous unintended vibration.
- Disconnect, pause, and app suspension stop or safely resume output according to platform rules.
- Critical gameplay information remains understandable with haptics disabled.
## Gotchas
- Hard-code a single controller API → runtime failure on other devices → use capability detection.
- Fire every event independently → vibration pile-up → centralize priority and cooldown.
- Use vibration as the only warning → inaccessible state → provide another channel.
- Ignore app suspension → stale output or missed cleanup → own lifecycle transitions.
## Resources
- Unity Gamepad.current and haptics: https://docs.unity3d.com/Packages/com.unity.inputsystem@latest
- Unreal force feedback: https://dev.epicgames.com/documentation/en-us/unreal-engine/force-feedback-in-unreal-engine
- Godot Input: https://docs.godotengine.org/en/stable/classes/class_input.html
- Roblox HapticService: https://create.roblox.com/docs/reference/engine/classes/HapticService
## Related skills
- 048 Inventory Architecture — no direct ownership; coordinate prompts with input/UI actions.
- 067 Game Audio Architecture — parallel audio feedback channel.
- 074 Accessibility Engineering — owns sensory alternatives and user control policy.
## Version notes
Last reviewed: 2026-12-26. Haptic availability and API constraints are device/platform-specific; verify current target documentation.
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