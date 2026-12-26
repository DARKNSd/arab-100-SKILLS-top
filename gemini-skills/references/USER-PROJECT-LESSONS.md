# User Project Lessons and Regression Rules

These are recurring failure classes to prevent, not claims that all projects contain these bugs.

Multiplayer: test with two clients; assert server state separately from client replicas; replicate confirmed state, animations, hit outcomes, effects, knockback, recovery, event phases and cleanup; handle spawn/despawn, late join, reconnect, ownership, and stale references.

Authority: client data is untrusted. Server owns money, purchases, inventory, ownership, theft/return, damage, rewards, admin permissions/events and progression. Re-check permissions on every admin action. Validate schema, ranges, identity, ownership, cooldowns, rate limits and idempotency. Replayed requests must not double-charge, double-grant, or double-place.

Persistence: version schemas and test migrations on copies. Handle concurrent writes and retry. Offline income is server-calculated, capped, and protected against duplicate claims.

Geometry: test floor, wall, ceiling, door, hatch, camera and map boundaries. Prevent gaps and unintended falls.

Animation: verify that observers see remote state, animation, impacts, knockback, ragdoll/recovery, and event cleanup.

Mobile: profile CPU, GPU, memory, network and loading separately; test touch, safe areas, scaling, suspend/resume, and frame pacing.

Project hygiene: confirm repository owner, branch, project root, engine version and target build. Preserve known-good artifacts, assets, login/registration and unrelated features. Never substitute similarly named projects or builds.

Evidence: record symptom, reproduction, state owner, minimal fix, focused test, regression suite and runtime checks not performed.
