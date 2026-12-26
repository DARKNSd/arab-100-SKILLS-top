---
name: 074-accessibility-engineering
description: >
  Engineer and verify product-wide accessibility capabilities, assistive compatibility, alternative interaction, sensory controls, and accessibility audits. UI layout ownership remains 047.
---

# Accessibility Engineering
## Outcome
Deliver testable accessibility capabilities across input, vision, hearing, cognition, motor interaction, communication, and platform assistive technology.
## When to use
- Audit an existing game for barriers and create a prioritized remediation plan.
- Implement remappable controls, input alternatives, captions, sensory controls, and assistive settings.
- Validate accessibility behavior across platforms, devices, and user settings.
### Not for
HUD composition and UI implementation belong to 047; tutorial teaching flow belongs to 057; localization infrastructure belongs to 091.
## Required inputs
- Target platforms, engine versions, input devices, UI framework, and platform accessibility capabilities.
- Game modes, core actions, time pressure, communication channels, and failure/retry behavior.
- Existing settings, captions, control maps, color use, camera/motion effects, and user research.
- Applicable platform requirements and project accessibility goals; do not assume one checklist covers every region.
## Workflow
1. Inventory every player task from launch and onboarding through gameplay, menus, multiplayer, and exit.
2. Identify barriers by access need and context: vision, hearing, motor, cognitive, speech, and sensory sensitivity.
3. Separate platform-provided assistive features from capabilities the game itself must implement.
4. Establish user-selectable settings with clear names, safe defaults, persistence, and reset behavior.
5. Ensure critical information is not conveyed by color, sound, vibration, or animation alone.
6. Provide captions/subtitles for meaningful speech and relevant non-speech cues with speaker/context identification.
7. Offer input remapping or alternative actions where supported; expose hold/toggle, repeated input, and timing assistance carefully.
8. Make text scale, contrast, focus visibility, and reading order testable across supported layouts.
9. Provide options for camera shake, flashes, motion intensity, field-of-view changes, and other potentially uncomfortable effects.
10. Ensure menus and interactive flows can be navigated with supported keyboard, controller, touch, and assistive technologies.
11. Review gameplay difficulty barriers such as rapid repeated input, narrow timing windows, and inaccessible fail states; offer alternatives without silently changing competitive rules.
12. Validate multiplayer communication and status feedback with non-audio alternatives where feasible.
13. Persist settings across sessions and define behavior when a platform preference changes.
14. Run manual task-based audits with assistive technology and representative input devices; record blockers, severity, and reproduction steps.
15. Prioritize fixes by task criticality, affected flow, and availability of workarounds; retest the full task after changes.
## Technical guidance
- Treat accessibility as system behavior, not a single settings screen or a color palette.
- Use semantic labels, focus order, and platform accessibility APIs where available; confirm actual support in the target engine/version.
- Avoid promising screen-reader support where the game UI layer or platform does not expose accessible semantics.
- Keep settings granular: captions, speaker labels, audio cues, remapping, sensitivity, hold/toggle, flashes, camera motion, and text presentation may need separate controls.
- Preserve player agency and explain what each setting changes.
- Test with high contrast, larger text, reduced motion, mono audio, muted audio, and alternate input configurations.
- Avoid using accessibility settings as a substitute for accessible core progression or required information.
- Collect accessibility feedback with privacy and consent; do not infer a player's disability from telemetry.
## Examples
- A stealth cue has an optional visual indicator and caption so sound is not the only signal.
- A timed hold interaction supports a configurable toggle alternative without changing the intended outcome.
- A critical red/green state also uses iconography and text labels.
## Validation
- Every critical task can be completed with the project's supported alternative input paths.
- Essential information is available through more than one sensory channel where applicable.
- Captions identify speakers and meaningful cues and can be configured for readability.
- Settings persist, apply consistently, and can be reset without corrupting other preferences.
- Focus order and semantic labels are verified with actual supported assistive technology.
- Accessibility audit findings include reproduction steps, severity, owner, and retest evidence.
## Gotchas
- Accessibility setting exists but does not affect gameplay → trace it through all relevant systems.
- Color-only state → add shape, icon, text, or pattern.
- Captions show dialogue only → audit critical non-speech information too.
- Remapping breaks tutorials → make prompts query current bindings.
- Claim screen-reader compatibility without testing → state platform-specific limits honestly.
## Resources
- Microsoft Xbox accessibility guidelines: https://learn.microsoft.com/en-us/gaming/accessibility/
- Apple accessibility: https://developer.apple.com/accessibility/
- Unity UI accessibility guidance: https://docs.unity3d.com/Manual/UIToolkits.html
- Roblox accessibility: https://create.roblox.com/docs/production/publishing/accessibility
## Related skills
- 047 UI and HUD Engineering — implements accessible presentation and focus behavior.
- 057 Tutorial and Onboarding Design — teaches controls and accessibility settings.
- 067 Game Audio Architecture — provides audio cues and routing.
- 091 Localization and Internationalization — supports text expansion and locale-specific readability.
## Version notes
Last reviewed: 2026-12-26. Assistive technology support is platform/UI-stack-specific and must be tested on the exact supported configuration.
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