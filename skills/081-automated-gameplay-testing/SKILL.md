---
name: 081-automated-gameplay-testing
description: >
  Build repeatable automated tests for player-visible gameplay rules, scenarios, state transitions, and cross-system interactions. Not general test infrastructure or compatibility matrices.
---

# Automated Gameplay Testing

## Outcome
Create trustworthy, repeatable tests that prove gameplay rules behave as specified across normal, boundary, failure, and recovery paths. Own the playable behavior under test, its fixtures, assertions, and scenario orchestration.

## When to use
- Add automated tests for movement, combat, interaction, inventory, quests, progression, crafting, round flow, or other player-visible rules.
- Reproduce gameplay defects with a deterministic scenario rather than relying only on manual play.
- Test event sequences that cross multiple gameplay systems.
- Convert a bug report or design requirement into executable acceptance checks.

### Not for
Test framework installation and repository-wide test operations belong to 082 only when focused on debugging and diagnosis; compatibility matrices and release-wide regression suites belong to 083. Build pipelines belong to 084.

## Required inputs
- Engine, editor, runtime, package, and target-platform versions.
- Written behavior, expected state transitions, relevant system owners, and known edge cases.
- Existing test framework, test scenes/maps, fixtures, test data, and CI entry points.
- Determinism constraints, random seeds, network topology, save state, and time controls.
- Whether the target is a unit, component, integration, simulation, or end-to-end gameplay test.

## Workflow
1. Inspect the existing project tests, naming conventions, engine version, and execution entry points.
2. Translate the requirement into observable preconditions, player action, and postconditions.
3. Choose the narrowest test level that can prove the behavior without hiding integration failures.
4. Create isolated fixtures with explicit setup and teardown; avoid depending on editor residue or a previous test.
5. Control or record random seeds, clocks, spawn order, input sequence, and external service responses.
6. Use real gameplay code paths where the purpose is to verify integration; do not duplicate the implementation inside test helpers.
7. Assert meaningful outcomes: state, ownership, events, visible result, allowed range, and forbidden side effects.
8. Add boundary cases: empty, full, minimum, maximum, invalid, interrupted, repeated, and simultaneous requests where relevant.
9. Include failure and recovery paths, including cancellation, respawn, scene change, disconnect, and retry when applicable.
10. Ensure tests fail for the original defect and pass only after the intended behavior is restored.
11. Run one focused test first, then the relevant suite, and finally the project's available build or smoke checks.
12. Capture logs and failure context without making the test depend on fragile log wording.
13. Remove temporary state and confirm tests can run in a different order and from a clean checkout.
14. Report which tests ran, environment, seed, result, and untested paths.

## Technical guidance
- Prefer deterministic inputs and explicit assertions over arbitrary waits and screenshot-only checks.
- Wait for a domain event or bounded condition rather than sleeping for a guessed duration.
- Separate test setup helpers from production behavior; helpers should not become a second game implementation.
- Use fakes for external services, but retain real gameplay integration when validating system boundaries.
- For physics, use tolerances and stable simulation steps; exact floating-point equality is rarely meaningful.
- For multiplayer, control server authority and message ordering, then assert authoritative state and client convergence separately.
- For animation, assert state/normalized progress or meaningful events rather than exact rendered pixels unless visual regression is the goal.
- Make cleanup idempotent so a failed assertion does not poison later tests.
- Use parameterized cases for repeated rule combinations; keep each case name descriptive.
- Keep test data small and explicit. Large production saves can hide missing prerequisites and slow diagnosis.
- Unity Test Framework, Roblox TestService, Godot's built-in testing/debugging facilities, and Unreal Automation Tests have different execution models. Confirm the APIs and runner behavior for the pinned version before authoring engine-specific code.
- Treat pseudocode as pseudocode and label it; do not copy illustrative assertions into a project without adapting its test framework.

## Examples
- An inventory test starts with two stacks, performs a transfer, and asserts source quantity, destination quantity, ownership, and conservation of total items.
- A combat test fixes the random seed, applies one valid hit, and asserts health change, cooldown state, and exactly one hit event.
- A multiplayer test issues a client request, waits for the server-confirmed result, then checks the replicated state on a second client.

## Validation
- The test fails when the targeted rule is deliberately broken and passes with the correct implementation.
- Setup and teardown leave no persistent editor, save, or network state behind.
- Repeated runs with the same controlled inputs produce the same pass/fail result.
- Boundary, invalid, interruption, and recovery cases are represented where applicable.
- The focused test and the relevant suite complete on the declared environment.
- Results state exact engine/version, runner, platform, and tests not executed.

## Gotchas
- Test passes only after another test ran → hidden shared state → isolate fixtures and verify arbitrary order.
- Test flakes on timing → guessed delays → await explicit conditions with bounded timeouts.
- Test duplicates gameplay rules → it validates its own copy → call the production path.
- Multiplayer test sees stale client state → assert server authority and replication convergence as separate phases.
- Screenshot check fails after harmless rendering changes → assert domain behavior unless pixel fidelity is the requirement.

## Resources
- Unity Test Framework: https://docs.unity3d.com/Packages/com.unity.test-framework@latest
- Roblox TestService: https://create.roblox.com/docs/reference/engine/classes/TestService
- Godot debugging and profiling: https://docs.godotengine.org/en/stable/tutorials/scripting/debug/
- Unreal Automation Test Framework: https://dev.epicgames.com/documentation/en-us/unreal-engine/automation-test-framework-in-unreal-engine
- Read the runner documentation for the exact engine version before selecting attributes, fixtures, or command-line flags.

## Related skills
- 082 Debugging and Root-Cause Analysis — diagnoses a failure before changing code.
- 083 Regression and Compatibility Testing — broadens a gameplay test into supported-version/device coverage.
- 084 Build and Release Engineering — runs the relevant tests as release gates.
- 059 State Replication and Synchronization — owns network state convergence contracts.

## Version notes
Last reviewed: 2026-12-26. Framework APIs and test-runner behavior are engine-version-specific; verify the project-pinned version and actual CI invocation before relying on examples.
## GameForge live tools

Native Agent Skill discovered by Claude Code and Gemini CLI, backed by the shared local MCP server.

### Available operations
- gameforge_inspect_project
- gameforge_read_project_file
- gameforge_create_new_file
- gameforge_validate_project
- gameforge_run_checks
- gameforge_git_status

### Workflow
1. Inspect the selected project and engine using gameforge_inspect_project.
2. Read only necessary bounded files with gameforge_read_project_file; do not read credentials.
3. Follow this skill's workflow and define ownership, interface, performance budget, validation and rollback.
4. Edit existing files through native editor tools and review the diff. gameforge_create_new_file creates only missing files and refuses overwrite.
5. Run project validation and the narrowest relevant gameforge_run_checks profile.
6. Report repository changes using gameforge_git_status.

### Evidence and limitations
Report exactly what ran and what it showed. Static validation, profiling plans, unit tests, editor builds and device measurements are different. Do not claim frame-rate, memory, battery or loading improvement without a baseline and measurement.

### Approval
No delete/overwrite, arbitrary shell, deployment, publishing, data reset or history rewriting is available through the MCP tools.