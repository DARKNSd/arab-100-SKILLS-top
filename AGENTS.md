# Repository-wide Agent Instructions

## Mission

Build and maintain 100 distinct game-development specialist skills in `skills/`. Each skill must solve a meaningfully different class of problems. Do not create duplicate skills by changing only the engine name or wording.

## Before editing

1. Read this file and the relevant skill's `SKILL.md`.
2. Inspect the target engine, framework, project structure, and version when available.
3. Identify assumptions and missing information. Ask only for information that materially affects correctness.
4. Make the smallest coherent change and preserve unrelated user work.

## Technical accuracy

- Never invent APIs, engine settings, node names, package behavior, or version compatibility.
- Prefer official documentation for engine-specific claims.
- Clearly label pseudocode and illustrative examples.
- State supported engine versions and known limitations.
- Do not claim a build, test, benchmark, or runtime check passed unless its output was actually observed.
- Distinguish static code review from execution and runtime verification.

## Skill authoring rules

Every skill must:
- Have a unique name and a narrow, useful responsibility.
- Explain when it should and should not activate.
- Define required inputs and expected outputs.
- Provide a practical, ordered workflow.
- Include engine-specific guidance only where it is accurate and useful.
- Include validation and acceptance criteria.
- Mention risks, rollback, and performance implications when relevant.
- Link to references using repository-relative paths.

## Independence and overlap

Before adding a skill, compare its responsibility with the catalog and neighboring skills. If two skills share the same primary outcome, merge or redefine them. A skill may collaborate with another specialist, but must not duplicate its entire workflow.

## Changes and approvals

- Do not delete or overwrite existing user content without explicit approval.
- Avoid destructive commands and irreversible project changes.
- Explain material architectural changes before applying them.
- Keep commits small and describe their scope accurately.

## Completion reporting

Report:
- Files created or changed.
- Checks actually performed and their results.
- Remaining work and known limitations.
Never describe a planned check as a completed check.
