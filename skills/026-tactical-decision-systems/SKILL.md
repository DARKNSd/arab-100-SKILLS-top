---
name: 026-tactical-decision-systems
description: >
  Builds abstract team and squad decision systems for games: objective selection,
  role assignment, shared intent, resource priorities, game-space scoring, and
  coordination between AI agents. Use when several game agents must make consistent
  choices around fictional objectives. Not for real-world operational guidance,
  individual NPC architecture, enemy action logic, or navigation.
---

# Tactical Decision Systems

## Outcome

Create a testable decision layer that coordinates multiple game agents around abstract objectives, team roles, and game-state priorities. Own team-level choice and coordination: which objective matters, which role is needed, and how choices remain consistent. Keep all reasoning in fictional game rules and abstract game-space data.

## When to use

Use for squad/team objective selection in a strategy game, role assignment, capture-point or payload priorities, party coordination, resource allocation between game tasks, formation intent as a high-level game order, and debugging agents that duplicate work or contradict team goals.

### Not for

- Real-world tactical or operational guidance. Keep this skill limited to fictional game abstractions.
- Individual perception, memory, and behavior architecture: 021-npc-behavior-architecture.
- Ordinary enemy action selection: 022-enemy-encounter-ai.
- Pathfinding and route computation: 024-navigation-and-pathfinding.
- Local crowd avoidance: 025-crowd-simulation.
- Pet/companion commands: 027-companion-and-pet-ai.

## Required inputs

- Engine/version and current team/agent architecture.
- Number of agents, teams, roles, and active game objectives.
- Objective definitions, eligibility rules, scoring dimensions, and priority changes.
- Agent capabilities expressed as game tags/roles, not real-world skill assumptions.
- Shared state authority, update frequency, multiplayer replication, and persistence needs.
- Expected response time, fairness requirements, and concrete examples of poor coordination.

## Workflow

1. **Inspect current team state ownership.** Find the owner of objectives, teams, agent assignments, cooldowns, and shared game facts.
2. **Represent objectives explicitly.** Each objective needs a stable ID, state, location/region, value, deadline or decay rule, eligibility, capacity, prerequisites, and completion condition.
3. **Define game-state features.** Select measurable inputs such as objective distance, remaining time, team score gap, resource budget, role availability, and objective capacity.
4. **Choose a decision method.** Use weighted utility scoring for competing priorities, a rule table for small stable sets, or an assignment algorithm when multiple agents and objectives must be matched together.
5. **Normalize scores.** Every feature needs a documented range, direction, missing-data fallback, and weight. Avoid mixing seconds, meters, and arbitrary score points without normalization.
6. **Add commitment and hysteresis.** Prevent an agent or team from changing objectives every update because two scores are nearly equal. Define minimum commitment, switching cost, and explicit emergency override rules.
7. **Assign roles without duplication.** Define role slots/capacity and a deterministic tie-breaker. Ensure no required game role is left empty while all agents select the same highest-scoring objective.
8. **Coordinate shared intent.** Publish compact team intents with owner, objective ID, assignment revision, expiry, and cancellation reason. Agents must detect stale assignments.
9. **Keep local execution separate.** Team choice issues an abstract goal; individual NPC decision and navigation systems decide how to execute it.
10. **Handle contested objectives.** Define when the assignment is exclusive, shared, capacity-limited, or freely contestable. Avoid duplicate reward claims through the objective's authoritative owner.
11. **Support partial information.** Decide whether the system uses fully shared game state or delayed/limited information, and label estimated data with timestamps/confidence.
12. **Instrument decisions.** Expose score components, selected objective, assignment conflicts, switching reasons, and time spent without an assignment.
13. **Test edge cases.** Include simultaneous objective changes, disconnects, agent death/despawn, late joins, stale data, ties, and no eligible agents.
14. **Balance by evidence.** Replay representative scenarios and compare objective coverage, idle time, duplicate assignments, completion rate, and fairness.

## Objective scoring model

A practical game utility can be expressed as:

~~~text
score(agent, objective) =
    normalized_value
  + normalized_urgency
  + role_fit
  + team_need
  - travel_cost
  - switching_cost
  - capacity_penalty
~~~

This is a design equation, not a universal formula. Every term must have a bounded range, a documented sign, and a reason to exist. Use deterministic tie-breaking when reproducible outcomes matter.

## Assignment and coordination contracts

A team assignment should carry:
- Agent/team ID and objective ID.
- Role or slot being filled.
- Assignment revision and creation time.
- Expiry/renewal rule and cancellation reason.
- Whether the slot is exclusive or has capacity.
- The state revision used to make the decision.

The system must reject stale updates and re-evaluate when prerequisites or objective state changes. Do not let each client independently decide authoritative team assignments.

## Technical guidance

Represent objectives, role slots, priorities, and assignment costs as explicit game data. Use deterministic tie-breaking where repeatability matters, prevent several agents from claiming one exclusive role, and keep all decisions within abstract fictional game rules.

## Engine integration

- **Unity:** store objective and role definitions in project data assets; keep assignment calculation in testable C# logic and use the navigation owner for actual routes.
- **Roblox Studio:** make shared team/objective assignment authoritative on the server; replicate compact assignments and revisions rather than every internal score calculation.
- **Godot:** keep objective resources/data separate from scene nodes; use signals for assignment changes and ensure agent nodes can cancel obsolete tasks.
- **Unreal Engine:** inspect Gameplay Tags, AI Controller/Blackboard, StateTree or Behavior Tree usage in the pinned version; keep squad assignment as a distinct owner above individual behavior.
- **Three.js/web:** implement scoring/assignment in application modules and send goal snapshots to the rendering/agent layer; do not encode team authority in mesh objects.

## Examples

- A squad assigns one agent to a defend role and another to a support role based on available slots and current game-state scores.
- When an objective becomes invalid, assignments are released before a new allocation pass.

## Validation

- Every active objective has explicit eligibility, capacity, completion, and expiry rules.
- Agents do not repeatedly switch between nearly equal objectives.
- Team assignments avoid accidental duplicate occupation of exclusive roles.
- Assignment recalculates correctly after objective completion, agent removal, late join, or state revision change.
- No objective reward or state change is committed twice because two agents selected it.
- The debug view explains score components and the assignment decision.
- Large team/objective counts remain inside measured update budgets.
- Multiplayer clients display the same authoritative assignment revision.

## Gotchas

- **All agents select the same objective:** role fit/capacity is missing or selection is independent when a matching problem exists.
- **Assignments oscillate:** switching cost, hysteresis, or minimum commitment is absent.
- **A finished objective remains selected:** objective completion does not invalidate assignments.
- **A disconnected agent keeps a role slot:** assignment leases/expiry and cleanup are missing.
- **Players see contradictory team orders:** clients compute authoritative choices independently.
- **Scores are impossible to tune:** inputs use incompatible units or the system exposes only a final score.

## Resources

- Unity: [AI Navigation](https://docs.unity3d.com/Manual/com.unity.ai.navigation.html) — movement infrastructure after objective selection.
- Roblox: [Attributes](https://create.roblox.com/docs/scripting/attributes) — lightweight replicated state/read models where appropriate.
- Godot: [Resources](https://docs.godotengine.org/en/stable/tutorials/scripting/resources.html) — data-driven objective and role definitions.
- Unreal: [Gameplay Tags](https://dev.epicgames.com/documentation/unreal-engine/using-gameplay-tags-in-unreal-engine?lang=en-US) — tag-based capability and eligibility modeling; confirm current official URL/version.
- Three.js: [Object3D](https://threejs.org/docs/#api/en/core/Object3D) — presentation transforms only; team decisions belong in application logic.

## Related skills

- 021-npc-behavior-architecture owns individual agent decision execution.
- 022-enemy-encounter-ai owns ordinary enemy-specific responses.
- 024-navigation-and-pathfinding owns route calculation.
- 025-crowd-simulation owns local multi-agent movement.
- 027-companion-and-pet-ai owns player-directed follower behavior.

## Version notes

Last reviewed 2026-12-26. This skill is a game-systems design guide. Engine tag, AI, data, and replication APIs vary by version; verify the exact API documentation before implementation.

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