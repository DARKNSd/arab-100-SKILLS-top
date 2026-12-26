---
name: 027-companion-and-pet-ai
description: >
  Designs player-facing companion and pet behavior: follow distance, recall,
  stay/come commands, formation slots, owner binding, assist rules, idle behaviors,
  separation, and safe recovery after teleport or respawn. Use for pets, followers,
  sidekicks, and friendly companions. Not for generic NPC architecture, enemy AI,
  or crowd simulation.
---

# Companion and Pet AI

## Outcome

Build a companion that reliably understands its owner, follows without obstructing play, responds to a small clear command set, and recovers from navigation or lifecycle interruptions. Own player-companion relationship and follower-specific behavior; delegate generic decision architecture and pathfinding.

## When to use

Use for pets, sidekicks, friendly followers, summoned helpers, escort companions, cosmetic followers with limited autonomy, and bugs where companions lag behind, block doors, lose their owner, duplicate after respawn, or fail to obey commands.

### Not for

- General NPC perception/behavior framework: 021-npc-behavior-architecture.
- Enemy encounter decision logic: 022-enemy-encounter-ai.
- Route data and path computation: 024-navigation-and-pathfinding.
- Large independent crowds: 025-crowd-simulation.
- General character locomotion: 003-character-controller-engineering.

## Required inputs

- Engine/version, player movement controller, navigation provider, and companion rig.
- Ownership rules: one owner, party owner, shared ownership, summon lifetime, or account-bound pet.
- Command set and expected response semantics.
- Desired follow distance, formation offsets, teleport/recall thresholds, and movement speed relationship.
- Collision policy with owner, other players, doors, pickups, and narrow passages.
- Multiplayer authority and replication behavior, save/respawn lifecycle, and performance budget.

## Workflow

1. **Inspect ownership lifecycle.** Trace companion creation, owner assignment, player leave/respawn, scene change, save/load, pooling, and despawn.
2. **Define the relationship contract.** Record a stable owner ID, companion ID, ownership expiry/reassignment rule, and what happens if the owner is unavailable.
3. **Specify commands.** Keep a small explicit command set such as Follow, Stay, Come, Interact, Assist, and Dismiss. Define whether each command is persistent, one-shot, interruptible, or context-sensitive.
4. **Design follow states.** Use states such as Following, CatchingUp, Waiting, Commanded, Interacting, Recovering, and Returning only when they produce distinct behavior.
5. **Choose a follow target.** Use a stable offset relative to the owner or formation slot, not the owner's exact current position. Smooth target changes without making the pet orbit or lag indefinitely.
6. **Set distance bands.** Define near/ideal/far/critical distance with hysteresis. Near: reduce speed/idle; ideal: maintain offset; far: catch up; critical: use a validated recall/teleport policy if the game permits it.
7. **Separate navigation from locomotion.** Request a path to a moving follow target at a bounded rate; let the movement controller execute it. Do not request a new route every frame.
8. **Handle obstacles and narrow spaces.** Allow the companion to queue, select a nearby safe slot, or temporarily use a non-blocking follow offset. Do not force it through geometry or block the player.
9. **Define recall safety.** Validate destination clearance, region residency, ownership, and visibility rules before a recall. Avoid teleporting into hazards, locked rooms, or inaccessible spaces.
10. **Handle commands and priority.** Define which commands interrupt follow, how long they last, and what restores Follow afterward. A command must not leave the companion stuck in an obsolete task.
11. **Define assist limits.** Set a clear scope for support actions, cooldowns, target eligibility, and player opt-in. Do not let cosmetic pets unexpectedly own critical gameplay outcomes.
12. **Support multiplayer.** Decide whether the server owns companion state and movement decisions; replicate owner ID, command state, and compact transform updates consistently.
13. **Add personality safely.** Layer idle looks, small approved emotes, and local variation over a reliable movement/command core. Cosmetic variation must never change follow correctness.
14. **Test lifecycle and extremes.** Test sprinting, jumping, vehicle use, teleport, owner disconnect, crowded spaces, vertical levels, moving platforms, and companion reset.

## Follow controller model

Maintain a target offset and three distance bands:
- **Comfort band:** companion stays near its formation slot and uses low correction.
- **Catch-up band:** companion increases allowed movement speed within configured bounds.
- **Recall band:** companion uses the game's explicit recovery policy only after checking a safe destination.

Use hysteresis: the threshold to leave one band should differ from the threshold to re-enter it. This prevents rapid switching around one distance boundary.

The companion must know the difference between "owner moved away" and "owner is temporarily unavailable." Handle pause, death/respawn, vehicle seats, cutscenes, and scene transitions explicitly.

## Command contract

Every command needs:
- Command ID, issuing owner, and timestamp/revision.
- Preconditions and target object identity if applicable.
- Priority and interruption policy.
- Expected completion result and timeout.
- Cancellation/cleanup behavior.
- Whether it persists through scene changes, respawn, or save/load.

Do not trust client-only command state for an authoritative multiplayer reward, inventory change, or damage-like outcome.

## Technical guidance

Use a small explicit command set, follow-distance bands, owner identity, and bounded recovery states. Preserve player control and prevent companions from blocking routes, duplicating rewards, or acting on stale owner/target references.

## Engine integration

- **Unity:** use the existing controller and AI/navigation package; keep the owner/follow service separate from NavMeshAgent movement. Test prefab pooling and scene teardown.
- **Roblox Studio:** validate owner identity on the server, ensure only one active companion per ownership slot if required, and keep cosmetic interpolation separate from server-owned interactions.
- **Godot:** use explicit owner references/IDs and scene-tree lifetime handling; disconnect signals and clear queued commands when either side exits.
- **Unreal Engine:** inspect AI Controller, Behavior Tree/StateTree, Gameplay Tags, possession/ownership, and replication setup; keep follow-slot calculations distinct from animation.
- **Three.js/web:** keep owner/companion state in application data, use a pathfinding/controller library for movement, and interpolate visual transforms separately. Rebind references after scene rebuilds.

## Examples

- A companion follows within a preferred distance band, waits when the owner interacts, and catches up through a safe navigation path.
- A recall command cancels a stale combat action and restores the companion to the current owner.

## Validation

- Companion binds to the correct owner and never silently changes ownership.
- Follow motion remains stable at walking, running, jumping, and vehicle speeds.
- It does not block critical player movement or door/interaction access.
- Commands have visible/inspectable state and always finish, cancel, or time out.
- Recall never places the companion inside invalid collision or inaccessible regions.
- Owner death, respawn, disconnect, scene transition, and reconnect follow documented rules.
- Multiplayer clients agree on owner and command state.
- Cosmetic idle/emote behavior cannot override movement or gameplay command ownership.

## Gotchas

- **Companion circles the player:** target is continuously moving and lacks smoothing/dead-zone hysteresis.
- **Companion blocks doorways:** follow offset ignores clearance and bottleneck queueing.
- **Pet duplicates after respawn:** spawn ownership is not idempotent or old instance cleanup is missing.
- **Pet disappears permanently after teleport:** region load and recall recovery are not coordinated.
- **Commands interrupt each other unpredictably:** priorities and cancellation rules are implicit.
- **Pet grants gameplay rewards twice:** the cosmetic/follower layer directly commits authoritative game outcomes.

## Resources

- Unity: [AI Navigation](https://docs.unity3d.com/Manual/com.unity.ai.navigation.html) — follower route/movement infrastructure.
- Roblox: [Pathfinding](https://create.roblox.com/docs/characters/pathfinding) — path following and blocked-path behavior.
- Godot: [NavigationAgent3D](https://docs.godotengine.org/en/stable/classes/class_navigationagent3d.html) — companion route queries; check current stability status.
- Unreal: [Behavior Trees](https://dev.epicgames.com/documentation/en-us/unreal-engine/behavior-trees-in-unreal-engine) — command/task execution.
- Three.js: [AnimationMixer](https://threejs.org/docs/pages/AnimationMixer.html) — play companion animation in response to state, not as the state owner.

## Related skills

- 021-npc-behavior-architecture owns shared decision architecture.
- 024-navigation-and-pathfinding owns route queries.
- 025-crowd-simulation owns group movement and density.
- 003-character-controller-engineering owns locomotion execution.
- 031-animation-state-machine-design owns animation graph transitions.

## Version notes

Last reviewed 2026-12-26. Navigation, ownership, replication, and scene-lifecycle APIs vary by engine version. Verify the current project version and test owner changes in a multiplayer build when applicable.

## GameForge live tools

This is a native specialist Agent Skill for Claude Code and Gemini CLI. Real local operations are provided by the shared GameForge MCP server.

### Available operations
- gameforge_inspect_project
- gameforge_read_project_file
- gameforge_create_new_file
- gameforge_validate_project
- gameforge_run_checks
- gameforge_git_status

### Required workflow
1. Inspect the target with gameforge_inspect_project and confirm the root and engine.
2. Read relevant bounded files with gameforge_read_project_file; do not request credentials or secrets.
3. Apply the specialist workflow after defining state ownership, interface boundaries, acceptance criteria and rollback.
4. Use native editor tools for existing-file edits and inspect the diff. gameforge_create_new_file only creates new files, refuses overwrite and defaults to dry-run.
5. Run gameforge_validate_project and the narrowest relevant gameforge_run_checks profile.
6. Check final branch and changes with gameforge_git_status.

### Proof of completion
Report exact changes, actual tool calls, test output, and untested runtime cases. Static review, unit testing, engine builds, editor launch, and live multiplayer are separate evidence levels. Do not claim a feature works because its file exists.

### Approval boundary
Do not delete, overwrite, publish, deploy, reset data, or rewrite history through the base MCP tools. Ask for approval and preserve a rollback point for destructive work.