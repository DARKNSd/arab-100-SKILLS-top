import { describe, expect, it } from "vitest";
import { GameState, SAVE_VERSION } from "../core/GameState.js";

function memoryStorage() {
  const values = new Map();
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value)
  };
}

describe("GameState resource gathering", () => {
  it("grants a resource node only once", () => {
    const state = new GameState();
    expect(state.collect("tree-1", "wood", 2).ok).toBe(true);
    expect(state.collect("tree-1", "wood", 2)).toMatchObject({ ok: false, reason: "already-collected" });
    expect(state.inventory.wood).toBe(2);
  });

  it("rejects invalid resources and quantities", () => {
    const state = new GameState();
    expect(state.collect("x", "gold", 1).ok).toBe(false);
    expect(state.collect("x", "wood", 0).ok).toBe(false);
    expect(state.collect("x", "wood", 1.5).ok).toBe(false);
    expect(state.inventory.wood).toBe(0);
  });

  it("enforces stack limits without consuming the node", () => {
    const state = new GameState();
    state.inventory.wood = 29;
    expect(state.collect("tree-full", "wood", 2)).toMatchObject({ ok: false, reason: "stack-limit" });
    expect(state.collectedNodeIds.has("tree-full")).toBe(false);
  });

  it("activates the beacon only after all objective requirements", () => {
    const state = new GameState();
    expect(state.activateBeacon()).toMatchObject({ ok: false, reason: "requirements-not-met" });
    state.collect("w1", "wood", 6);
    state.collect("s1", "stone", 4);
    state.collect("c1", "crystal", 2);
    expect(state.activateBeacon()).toEqual({ ok: true });
    expect(state.activateBeacon()).toMatchObject({ ok: false, reason: "already-activated" });
  });

  it("round-trips a versioned save", () => {
    const state = new GameState();
    state.collect("tree-1", "wood", 2);
    const storage = memoryStorage();
    expect(state.save(storage).ok).toBe(true);
    const loaded = GameState.load(storage);
    expect(loaded.fresh).toBe(false);
    expect(loaded.state.inventory.wood).toBe(2);
    expect(loaded.state.collectedNodeIds.has("tree-1")).toBe(true);
    expect(SAVE_VERSION).toBe(1);
  });

  it("recovers from malformed or invalid save data", () => {
    const storage = memoryStorage();
    storage.setItem("islebound-save-v1", "{not-json");
    expect(GameState.load(storage)).toMatchObject({ ok: true, fresh: true, recovered: "malformed-save" });
    storage.setItem("islebound-save-v1", JSON.stringify({ version: 1, inventory: { wood: -1, stone: 0, crystal: 0 }, collectedNodeIds: [], beaconActivated: false }));
    expect(GameState.load(storage)).toMatchObject({ ok: true, fresh: true, recovered: "invalid-inventory" });
  });
});