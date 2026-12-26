# BUILD YOUR TOWER — Regression Risks

- Client-only tower placement appears locally but is not committed by the server.
- Owner sees a block but observers see a missing, duplicated, or stale model.
- UI announces a purchase before server confirmation.
- Retry/timeout grants the same block or currency twice.
- Reconnect assigns saved tower state to the wrong player.
- Offline earnings trust client time or reward amounts.
- Admin controls are hidden in UI but the remote still accepts unauthorized calls.
- A rendered block exists without an authoritative saved record.
- A saved placement exists but is not reconstructed on rejoin.
- Updating shop/HUD silently breaks login, registration, or unrelated menus.
- Floor snapping, max height, overlap, or bounds create gaps, clipping, or fall-through.
