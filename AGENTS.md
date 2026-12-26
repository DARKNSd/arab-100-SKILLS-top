# GAMEFORGE AI — Repository Rules

- Repository: DARKNSd/arab-100-SKILLS-top. Keep it separate from ARABIC-ANIMATION-STUDIO and LUNA-ENGINE-MOBILE.
- Preserve the 100 specialist responsibilities unless an explicit catalogue change is reviewed.
- Inspect project root, engine, exact version, dependencies, and tests before edits.
- Read the complete primary specialist skill before implementation.
- Plan small reversible changes with state owners, interfaces, acceptance criteria, and rollback.
- Never invent engine APIs or compatibility; verify against version-matched official documentation.
- Never claim editor launch, build, publish, deployment, or multi-client test without observed evidence.
- Distinguish static inspection, unit tests, engine build, editor validation, and live multiplayer runtime tests.
- For online games, server owns money, purchases, inventory, ownership, damage, rewards, admin rights, progression, placement, saves, and event transitions.
- Treat client payloads as untrusted. Validate schema, identity, ownership, permission, ranges, cooldown, rate limit, and idempotency.
- Replicate confirmed state, animations, hit outcomes, effects, knockback, recovery, and event cleanup to observers.
- Version save data and test migrations on copies. Cap and de-duplicate offline rewards.
- Test floors, walls, ceilings, doors, hatches, cameras, and collision boundaries.
- Preserve login/registration and unrelated systems during focused changes.
- Confirm owner, repository, branch, game, and target build before editing.
- No automated delete/overwrite, arbitrary shell runner, database reset, force-push, deploy, or publish.
- See docs/USER-PROJECT-LESSONS.md and report exact evidence, limitations, and untested paths.
