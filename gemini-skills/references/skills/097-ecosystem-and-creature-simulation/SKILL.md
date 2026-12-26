---
name: 097-ecosystem-and-creature-simulation
description: >
  Model populations of fictional creatures and their relationships with habitats, resources, reproduction, migration, and environmental change. Not individual NPC decision trees or biome authoring.
---

# Ecosystem and Creature Simulation

## Outcome
Create a scalable, understandable simulation of creature populations and ecological relationships that makes the game world feel responsive without requiring every creature to run a full individual AI continuously. Own population-level rules, habitat suitability, resource flows, and ecological state transitions.

## When to use
- Simulate wildlife populations, herds, predators, prey, migration, nesting, or resource competition.
- Make creature presence respond to seasons, habitat quality, player disturbance, and world events.
- Build population models for large worlds where many creatures are represented abstractly.
- Connect population-level simulation to individual creature spawning and despawning.

### Not for
Individual NPC perception and decision architecture belong to 021; companion/pet behavior belongs to 027; biome definition and placement rules belong to 014; global weather state belongs to 020.

## Required inputs
- World regions, habitats, biome identifiers, climate variables, and traversable connections.
- Creature species/archetypes, population ranges, resource needs, relationships, and life-cycle rules.
- Simulation scale, fidelity tiers, update frequency, active-player regions, and performance budget.
- Spawn/despawn rules, player disturbance model, persistence requirements, and save/world authority.
- Gameplay goals for scarcity, encounter frequency, ecological recovery, and visual feedback.

## Workflow
1. Define the ecological scale: individual creature, local group, regional population, or world-level aggregate.
2. Establish stable species and habitat identifiers with versioned data definitions.
3. Identify required resources and ecological relationships such as grazing, predation, shelter competition, and seasonal availability.
4. Define habitat suitability using explicit inputs and bounded scores rather than hidden special cases.
5. Represent population quantities and state transitions with documented units and valid ranges.
6. Choose an update model appropriate to the scale: continuous simulation for nearby actors and aggregated ticks for distant populations.
7. Define reproduction, maturation, migration, mortality, and recovery rules with tunable rates and environmental conditions.
8. Model resource regeneration and depletion so the simulation cannot create or consume resources without a defined source.
9. Add carrying capacity, minimum population floors where needed, and recovery rules that prevent runaway growth or irreversible extinction unless intended.
10. Represent links between regions and define how populations move across boundaries without duplication.
11. Apply player disturbance through bounded signals such as noise, habitat damage, resource harvesting, or repeated encounters.
12. Convert population state into encounter opportunities and individual spawn requests through a separate interface.
13. Use deterministic seeds and recorded world-state inputs for reproducible simulation and save restoration.
14. Add simulation LOD so distant populations update less frequently while preserving conservation and migration totals.
15. Validate long-running scenarios, extreme weather sequences, region unload/reload, save/load, and multiplayer authority.
16. Expose debug views for population counts, resource balance, migration routes, and reasons for state changes.

## Technical guidance
- Distinguish a population model from individual creature AI; distant creatures often need aggregate state, not active agents.
- Keep species data and habitat definitions data-driven with explicit versioning and validation.
- Use bounded rates and stable integration steps; protect population counts from negative values and numeric overflow.
- Model resource conservation where gameplay depends on scarcity; document any deliberate source or sink.
- Avoid simplistic predator-prey equations without considering carrying capacity, resource renewal, and the desired gameplay timescale.
- Use deterministic ordering and seeds when simulation state is persisted or replicated.
- Apply simulation LOD by distance, relevance, and uncertainty; low-frequency updates must not create teleporting or sudden population jumps.
- Separate ecological state from spawn presentation; a spawn failure should not silently create or destroy population.
- Define region ownership and handoff rules in multiplayer or persistent worlds to avoid duplicate simulation.
- Make player-caused ecological changes visible through world feedback and clear rules rather than unexplained spawn randomness.
- Protect against feedback loops where one population change instantly cascades into unstable world-wide effects.
- Profile the cost of active creatures, aggregate ticks, path queries, and region transitions independently.

## Examples
- A distant herd is tracked as a regional population count; when players approach, part of that count becomes individual agents without duplicating the population.
- A habitat loses a resource after repeated harvesting, reducing its suitability until the resource regenerates.
- A migration event transfers population between connected regions with conserved totals and explicit arrival/departure accounting.

## Validation
- Population and resource values remain within documented bounds during long simulations.
- Region transfers conserve population unless a deliberate birth/death event is recorded.
- Repeated runs with identical seeds and inputs reproduce canonical persisted outcomes.
- Distant and active simulation tiers converge to consistent state at handoff.
- Save/load and region streaming do not duplicate or erase creature populations.
- Debug tools explain major population changes and identify the responsible rule or event.

## Gotchas
- Population doubles when a region reloads → aggregate and spawned agents both counted → define conversion ownership and atomic handoff.
- All creatures disappear after resource depletion → no recovery/carrying-capacity floor → model regeneration and recovery conditions.
- Distant simulation differs wildly from active AI → LOD semantics diverge → preserve shared population rules at both fidelity levels.
- Migration duplicates animals across borders → transfer is not atomic → use source/destination ownership and unique group IDs.
- Spawn system fails and population is lost → ecology tied to visuals → separate population accounting from spawn presentation.

## Resources
- NetLogo documentation: https://ccl.northwestern.edu/netlogo/docs/
- Unity Entities overview: https://docs.unity3d.com/Packages/com.unity.entities@latest
- Godot performance documentation: https://docs.godotengine.org/en/stable/tutorials/performance/
- Unreal Mass framework: https://dev.epicgames.com/documentation/en-us/unreal-engine/mass-entity-in-unreal-engine
- These resources cover different simulation approaches; choose only after matching the project scale and engine version.

## Related skills
- 014 Biome and Ecology Design — owns biome identity and habitat placement constraints.
- 020 Weather and Climate Systems — provides climate and weather state.
- 021 NPC Behavior Architecture — owns individual creature perception and decisions.
- 018 Open-World Streaming — coordinates regional residency and simulation activation.

## Version notes
Last reviewed: 2026-12-26. Entity frameworks and simulation APIs vary by engine release; verify data ownership, update order, and persistence semantics in the pinned version.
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