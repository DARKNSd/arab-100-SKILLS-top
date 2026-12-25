---
name: skill-name-matching-directory
description: >
  Describe the exact work this specialist performs, concrete user phrases or project
  symptoms that should activate it, supported environments where verified, and the
  adjacent task it does not own. End with a Not for clause naming the neighbouring owner.
---

# Specialist Skill Name

## Outcome

State the specific result this specialist owns. Describe the boundary between this skill and adjacent specialties.

## When to use

List concrete triggers: task phrases, files, API names, symptoms, or project situations.

### Not for

Name adjacent responsibilities and the exact neighboring skill that owns them. Avoid broad overlap.

## Required inputs

List project evidence and constraints needed for a correct implementation. Say what to inspect when the user does not provide the information.

## Workflow

1. Inspect project structure, engine version, existing implementation, and constraints.
2. Define observable behavior, ownership, and invariants before editing.
3. Choose the smallest implementation consistent with the engine's idioms.
4. Implement in reviewable steps and preserve unrelated behavior.
5. Add or update focused automated tests and engine-level checks.
6. Run the checks available in the environment; state clearly what could not be run.

## Technical guidance

Document the specialist's core decisions, implementation patterns, edge cases, and exact engine-specific guidance. Clearly label pseudocode. Do not invent API names or version support.

## Examples

Include only examples that are useful and correct for a stated environment. Mark pseudocode explicitly and explain the expected result.

## Validation

Give reproducible checks with expected pass conditions. Distinguish static checks, automated tests, editor validation, builds, and device/runtime checks.

## Gotchas

Use symptom → likely cause → remedy entries. Add failures discovered during real use; do not invent claims that a behavior was observed.

## Resources

Link official documentation and explain when each link should be read. Keep long reference material in this skill's own `references/` directory and link it directly here.

## Related skills

Link neighboring specialists and explain the handoff boundary.

## Version notes

Add a dated last-reviewed line. State the versions actually checked and any API or behavior that may vary; never claim support that has not been verified.
