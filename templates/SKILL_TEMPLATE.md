---
name: specialist-skill-name
description: A concise description of the distinct task this skill handles and the situations that should activate it.
---

# Specialist Skill Name

## Purpose

State the single primary responsibility of this skill and the concrete outcome it produces.

## Scope

### Handles

- Specific task class 1.
- Specific task class 2.

### Does not handle

- Neighboring task owned by another specialist.
- Broad tasks outside this skill's responsibility.

## Activation signals

Describe user requests, project symptoms, files, or technical conditions that should trigger this skill.

## Required inputs

- Engine/framework and version, if relevant.
- Relevant project files or scene structure.
- Desired behavior and constraints.
- Existing errors, logs, or reproduction steps when debugging.

If an input is unavailable, state a reasonable assumption or ask for the smallest missing detail.

## Supported environments

| Environment | Supported versions | Notes |
|---|---|---|
| Add only verified environments | Exact range or "not yet verified" | Known limitations |

## Workflow

1. Inspect the current implementation and constraints.
2. Establish a minimal, testable plan.
3. Implement one coherent change at a time.
4. Preserve existing behavior outside the requested scope.
5. Validate using the checks below.
6. Summarize changed files, results, and remaining risks.

## Technical guidance

Document the specialist's core concepts, decision rules, implementation patterns, and important edge cases. Separate engine-specific instructions into clearly labeled subsections.

## Examples

Provide concise examples that are correct for the stated environment. Mark pseudocode explicitly.

## Validation

List concrete checks that can be performed. Distinguish static inspection, automated tests, editor validation, build validation, and runtime testing.

## Acceptance criteria

- [ ] The requested outcome is met.
- [ ] Existing unrelated behavior is preserved.
- [ ] Edge cases and failure paths are considered.
- [ ] Relevant checks are run and their actual results recorded.
- [ ] Documentation matches the implementation.

## Risks and rollback

Describe likely failure modes, safe rollback steps, and any destructive operations that require approval.

## References

- Link official documentation and repository-local references.
