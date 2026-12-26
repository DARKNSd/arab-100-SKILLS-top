---
name: 096-survival-and-needs-simulation
description: >
  Model fictional gameplay needs and survival pressures such as hunger, hydration, warmth, rest, shelter, and fatigue with fair, readable, tunable game rules. Not real-world survival or health guidance.
---

# Survival and Needs Simulation

## Outcome
Create a fair, understandable survival simulation in which fictional needs respond to player actions and the game environment, produce meaningful decisions, and remain balanced across difficulty modes and session lengths. Own need state, decay/recovery rules, thresholds, interactions, and pacing.

## When to use
- Add hunger, thirst, warmth, rest, fatigue, shelter, morale, or other fictional needs to a survival game.
- Balance environmental pressure, resource scarcity, recovery opportunities, and difficulty settings.
- Integrate needs with inventory, crafting, weather, camp upgrades, NPCs, and world events.
- Diagnose runaway need decay, unreadable warnings, punishing softlocks, or exploitative recovery loops.

### Not for
Inventory storage and item transactions belong to 048; crafting recipes belong to 049; weather state belongs to 020; creature population dynamics belong to 097. This skill is for fictional game simulation only, not real-world health or survival advice.

## Required inputs
- Game genre, camera/control model, session length, player count, and intended survival fantasy.
- Need definitions, units/scales, update rates, thresholds, recovery sources, and failure outcomes.
- Available food/water-like resources, shelter/camp systems, environment modifiers, and progression upgrades.
- Difficulty/accessibility options, save rules, multiplayer authority, and expected offline behavior.
- UI feedback requirements, tuning data, test scenarios, and target performance budget.

## Workflow
1. Define each need as a gameplay variable with a clear player-facing meaning and bounded range.
2. Specify its unit, minimum/maximum, initial value, decay/recovery sources, update cadence, and persistence policy.
3. Separate continuous values from discrete states such as comfortable, warning, critical, recovering, or protected.
4. Define threshold hysteresis so small value fluctuations do not rapidly toggle warnings or penalties.
5. Model only meaningful causal inputs: time, environment, equipment, activity, shelter, and player-selected actions.
6. Use controlled simulation steps or elapsed-time integration so behavior remains consistent across frame rates.
7. Define recovery actions and their costs, durations, required items, and interruption behavior.
8. Connect resource consumption through inventory/crafting APIs; do not duplicate item counts inside the needs system.
9. Add shelter and camp modifiers through explicit interfaces with stacking limits and clear priority rules.
10. Make difficulty settings alter documented tuning parameters rather than silently changing unrelated gameplay rules.
11. Provide readable feedback before a critical threshold and show which system or environment factor is affecting the value.
12. Ensure failure states are recoverable and do not create unavoidable loops where a player cannot obtain the resource needed to recover.
13. In multiplayer, choose the authoritative owner for need updates and replicate snapshots or meaningful state changes safely.
14. Persist need state with save versioning and define behavior for offline time, pause, disconnect, and server downtime.
15. Test normal play, resource scarcity, shelter changes, extreme fictional weather, repeated consumption, and recovery interruptions.
16. Tune pacing across short and long sessions using playtests and controlled telemetry, then document the approved curves.

## Technical guidance
- Keep need variables bounded and clamp or reject invalid inputs; never allow negative duration or unbounded values.
- Use simulation time deliberately: pausing, offline progression, server downtime, and time skipping must have explicit semantics.
- Normalize updates around a fixed or controlled timestep for reproducible balancing.
- Avoid linear decay by default when the design requires phases; use documented curves with visible tuning parameters.
- Add hysteresis or cooldowns to state transitions to prevent UI and gameplay oscillation.
- Make modifiers composable and inspectable; show the contribution of weather, equipment, shelter, and activity during debugging.
- Distinguish resource availability from need state; an item consumed successfully should be handled by inventory ownership.
- Avoid stacking multiple penalties invisibly; communicate the source and severity of each gameplay effect.
- Keep failure and recovery rules accessible across difficulty modes; optional assistance should not corrupt multiplayer fairness.
- Use server-authoritative state for shared survival outcomes and validate all consumption requests.
- For persistent worlds, define whether needs continue during absence; never assume offline decay without an explicit game rule.
- Tune for meaningful decisions rather than maximizing interruption frequency or punishment.

## Examples
- A cold-region exposure value rises in an exposed zone and slows when the character enters a camp with a verified shelter bonus.
- A rest action pauses its recovery progress when interrupted, with a clear rule for partial completion and resource cost.
- A difficulty profile changes need decay and recovery rates through named data values while leaving item ownership and crafting transactions unchanged.

## Validation
- Need values stay within documented bounds under long simulation runs and extreme modifier combinations.
- Identical fixed-step inputs produce repeatable results.
- Warnings appear before critical penalties and do not flicker near thresholds.
- Every critical state has a documented recovery path under the intended difficulty rules.
- Inventory/resource transactions are atomic and cannot duplicate or consume items twice.
- Pause, offline time, reconnect, save/load, and multiplayer authority match the declared design.
- Playtests confirm players can understand why needs changed and how to respond.

## Gotchas
- Need drains faster at high FPS → update tied to frame count → integrate using controlled elapsed simulation time.
- Warning rapidly flickers → threshold has no hysteresis → add enter/exit thresholds or cooldown.
- Player becomes permanently stuck → recovery resource is inaccessible after failure → provide a tested fallback path.
- Offline time causes surprise penalties → absence semantics undefined → make offline progression explicit and visible.
- Shelter bonuses stack without limit → modifier ownership is unclear → define caps and precedence.

## Resources
- Godot physics/process timing: https://docs.godotengine.org/en/stable/tutorials/scripting/idle_and_physics_processing.html
- Unity time and frame management: https://docs.unity3d.com/Manual/TimeFrameManagement.html
- Unreal gameplay framework: https://dev.epicgames.com/documentation/en-us/unreal-engine/gameplay-framework-in-unreal-engine
- Roblox task scheduling: https://create.roblox.com/docs/scripting/scheduler
- Confirm timing, persistence, and networking APIs against the exact engine version.

## Related skills
- 048 Inventory Architecture — owns item instances, stacks, and atomic resource transactions.
- 049 Crafting and Recipe Systems — owns recipes and crafting execution.
- 020 Weather and Climate Systems — supplies environmental state and modifiers.
- 097 Ecosystem and Creature Simulation — owns creature populations and ecological feedback.

## Version notes
Last reviewed: 2026-12-26. This specialist describes fictional gameplay mechanics only. Engine timing, persistence, and networking behavior must be verified in the target project.
## GameForge live tools

Native specialist Agent Skill for Claude Code and Gemini CLI with local operations supplied by the shared GameForge MCP server.

### Available operations
- gameforge_inspect_project
- gameforge_read_project_file
- gameforge_create_new_file
- gameforge_validate_project
- gameforge_run_checks
- gameforge_git_status

### Workflow
1. Inspect the selected project with gameforge_inspect_project.
2. Read relevant bounded files using gameforge_read_project_file and avoid secret files.
3. Follow the specialist workflow, defining owners, interfaces, acceptance checks and rollback.
4. Use native editor tools for existing files and review diffs. gameforge_create_new_file creates only new paths and refuses overwrite.
5. Run project validation and the narrowest relevant gameforge_run_checks profile.
6. Review final Git state using gameforge_git_status.

### Evidence
Report exact changes and actual tool/test output. Separate design recommendations, static review, unit tests, builds, editor launch and runtime verification. Never claim a game is complete because files exist.

### Approval boundary
No file deletion/overwrite, data reset, publish, deploy or history rewrite through the MCP server. Require explicit approval and a recovery point for destructive actions.