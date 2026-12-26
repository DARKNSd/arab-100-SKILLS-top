# BUILD YOUR TOWER — Provisional Design Brief

## Core promise
The player builds a tower whose visible structure and progression communicate ownership, height, value, and the next meaningful upgrade.

## Working gameplay hypothesis
1. Join and receive a clearly defined starter state.
2. Acquire a valid building piece through an approved game action.
3. Place or add the piece using a predictable snapping/stacking rule.
4. Server validates the action and updates authoritative tower state.
5. Tower growth and any reward are replicated to observers.
6. Player earns and spends game currency on meaningful upgrades.
7. Tower, inventory, currency, and progression are saved and restored.

This is a design hypothesis, not a reverse-engineered transcript of the original BUILD YOUR TOWER. Verify the actual reference before finalizing exact loops, values, visuals, assets, or shop behavior.

## Systems to specify before production
- Player-to-tower ownership and spawn/assignment.
- Building-piece catalog, dimensions, rarity, value, and unlock requirements.
- Placement snapping, stacking order, overlap checks, height caps, rollback, and removal.
- Economy sources/sinks, prices, upgrade costs, and progression pacing.
- Save schema, version migrations, retries, conflict policy, and recovery.
- Offline progression policy if the original reference has it.
- Shop/inventory/tower UI, feedback, responsive layouts, and touch affordances.
- Multiplayer snapshots, deltas, join-in-progress, reconnect, and server authority.
- Admin tools and support access if included.

## Explicit assumptions
All unspecified balance values must live in versioned configuration and be marked provisional until the reference is verified. Do not copy protected artwork/audio or claim exact reproduction from a name alone.
