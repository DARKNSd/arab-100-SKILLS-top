---
name: 087-visual-scripting-and-node-graphs
description: >
  Design and maintain visual scripting graphs, reusable nodes, data-flow and execution semantics, graph conventions, and debugging workflows. Not editor-window tooling or ordinary gameplay state architecture.
---

# Visual Scripting and Node Graphs

## Outcome
Create readable, reusable, debuggable visual logic graphs whose execution and data-flow semantics are explicit. Own graph structure, node contracts, reusable graph components, and visual-logic validation.

## When to use
- Implement gameplay logic through a visual scripting system or node-based editor.
- Create custom nodes, reusable subgraphs, macros, graph templates, or shared function libraries.
- Diagnose execution order, data dependency, event flow, graph loops, or invalid connections.
- Establish graph conventions for designers and technical artists working in a shared project.

### Not for
Custom editor panels and general authoring utilities belong to 086; underlying gameplay domain rules belong to the relevant gameplay specialist; asset import processing belongs to 088.

## Required inputs
- Engine and visual scripting package/version, graph type, and project compilation model.
- Required behavior, execution triggers, data inputs/outputs, and state ownership.
- Existing graph conventions, naming, node libraries, reusable subgraphs, and debugging tools.
- Performance constraints, update frequency, and requirements for designers to edit safely.
- Whether logic must interoperate with native scripts, network authority, save data, or deterministic simulation.

## Workflow
1. Identify the graph system and exact version; distinguish event graphs, function graphs, materials, animation graphs, and shader graphs.
2. Describe the behavior as events, state, data dependencies, and observable outputs before drawing nodes.
3. Choose the smallest graph type that matches the task; avoid placing all behavior in one event graph.
4. Define node contracts: input types, output types, execution pins, side effects, thread assumptions, and error behavior.
5. Separate pure data transformations from nodes that mutate state or perform external actions.
6. Use named variables and typed data structures rather than long chains of anonymous values.
7. Keep event entry points explicit and route shared behavior through functions or subgraphs.
8. Establish naming, grouping, comments, color conventions, and graph layout standards for the project.
9. Avoid hidden dependencies on current selection, global objects, implicit casts, or frame-order assumptions.
10. Validate loop exits, recursion, async completion, null values, and multiple event paths.
11. Keep authoritative gameplay state changes on the correct server or simulation owner in multiplayer projects.
12. Profile high-frequency graph execution before replacing nodes with native code; use measured bottlenecks.
13. Add graph tests or scenario checks around critical outputs and boundary inputs.
14. Review graph readability at normal zoom and verify that control flow can be followed without guessing.
15. Document custom nodes, dependencies, version constraints, and how graphs should be migrated.

## Technical guidance
- Execution flow and data flow are different; a connected data pin does not always mean a node executes.
- Be explicit about event ordering, latent/yield behavior, and whether a node resumes on a later frame.
- Avoid cyclic execution without clear termination and a bounded iteration strategy.
- Keep pure functions side-effect-free so they can be reused and tested independently.
- Prefer composition and shared subgraphs over copy-pasted graph regions that drift apart.
- Guard external references and optional outputs; visual graph wires do not guarantee valid runtime objects.
- Do not hide network calls, persistence writes, or destructive operations inside nodes with misleading names.
- Name custom nodes by outcome and expose only parameters that designers need to control.
- Use graph comments for intent and invariants, not to restate every node label.
- Keep large graphs modular; split by responsibility and document entry/exit contracts.
- Unreal Blueprints, Godot VisualScript availability, Unity visual scripting packages, and Roblox Studio scripting workflows are not interchangeable. Verify feature availability in the exact editor/version; do not assume every engine has a built-in equivalent.
- Label pseudocode diagrams as conceptual; use actual node names only when confirmed for the target system.

## Examples
- A reusable interaction subgraph accepts an interactable reference and returns a success/failure result without owning inventory or quest state.
- A pure damage calculation graph returns a result structure; a separate authoritative node commits the health change.
- A graph review checks that each event entry has a clear exit, execution loops are bounded, and failure paths report a result.

## Validation
- Graph entry points, data dependencies, state mutations, and external side effects are documented.
- Required inputs and invalid references are handled without silent failures.
- Reusable graph units have stable input/output contracts and do not duplicate hidden state.
- Critical graph paths pass scenario checks for success, failure, and boundary inputs.
- Execution order and async/latent behavior are verified in the target engine version.
- Performance claims are based on profiling under representative graph load.

## Gotchas
- Node receives data but never executes → execution path is disconnected → inspect control-flow pins separately.
- Graph runs twice → multiple event sources or duplicate binding → instrument entry points and establish one owner.
- Repeated copied subgraphs diverge → centralize shared logic into a function or reusable graph.
- Graph works offline but violates authority online → move state mutation to the authoritative owner.
- Engine update changes node availability → pin and review graph/package versions before migration.

## Resources
- Unreal Blueprints: https://dev.epicgames.com/documentation/en-us/unreal-engine/blueprints-visual-scripting-in-unreal-engine
- Unity Visual Scripting: https://docs.unity3d.com/Packages/com.unity.visualscripting@latest
- Godot scripting overview: https://docs.godotengine.org/en/stable/tutorials/scripting/
- Roblox Studio scripting: https://create.roblox.com/docs/scripting
- Confirm built-in or package-based graph support before using a platform-specific workflow.

## Related skills
- 086 Editor and Developer Tooling — owns custom windows, inspectors, and editor interaction.
- 002 Gameplay Systems Engineering — owns the underlying gameplay rules and state transitions.
- 058 Multiplayer Networking Architecture — owns network authority and message contracts.
- 099 Game Data and Configuration Architecture — owns persistent data schemas and runtime configuration.

## Version notes
Last reviewed: 2026-12-26. Visual scripting product availability, node APIs, and serialization differ materially by engine and release; verify the project's exact graph system.
## GameForge live tools

Native specialist Agent Skill for Claude Code and Gemini CLI; local project operations use the shared MCP server.

### Available operations
- gameforge_inspect_project
- gameforge_read_project_file
- gameforge_create_new_file
- gameforge_validate_project
- gameforge_run_checks
- gameforge_git_status

### Workflow
1. Call gameforge_inspect_project to establish project root, engine and structure.
2. Inspect necessary bounded files with gameforge_read_project_file, without requesting secrets.
3. Apply this skill's process with explicit ownership, interface contracts, acceptance criteria, and rollback.
4. Use the client's native editor for existing files and review its diff. gameforge_create_new_file creates new files only and refuses overwrite.
5. Run gameforge_validate_project and the most focused applicable gameforge_run_checks profile.
6. Use gameforge_git_status to inspect final changes.

### Evidence
Report actual changes, executed checks, output, environment and limitations. A plan, fixture or static review is not a completed runtime test. Do not invent benchmarks, compatibility or build results.

### Safety
The MCP tools do not delete/overwrite project files, reset data, deploy, publish, or rewrite Git history. Explicit approval and a recovery point are required for destructive actions.