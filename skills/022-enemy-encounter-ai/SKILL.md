---
name: 022-enemy-encounter-ai
description: >
  Builds game-enemy decision behavior for readable encounters: awareness, intent
  selection, role variation, telegraphed actions, recovery windows, difficulty
  tuning, and encounter-state integration. Use when ordinary enemy characters behave
  unfairly, repetitively, or fail to communicate intent. Not for generic NPC
  architecture, boss phase design, or navigation algorithms.
---

# Enemy Encounter AI

## Outcome

Create enemy behaviors that are understandable, responsive, varied, and fair within the game's rules. Own ordinary enemy encounter decisions and their player-facing timing. Use abstract fictional game mechanics; do not substitute real-world operational tactics for game behavior.

## When to use

Use for patrol-to-alert state changes, game-defined awareness, target selection, action selection, recovery states, enemy archetype variety, difficulty tuning, and debugging enemies that appear idle, omniscient, unfair, or repetitive.

### Not for

- Shared behavior framework and perception architecture: 021-npc-behavior-architecture.
- Multi-phase boss design: 023-boss-encounter-design.
- Pathfinding or navigation data: 024-navigation-and-pathfinding.
- Abstract team/objective scoring: 026-tactical-decision-systems.
- Animation graph implementation: 031-animation-state-machine-design.

## Required inputs

- Engine/version, character controller, NPC decision framework, and navigation system.
- Enemy archetypes, player capabilities, encounter size, arena bounds, and target platforms.
- Available in-game actions and their range, cooldown, recovery, interruption, and tell requirements.
- Perception rules for line of sight, sound-like cues, memory, and target invalidation.
- Intended difficulty, player count, accessibility needs, and multiplayer authority.
- Reproduction steps, gameplay capture, logs, and measurable symptoms.

## Workflow

1. **Reproduce the behavior.** Observe the enemy in the actual game loop and inspect its state, target, perception inputs, task status, route, cooldowns, and animation events.
2. **Define the encounter contract.** List what the enemy can know, what it can do, legal states, and cues that communicate each action.
3. **Build an explicit state flow.** Example states: Dormant → Curious → Alert → Engaged → Recovering → Searching → Returning. Use only states the design needs.
4. **Separate knowledge from truth.** The enemy acts on permitted observations and memory, not hidden player data unless a deliberate game rule says otherwise.
5. **Define action selection.** Use readable conditions and priorities; do not select solely by proximity when cooldown, range, arena rules, or commitment matter.
6. **Add clear telegraphs.** Each high-impact action exposes an anticipation cue, execution window, and recovery/response opportunity appropriate to the game.
7. **Coordinate action commitment.** Define interruptible windows and cancellation behavior. Prevent animation and gameplay state from disagreeing about whether an action executed.
8. **Vary behavior safely.** Use archetype traits, bounded random choices, and cooldowns to prevent identical timing without changing fairness rules.
9. **Tune difficulty transparently.** Adjust documented reaction delay, decision consistency, durability, action frequency, or hint strength within tested bounds. Avoid hidden omniscience or impossible response timing.
10. **Integrate group limits.** When several enemies can act at once, set a game-side concurrency budget so the encounter remains readable and performant.
11. **Connect movement and animation.** Request movement from navigation/controller layers; send semantic action events to animation instead of writing bones from decision code.
12. **Instrument decisions.** Log selected action, eligibility checks, cooldown, target confidence, interruption reason, and recovery completion.
13. **Test fairness.** Test slow/fast players, expected latency, multiple targets, blocked routes, disable/stun-like game states, and player re-entry after disengagement.

## Encounter behavior contract

For each enemy action define:
- Preconditions: in-game range, valid target, cooldown, arena state, resources, and legal movement/animation state.
- Telegraph: visual/audio/UI cue and its minimum readable duration.
- Commitment: the exact point at which the action becomes a gameplay result.
- Execution: bounded action window and authoritative outcome.
- Recovery: period in which the enemy cannot immediately repeat the same high-impact behavior.
- Interruption: game events that cancel the action and the state-restoration rule.
- Counterplay: what the player can reasonably read and respond to.

Keep random variation bounded and deterministic when replay/multiplayer requirements demand it.

## Fairness rules

- Never let perception use information that the game has not made available to that NPC.
- Avoid instant target switching unless the design explicitly communicates it.
- Give action timing enough slack for the actual player controller and expected latency.
- Make repeated action frequency measurable and cap simultaneous high-pressure events.
- Distinguish a failed navigation request from a valid decision to wait or search.
- Ensure difficulty settings alter documented parameters rather than secretly changing rules.
- The same framework can support non-combat rivals, chases, stealth detection, sports opponents, or puzzle guardians.

## Technical guidance

Make enemy telegraphs, commitment windows, recovery, and cancel conditions observable to the player. Use bounded behavior states and fair cooldowns; keep combat outcomes in gameplay authority rather than animation timing alone.

## Engine integration

- **Unity:** keep enemy state in the chosen AI framework and call navigation/movement through adapters. AI Navigation is path infrastructure, not an enemy decision system.
- **Roblox Studio:** keep decisive enemy state and damage/outcome validation on the server; use client animation/VFX as presentation. Verify current Humanoid and pathfinding behavior for the rig.
- **Godot:** use a finite state machine or behavior-tree implementation with NavigationAgent3D only for route queries; follow required physics-frame semantics.
- **Unreal Engine:** use AI Controller/Behavior Tree/Blackboard or the project's framework; keep action tasks cancelable and align gameplay commit events with animation cues.
- **Three.js/web:** implement behavior in application code and feed animation through AnimationMixer or the selected rig runtime; Three.js alone does not provide enemy AI.

## Examples

- An enemy selects a telegraphed attack, allows the documented response window, then resolves the attack and enters recovery.
- A target leaving range causes a defined cancel or retarget transition rather than an invisible instant hit.

## Validation

- Enemy awareness changes only from permitted inputs and expected game rules.
- Each high-impact action has a readable cue, execution window, and recovery.
- Enemies cannot remain stuck in an action after target despawn, interruption, or scene change.
- Action frequency and simultaneous pressure remain within design budgets.
- Difficulty changes remain within documented and tested ranges.
- Multiple enemies do not all choose the same action at once unless intended.
- Client visuals never override authoritative server outcomes.
- Tests cover no target, multiple targets, blocked route, cooldown boundary, interruption, pause, and reconnect.

## Gotchas

- **Enemy tracks a player through an unavailable space:** hidden player state is being read instead of a valid perception observation.
- **Action has no readable response window:** tell, execution, and recovery are not separate.
- **Enemy freezes after a target disappears:** action cancellation and target invalidation are missing.
- **Every enemy acts simultaneously:** group concurrency is not budgeted.
- **Difficulty feels unfair:** reaction/action windows ignore the player's real control and latency envelope.
- **Animation plays but the gameplay result does not:** commit timing is not synchronized with the authoritative action event.

## Resources

- Unity: [AI Navigation](https://docs.unity3d.com/Manual/com.unity.ai.navigation.html) — route infrastructure; decision logic remains separate.
- Roblox: [Pathfinding](https://create.roblox.com/docs/characters/pathfinding) — path requests and blocked-path handling.
- Godot: [NavigationAgent3D](https://docs.godotengine.org/en/stable/classes/class_navigationagent3d.html) — navigation/avoidance integration; check its current stability label.
- Unreal: [Behavior Trees](https://dev.epicgames.com/documentation/en-us/unreal-engine/behavior-trees-in-unreal-engine) — behavior execution and Blackboard state.
- Unreal: [Environment Query System](https://dev.epicgames.com/documentation/en-us/unreal-engine/environment-query-system-quick-start-in-unreal-engine) — game-world candidate scoring within fictional mechanics.

## Related skills

- 021-npc-behavior-architecture owns reusable perception, memory, and decision architecture.
- 023-boss-encounter-design owns boss phases and encounter pacing.
- 024-navigation-and-pathfinding owns route calculation and recovery.
- 026-tactical-decision-systems owns abstract game-space team/objective choices.
- 031-animation-state-machine-design owns animation transitions.

## Version notes

Last reviewed 2026-12-26. AI, physics, and animation APIs are version-specific. Verify exact engine/package versions and test the built game rather than treating editor preview as proof of encounter fairness.

## GameForge live tools

Native Agent Skill for Claude Code and Gemini CLI. Local operations run through the shared GameForge MCP server; this file is not executable by itself.

### Available operations
- gameforge_inspect_project
- gameforge_read_project_file
- gameforge_create_new_file
- gameforge_validate_project
- gameforge_run_checks
- gameforge_git_status

### Execution workflow
1. Call gameforge_inspect_project and verify project root, engine and structure.
2. Use gameforge_read_project_file for bounded source/config inspection; never request secrets.
3. Follow the specialist workflow and define ownership, interfaces, acceptance checks and rollback.
4. Edit existing files with the client's native editor and review the diff. gameforge_create_new_file creates only new files, refuses overwrites and defaults to dry-run.
5. Run gameforge_validate_project and the narrowest suitable gameforge_run_checks profile. Mark unavailable engine tools as not run.
6. Use gameforge_git_status to report the final branch and working tree.

### Evidence required
- Report actual files, behavior, checks run and results.
- Separate static review, unit tests, engine build/editor launch and live multiplayer tests.
- For networking, verify server authority and observer convergence separately.
- File creation alone is not proof of a working feature.

### Safety boundary
No deletion, overwrite, database reset, deployment, publishing or history rewriting through these tools. Destructive actions need approval and a recovery point.