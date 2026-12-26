---
name: 053-dialogue-and-conversation-systems
description: >
  Designs conversation data and runtime flow: dialogue nodes, speaker turns,
  conditional choices, variables, interruption, localization, subtitle timing,
  and conversation lifecycle. Use when interactive dialogue must branch or react
  to game state. Not for quest progression logic or tutorial sequencing.
---

# Dialogue and Conversation Systems

## Outcome

Deliver a branching conversation system whose content is data-driven, whose choices are evaluated against an explicit state snapshot, and whose runtime can start, pause, interrupt, resume, and finish without losing its place. Dialogue presentation must be separate from authoritative gameplay outcomes.

This skill owns **conversation structure and dialogue runtime**, not quest objectives or the UI framework that renders dialogue.

## When to use

- NPCs need branching conversations, player choices, conditional lines, or repeatable dialogue.
- Conversation text changes based on relationship, quest flags, world state, or prior choices.
- Dialogue must support localization, voice-over, subtitles, portraits, and speaker metadata.
- A conversation can be interrupted by combat, travel, scene changes, or player cancellation.
- Dialogue choices trigger game actions or advance a quest and must be validated reliably.
- Designers need a node editor, content validator, or dialogue preview workflow.

### Not for

- Quest/objective state and mission completion: use [052 Quest and Objective Frameworks](../052-quest-and-objective-frameworks/SKILL.md).
- Tutorial instruction and guided control teaching: use [057 Tutorial and Onboarding Design](../057-tutorial-and-onboarding-design/SKILL.md).
- UI layout, accessibility, and generic menu navigation: use [047 UI and HUD Engineering](../047-ui-and-hud-engineering/SKILL.md).
- Cinematic camera shot orchestration: use [041 Cinematic Camera Systems](../041-cinematic-camera-systems/SKILL.md).

## Required inputs

- Dialogue content format, node/choice model, speaker IDs, and localization requirements.
- Game-state variables allowed in conditions and their authoritative owners.
- Choice costs/results, quest/world event handoff, and permission constraints.
- Voice files, subtitles, timing metadata, emotion/animation tags, and speaker portraits.
- Interruption policy, save/resume needs, multiplayer scope, and skip behavior.
- Designer authoring tools, validation rules, and sample conversations including edge cases.

## Workflow

1. Inspect existing dialogue assets, speaker systems, UI contracts, state variables, and event integrations.
2. Define a stable dialogue graph schema and separate content nodes from per-session conversation state.
3. Define node types: line, choice, condition, action/event, jump, wait, and terminal node as needed.
4. Give every node and choice a stable ID; never use localized text or array order as identity.
5. Define condition syntax with an allowlisted set of read-only game-state variables.
6. Model choice availability separately from choice presentation, including hidden/disabled/visible states.
7. Validate every graph path, target reference, terminal route, and intentional loop.
8. Define action nodes as requests to domain systems; validate permissions and preconditions at the action owner.
9. Add subtitle/voice metadata with stable localization keys, speaker identity, and optional timing markers.
10. Implement conversation state: current node, selected branch, visited nodes, session owner, and interruption reason.
11. Define save/resume checkpoints and how conversation state behaves when underlying world/quest state changes.
12. Add skip/auto-advance/cancel behavior with clear voice and subtitle cleanup.
13. Create preview tools and tests for every branch, conditional choice, and failure path.

## Technical guidance

### Graph structure and content

- Keep dialogue definitions immutable/shared and store active conversation state separately for each session/player.
- Use stable speaker, line, node, and choice IDs. Text is a localized resource, not a key.
- Define explicit terminal nodes and fallback lines for missing conditions or unavailable speakers.
- Prefer small composable nodes over large scripts with hidden control flow.
- Support sequence, conditional, and choice paths with explicit semantics. Avoid accidental cycles; intentional loops need exit conditions and limits.
- Keep author notes and production metadata separate from player-visible dialogue.

### Conditions and choice actions

- Conditions should read a controlled snapshot of game state; dialogue graph evaluation must not mutate quest, inventory, or currency directly.
- Separate whether a choice is visible, enabled, affordable, and selectable.
- Show clear disabled reasons when helpful, but do not leak hidden quest flags or private state.
- A selected choice may request an action (buy, accept quest, give item, unlock path), but its owning domain service decides the result.
- If an action fails because state changed after the choice appeared, keep the conversation in a valid node and show a deterministic response.
- Prevent duplicate action execution when the user double-selects or a network request retries.
- Record choice outcomes when later dialogue depends on them.

### Voice, subtitles, and localization

- Localize text using stable keys and plural/gender/context rules supported by the project's localization system.
- Keep speaker ID, display-name key, portrait reference, voice asset reference, and animation/emotion tags as separate fields.
- Subtitle timing may use authored markers or voice timecodes; define fallback when voice is missing or skipped.
- Allow text expansion and right-to-left layouts where relevant. Do not hard-code subtitle width or alignment.
- Define pause/resume behavior for voice, captions, and auto-advance timers.
- Never use voice completion as the only gameplay trigger; voice can fail to load or be skipped.

### Engine integration

- **Unity:** dialogue can be represented in ScriptableObjects or external data and presented through UI Toolkit/uGUI. Keep condition/action evaluation in a runtime service.
- **Roblox Studio:** store dialogue definitions in server-approved content modules/assets; client UI presents lines and sends selected choice IDs to the server for validation when gameplay state changes.
- **Godot:** Resources or structured text data can define dialogue graphs; signals connect dialogue runtime to quest/gameplay services and Control-based presentation.
- **Unreal Engine:** Data Assets, Data Tables, or project-specific graph assets can hold dialogue content; UMG presents it while gameplay subsystems validate choice effects.
- **Three.js:** define dialogue data in typed application structures and render it through DOM/canvas UI. Keep game-state checks and action results in the domain layer.

## Examples

### Choice node contract

~~~text
Node: MerchantGreeting
Speaker: NPC_Merchant
LineKey: dialogue.merchant.greeting
Choices:
  - ChoiceId: BrowseGoods
    VisibleWhen: true
    EnabledWhen: playerCanTrade
    Action: RequestOpenShop
    Next: ShopOpen
  - ChoiceId: AskRumor
    VisibleWhen: rumorAvailable
    Action: RecordRumorChoice
    Next: RumorLine
Fallback: MerchantBusy
Terminal: none
~~~

This is an example schema, not an engine-specific asset format.

## Validation

- Every node, speaker, localization key, choice, and target reference resolves.
- Every non-terminal path reaches a terminal node or a documented intentional loop.
- Conditions are read-only and use only allowlisted state values.
- Choice actions validate again at execution and are idempotent.
- Interrupt, skip, resume, and scene unload leave no stuck voice, subtitle, timer, or input lock.
- Missing voice/portrait/localization assets have defined fallbacks.
- Text expansion and right-to-left layout do not clip critical choices.
- Replayed or retried choice requests do not repeat actions.
- Multiplayer choices are resolved by the agreed authority and displayed consistently.

## Gotchas

- **Dialogue gets stuck on a node** → target reference is missing or a condition has no fallback → validate every graph path.
- **Choice is shown but fails when selected** → state changed after display → revalidate action and provide a stable failure branch.
- **Quest flag is changed from a dialogue script** → conversation bypasses domain owner → send a request to the quest service.
- **Subtitle remains after interruption** → cleanup is not tied to conversation lifecycle → centralize teardown of text, voice, and timers.
- **Localized text breaks layout** → fixed dimensions or embedded text keys → use localization-aware layout and stable keys.
- **Action triggers twice** → selection is not guarded/idempotent → assign a choice operation ID and record its result.

## Resources

- [Unity Localization package](https://docs.unity3d.com/Packages/com.unity.localization@latest) — localized string and asset workflows.
- [Roblox remote events](https://create.roblox.com/docs/scripting/events/remote) — validated client/server choice requests.
- [Godot 4.5 Resources](https://docs.godotengine.org/en/4.5/tutorials/scripting/resources.html) — reusable dialogue content assets.
- [Unreal Engine Data Assets](https://dev.epicgames.com/documentation/en-us/unreal-engine/data-assets-in-unreal-engine) — structured dialogue definitions.
- [Unreal Engine UMG](https://dev.epicgames.com/documentation/en-us/unreal-engine/umg-ui-designer-quick-start-guide-in-unreal-engine) — runtime dialogue presentation.

## Related skills

- [052 Quest and Objective Frameworks](../052-quest-and-objective-frameworks/SKILL.md) owns quest conditions and completion.
- [047 UI and HUD Engineering](../047-ui-and-hud-engineering/SKILL.md) owns dialogue screen layout and navigation.
- [057 Tutorial and Onboarding Design](../057-tutorial-and-onboarding-design/SKILL.md) owns guided instruction.
- [041 Cinematic Camera Systems](../041-cinematic-camera-systems/SKILL.md) owns shot transitions and camera framing.

## Version notes

Last reviewed: 2026-12-26. Godot 4.5, Roblox remote, and current Unity localization references were checked. Dialogue graph formats are project-defined; no dialogue runtime was executed.
## GameForge live tools

Native Agent Skill for Claude Code and Gemini CLI. Local executable operations are provided by the shared GameForge MCP server.

### Available operations
- gameforge_inspect_project
- gameforge_read_project_file
- gameforge_create_new_file
- gameforge_validate_project
- gameforge_run_checks
- gameforge_git_status

### Execution workflow
1. Inspect the project with gameforge_inspect_project and confirm engine/version.
2. Read relevant files with gameforge_read_project_file, respecting bounded size and credential-path blocks.
3. Follow this specialist's technical workflow and define state ownership, acceptance checks and rollback.
4. Use native editor tools for existing files, then review the diff. gameforge_create_new_file creates new files only and refuses overwrite.
5. Validate with gameforge_validate_project and an appropriate gameforge_run_checks profile.
6. Inspect final changes with gameforge_git_status.

### Evidence and boundaries
Report files actually changed, tool output, test environments and untested paths. Static checks, unit tests, engine builds and live client tests are not interchangeable. Do not claim success because source files exist. No delete, overwrite, data reset, publish, deploy or history rewrite is exposed; destructive work requires approval and backup.