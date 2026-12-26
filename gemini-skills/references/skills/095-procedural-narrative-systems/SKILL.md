---
name: 095-procedural-narrative-systems
description: >
  Generate coherent runtime story structures from authored narrative components, world state, rules, and player history. Not branching dialogue presentation or quest objective execution.
---

# Procedural Narrative Systems

## Outcome
Deliver replayable, context-aware narrative structures that combine authored material with controlled generation while preserving continuity, character intent, world rules, and player agency. Own narrative generation models, content constraints, coherence checks, and generated-story lifecycle.

## When to use
- Generate quests, rumors, incidents, character histories, story beats, or world events from reusable narrative components.
- Adapt narrative outcomes to world state, player choices, faction relationships, or prior events.
- Build story grammars, templates, narrative planners, and bounded combinatorial content systems.
- Validate generated sequences for contradiction, repetition, missing prerequisites, and unresolved references.

### Not for
Branching conversation UI and speaker-session logic belong to 053; quest objective state and completion transactions belong to 052; world simulation facts and ownership belong to 019.

## Required inputs
- Narrative goals, genre/tone constraints, intended player role, and permitted degree of procedural variation.
- Authored characters, locations, factions, events, motifs, templates, and content metadata.
- Canonical world-state schema, player history signals, timeline rules, and persistence requirements.
- Content safety limits, rating target, localization requirements, and author/reviewer workflow.
- Generation budget, reproducibility requirements, fallback behavior, and evaluation criteria.

## Workflow
1. Define the narrative unit being generated: scene seed, rumor, mission premise, story arc, character beat, or world incident.
2. Separate immutable canon, authored variants, generated connective content, and player-authored state.
3. Create typed narrative entities with stable IDs, roles, relationships, preconditions, and allowed state transitions.
4. Define a story grammar or planning model with explicit entry conditions, constraints, and terminal conditions.
5. Identify the world facts and player history that generation may read; avoid unrestricted access to unrelated runtime state.
6. Build candidate generation from bounded authored components before considering unconstrained text generation.
7. Enforce causal ordering, character knowledge, timeline consistency, location continuity, and faction/relationship constraints.
8. Score candidate outcomes using narrative intent and gameplay requirements; do not let random selection override hard invariants.
9. Add deterministic seed and input snapshot support so generated content can be reproduced for debugging and saves.
10. Detect duplicate beats, repeated phrasing, contradictory facts, missing references, and dead-end story paths.
11. Define fallback content when no valid candidate exists; never force an invalid story merely to fill a slot.
12. Keep generated narrative separate from authoritative quest, inventory, economy, and multiplayer transactions.
13. Expose generated data to dialogue and quest systems through stable contracts and explicit handoff IDs.
14. Validate variations with automated structural checks and human narrative review for tone, clarity, and emotional continuity.
15. Persist only the generated decisions needed to preserve continuity; regenerate safely when content is intentionally ephemeral.
16. Record generation inputs, seed, selected components, rejection reasons, and content version for reproducibility.

## Technical guidance
- Treat narrative coherence as a set of invariants and constraints, not only a text-quality score.
- Keep character knowledge distinct from world truth; a character should not react to facts they have not learned.
- Represent time, location, ownership, and causal dependencies explicitly where they affect story continuity.
- Use authored fragments with semantic tags and compatible slots to retain voice and thematic consistency.
- Bound branching factors and generated state so the content space remains testable and understandable.
- Prefer stable identifiers and structured data over parsing meaning back out of display text.
- Keep player choices consequential only when the game can persist and honor their outcome.
- Prevent generated content from inventing rewards, purchases, authority, or quest completion; those are committed by their owning systems.
- Define repetition cooldowns and variation memory at the correct scope: per character, location, session, or save.
- Use deterministic generation for saved/canonical events; use controlled variation for ambient content that need not persist.
- Human-authored review remains necessary for tone, representation, localization, and unexpected interpretations.
- If a language model or external generator is used, treat output as untrusted draft content, validate its schema and policy constraints, and provide a deterministic fallback.
- Label generated text as data; never execute embedded scripts or treat text as trusted commands.

## Examples
- A village rumor generator chooses from authored rumor frames based on known world events, speaker knowledge, and location, then validates that the referenced event exists.
- A mission premise generator creates a bounded set of variations but delegates objectives and reward grants to their respective systems.
- A faction event planner uses deterministic inputs to select a valid story beat and records the seed and selected content IDs for save restoration.

## Validation
- Every generated narrative unit satisfies required schema, references, prerequisites, and terminal-state rules.
- Repeated runs with the same deterministic inputs reproduce the same canonical result.
- Character knowledge and timeline checks reject impossible story combinations.
- Empty candidate sets produce documented fallback behavior rather than invalid content.
- Dialogue, quest, and world-state systems receive stable IDs and do not duplicate each other's authority.
- Human reviewers assess voice, tone, clarity, repetition, and localization readiness across representative generations.

## Gotchas
- Character knows a secret too early → knowledge and world truth are conflated → track per-character knowledge state.
- Story has no valid next beat → planner lacks terminal/fallback paths → validate reachability and graceful closure.
- Generated mission grants rewards directly → ownership boundary broken → delegate rewards to the reward system.
- Every playthrough feels similar → variation dimensions are too shallow → vary causes, context, and consequences, not only names.
- Generated content cannot be reproduced → seed/input context was discarded → record deterministic generation provenance.

## Resources
- Ink narrative scripting: https://www.inklestudios.com/ink/
- Yarn Spinner documentation: https://docs.yarnspinner.dev/
- GDC Vault: https://gdcvault.com/
- Use the target engine's data serialization and deterministic random facilities after confirming their version-specific behavior.

## Related skills
- 052 Quest and Objective Frameworks — owns objective progress and completion lifecycle.
- 053 Dialogue and Conversation Systems — presents conversations and player choices.
- 019 World-State Simulation — owns canonical world facts and world transitions.
- 099 Game Data and Configuration Architecture — owns schemas and validation for authored narrative data.

## Version notes
Last reviewed: 2026-12-26. Narrative tools and runtime integration vary by engine; validate serialization, deterministic behavior, and editor support in the pinned project version.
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