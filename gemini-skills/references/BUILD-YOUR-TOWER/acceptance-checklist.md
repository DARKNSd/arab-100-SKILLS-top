# BUILD YOUR TOWER — Acceptance Checklist

## Gameplay
- [ ] New player receives a consistent starter state.
- [ ] Valid build request commits once; invalid request is rejected without changing state.
- [ ] Piece placement, stacking, overlap, and height constraints work at boundary cases.
- [ ] Currency and inventory are conserved across purchase/place/refund flows.
- [ ] Progression and shop values come from versioned server-owned configuration.

## Multiplayer
- [ ] Two clients see the same confirmed tower structure and ownership.
- [ ] Late joiners receive a correct tower snapshot.
- [ ] Reconnect does not duplicate blocks, currency, or rewards.
- [ ] One player cannot modify another player's tower without an explicit server-authorized rule.
- [ ] Observers see important state transitions and visual effects.

## Persistence
- [ ] Fresh and existing profile fixtures load correctly.
- [ ] Retry/timeouts do not double-grant or double-charge.
- [ ] Migration preserves stable IDs and known fields.
- [ ] Offline rewards are capped and replay-safe if implemented.

## Security
- [ ] Client-provided currency, price, reward, owner ID, or admin flag cannot directly alter state.
- [ ] Admin actions verify permissions on the server for every request.
- [ ] Every state-changing remote validates payload and rate.

## UI and devices
- [ ] Shop, inventory, tower view, and HUD fit desktop and mobile safe areas.
- [ ] Touch interactions do not depend on hover or tiny controls.
- [ ] Loading, empty, error, cooldown, success, and rejection states are visible.

## Evidence
- [ ] Unit/logic tests pass.
- [ ] Project manifest validation passes.
- [ ] Engine/editor launch/build test passes on the declared toolchain.
- [ ] Two-client test passes before claiming multiplayer is complete.
- [ ] Unverified platforms, missing art/audio, placeholder values, and manual steps are documented.
