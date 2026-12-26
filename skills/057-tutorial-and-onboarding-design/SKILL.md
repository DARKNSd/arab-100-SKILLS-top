---
name: 057-tutorial-and-onboarding-design
description: >
  Designs contextual learning sequences for game controls and mechanics: first-use
  guidance, practice tasks, hints, progressive disclosure, skip/replay behavior,
  completion signals, and learning analytics. Use when players need to learn game
  systems through play. Not for quest progression, dialogue narrative, or generic UI.
---

# Tutorial and Onboarding Design

## Outcome

Deliver a measurable onboarding flow that introduces the minimum necessary concepts at the right moment, lets players practice safely, confirms understanding through observable game actions, and respects player agency through pause, skip, replay, and accessibility controls.

This skill owns **teaching flow and learning progression**, not the gameplay mechanics being taught.

## When to use

- New players struggle to understand movement, interaction, inventory, crafting, building, or game objectives.
- A tutorial overwhelms players with too many instructions or interrupts play too often.
- Contextual hints, first-use prompts, practice spaces, or guided missions are required.
- Tutorial state must persist across sessions or adapt to returning players.
- Players skip a step but later need a reminder or replay option.
- The team needs evidence that onboarding teaches the intended mechanic rather than merely showing text.

### Not for

- Quest dependency graphs and objective completion: use [052 Quest and Objective Frameworks](../052-quest-and-objective-frameworks/SKILL.md).
- Dialogue branching and narrative conversations: use [053 Dialogue and Conversation Systems](../053-dialogue-and-conversation-systems/SKILL.md).
- UI framework architecture and generic input navigation: use [047 UI and HUD Engineering](../047-ui-and-hud-engineering/SKILL.md).
- Gameplay mechanic implementation: use [002 Gameplay Systems Engineering](../002-gameplay-systems-engineering/SKILL.md).

## Required inputs

- Target audience familiarity assumptions and first-session goals.
- Core mechanics to teach, prerequisite order, and common player errors.
- Input modes/platforms, accessibility needs, localization, and text/audio options.
- Existing tutorial levels, hint system, gameplay telemetry, and player-state flags.
- Skip/replay policy, returning-player behavior, and persistence requirements.
- Expected session length, failure/retry rules, and safe practice conditions.

## Workflow

1. Identify the first-session outcomes players must achieve to begin playing independently.
2. Observe or inspect the actual mechanic and its input/feedback contract before writing tutorial instructions.
3. Break each learning objective into one player action, one visible response, and one success condition.
4. Order concepts by dependency and cognitive load; introduce only the next useful idea.
5. Choose the teaching channel: environmental affordance, demonstration, short hint, guided practice, optional detail, or recap.
6. Create a low-risk practice context where mistakes are reversible and feedback is immediate.
7. Define trigger conditions: first use, repeated failure, location, elapsed play, or explicit help request.
8. Write instructions using the player's actual controls and current input device; avoid ambiguous button names.
9. Allow dismissal, pause, skip, and replay. Define what a skipped step records and what later hints remain available.
10. Persist tutorial progress separately from quest state and gameplay capability.
11. Add instrumentation for shown, started, completed, skipped, replayed, and failed-to-understand steps.
12. Test first-time, returning, accessibility-configured, and alternate-input journeys.
13. Iterate based on observed friction and learning outcomes, not completion rate alone.

## Technical guidance

### Learning structure

- Teach a small action at a time: cue, action, immediate feedback, confirmation, and transfer to free play.
- Prefer demonstration and practice over paragraphs of instructions.
- Introduce mechanics just before they become useful, but provide an optional preview when players need planning context.
- Avoid teaching several controls in one prompt unless they form one inseparable action.
- Distinguish recognition (player saw a hint) from performance (player successfully performed the mechanic).
- Provide optional depth for advanced systems instead of forcing every player through every detail.
- Reuse consistent vocabulary and iconography across tutorial, HUD, settings, and help.

### Triggers and adaptive guidance

- Trigger hints from observable player context, not arbitrary timers alone.
- Use failure patterns as signals, but avoid repeating the same hint after it has been dismissed or understood.
- Add cooldowns and suppression rules so hints do not compete with dialogue, combat feedback, or critical UI.
- Define priority when multiple hints are eligible. Critical safety/accessibility notices should not be hidden by optional tips.
- Do not infer skill or player ability from one failed attempt; provide a gentle retry path.
- Returning players need concise reminders or a replay option, not a forced full tutorial reset.

### Persistence and measurement

- Store tutorial step status with a stable tutorial/version ID.
- Decide what happens when tutorial content changes: keep completion, replay changed steps, or migrate selectively.
- Do not use tutorial completion as proof that the player understands the mechanic.
- Measure time to first successful action, repeated failure patterns, hint dismissal, backtracking, and later mechanic use.
- Compare cohorts carefully and avoid collecting unnecessary personal data.
- A/B or staged testing should change one learning factor at a time and preserve accessibility.

### Accessibility and player agency

- Support text size, contrast, captions, input glyph changes, reduced motion, and audio-independent cues where applicable.
- Do not require color recognition alone to understand an instruction.
- Keep prompts short, readable, and dismissible unless a critical prerequisite must be completed.
- Avoid rapid flashing, forced camera motion, or long unskippable sequences for ordinary mechanic teaching.
- Make replay/help discoverable from a pause/help menu or contextual control.

### Engine integration

- **Unity:** build onboarding from scenes, UI Toolkit/uGUI, events, and saved tutorial flags. Avoid embedding tutorial progression inside a shared ScriptableObject definition.
- **Roblox Studio:** use server-confirmed gameplay events for completion flags and client UI for guidance. Validate any tutorial step that grants progression or rewards on the server.
- **Godot:** use scene nodes/signals for contextual triggers and UI Controls for prompts; persist step state through the save system.
- **Unreal Engine:** use UMG for instruction presentation and gameplay tags/events or project-owned state for triggers. Keep tutorial orchestration separate from quest logic.
- **Three.js:** implement hints as a UI/application layer that listens to game events. Store tutorial progress through the chosen persistence owner, not DOM visibility alone.

## Examples

### Teaching-step contract

~~~text
StepId: first_inventory_open
Goal: player can open the inventory
Trigger: first safe moment after movement introduction
Cue: one concise prompt showing current input glyph
Practice: player opens inventory and selects an item
Success: authoritative inventory UI-open action is observed
Failure: after repeated non-action, offer optional control reminder
Skip: mark skipped, keep later help available
Replay: accessible from help menu
~~~

This is an example learning contract, not an engine API.

## Validation

- Each step has one clear learning outcome and one observable success condition.
- Instructions match the active input device and current control mapping.
- Players can pause/skip/replay according to the stated policy.
- Hints do not stack, conflict with critical feedback, or reappear without a defined rule.
- First-time and returning-player paths both reach playable state.
- Accessibility options preserve equivalent learning information.
- Tutorial flags survive save/load and content-version migration.
- Analytics distinguish shown, attempted, succeeded, skipped, and replayed.
- Usability checks observe actual successful play, not only prompt dismissal.

## Gotchas

- **Players dismiss hints without learning** → completion is measured by click/dismissal → measure the actual gameplay action.
- **Tutorial interrupts play constantly** → triggers lack priority/cooldown → add context and suppression rules.
- **Returning players repeat everything** → tutorial state is not versioned/persisted → store stable step IDs and migration behavior.
- **Instruction names a control that changed** → text hard-codes one device → generate current input glyphs from the action mapping.
- **Players cannot recover after skipping** → no replay/help path → add discoverable optional guidance.
- **Success metric looks high but players fail later** → tutorial teaches a scripted sequence only → test transfer into normal gameplay.

## Resources

- [Unity UI Toolkit](https://docs.unity3d.com/6000.0/Documentation/Manual/UIElements.html) — UI presentation and interaction for guidance.
- [Roblox ScreenGui](https://create.roblox.com/docs/reference/engine/classes/ScreenGui) — client UI presentation.
- [Godot 4.5 UI](https://docs.godotengine.org/en/4.5/tutorials/ui/index.html) — Control nodes and UI layout.
- [Unreal Engine UMG quick start](https://dev.epicgames.com/documentation/en-us/unreal-engine/umg-ui-designer-quick-start-guide-in-unreal-engine) — instructional widgets and HUD presentation.

## Related skills

- [052 Quest and Objective Frameworks](../052-quest-and-objective-frameworks/SKILL.md) owns mission/quest logic.
- [053 Dialogue and Conversation Systems](../053-dialogue-and-conversation-systems/SKILL.md) owns dialogue content and branching.
- [047 UI and HUD Engineering](../047-ui-and-hud-engineering/SKILL.md) owns UI component and navigation architecture.
- [002 Gameplay Systems Engineering](../002-gameplay-systems-engineering/SKILL.md) owns the mechanic being taught.

## Version notes

Last reviewed: 2026-12-26. Unity 6, Roblox ScreenGui, Godot 4.5, and Unreal UMG documentation links were checked. Tutorial flow is game-specific and requires player observation/testing. No usability study or runtime tutorial was performed.
## GameForge live tools

Native Agent Skill for Claude Code and Gemini CLI with local operations supplied by the shared MCP server.

### Available operations
- gameforge_inspect_project
- gameforge_read_project_file
- gameforge_create_new_file
- gameforge_validate_project
- gameforge_run_checks
- gameforge_git_status

### Execution workflow
1. Inspect the actual project root and engine using gameforge_inspect_project.
2. Read relevant bounded files with gameforge_read_project_file; never request secrets.
3. Apply the specialist workflow and define authoritative state owner, network/API contracts, failure/retry handling, and acceptance tests.
4. Use the native coding client editor for existing-file changes and inspect the diff. gameforge_create_new_file creates new files only and refuses overwrites.
5. Run gameforge_validate_project and the narrowest relevant gameforge_run_checks profile.
6. For multiplayer, do not substitute static inspection for a two-client runtime test; verify server state and observer convergence separately.
7. Use gameforge_git_status and report evidence.

### Evidence and safety
State exact files, tests actually run, observed output, and untested network/runtime paths. The Roblox authority scanner is heuristic and not a security proof. The base tools do not delete, overwrite, publish, deploy, reset data or rewrite Git history.