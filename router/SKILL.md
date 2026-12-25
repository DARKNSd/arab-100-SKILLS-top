---
name: game-development-skill-router
description: Selects and coordinates the smallest useful set of specialist skills for game-development tasks across supported engines and platforms.
---

# Game Development Skill Router

## Purpose

Route a game-development request to the specialist skill or small combination of skills that owns the requested outcome. The router does not replace specialist instructions.

## Routing procedure

1. Identify the user's desired outcome, not just the keywords.
2. Identify the project type and engine: Unity, Roblox Studio, Godot, Unreal Engine, Three.js, or another explicitly named environment.
3. Inspect `catalog/100-skills-index.md` and select the narrowest matching specialty.
4. Read the selected skill's complete `SKILL.md`.
5. Add a second skill only when the task genuinely crosses specialties.
6. Define ownership boundaries when multiple skills are active. One skill should own each deliverable.
7. If no skill matches, state that the library has no specialist yet; do not pretend a nearby skill covers it.

## Selection rules

- Prefer one precise skill over a broad collection of loosely related skills.
- Do not activate all skills for a general game-development request.
- Engine choice changes implementation details, not the identity of a specialty.
- For cross-engine work, keep the shared design in the specialist skill and isolate engine-specific implementation notes.
- For debugging, route by the failing system and symptom.
- For performance work, route to the measured bottleneck (CPU, GPU, memory, loading, networking), not a generic optimization skill by default.

## Coordination

When multiple specialists are needed:
- Establish a shared definition of done.
- Avoid conflicting edits to the same files.
- Have the primary owner integrate the result.
- Run the relevant validation checks once the pieces are integrated.

## Safety and truthfulness

- Do not claim repository access, file inspection, execution, builds, or tests without evidence.
- Do not run destructive actions without approval.
- Prefer safe, reversible changes and explain material risks.
