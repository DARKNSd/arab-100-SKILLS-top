export const SAVE_KEY = "islebound-save-v1";
export const SAVE_VERSION = 1;

export const RESOURCE_DEFINITIONS = Object.freeze({
  wood: Object.freeze({ label: "Wood", stackLimit: 30, objective: 6 }),
  stone: Object.freeze({ label: "Stone", stackLimit: 30, objective: 4 }),
  crystal: Object.freeze({ label: "Crystal", stackLimit: 20, objective: 2 })
});

export class GameState {
  constructor() {
    this.inventory = { wood: 0, stone: 0, crystal: 0 };
    this.collectedNodeIds = new Set();
    this.beaconActivated = false;
    this.revision = 0;
  }

  collect(nodeId, resourceType, amount = 1) {
    if (!nodeId || !Object.hasOwn(RESOURCE_DEFINITIONS, resourceType)) return { ok: false, reason: "invalid-resource" };
    if (!Number.isInteger(amount) || amount <= 0) return { ok: false, reason: "invalid-amount" };
    if (this.collectedNodeIds.has(nodeId)) return { ok: false, reason: "already-collected" };
    const definition = RESOURCE_DEFINITIONS[resourceType];
    if (this.inventory[resourceType] + amount > definition.stackLimit) return { ok: false, reason: "stack-limit" };
    this.inventory[resourceType] += amount;
    this.collectedNodeIds.add(nodeId);
    this.revision += 1;
    return { ok: true, resourceType, amount, total: this.inventory[resourceType] };
  }

  getObjectiveProgress() {
    return Object.fromEntries(Object.entries(RESOURCE_DEFINITIONS).map(([key, def]) => [
      key,
      { current: this.inventory[key], required: def.objective, complete: this.inventory[key] >= def.objective }
    ]));
  }

  canActivateBeacon() {
    return Object.values(this.getObjectiveProgress()).every((entry) => entry.complete);
  }

  activateBeacon() {
    if (this.beaconActivated) return { ok: false, reason: "already-activated" };
    if (!this.canActivateBeacon()) return { ok: false, reason: "requirements-not-met" };
    this.beaconActivated = true;
    this.revision += 1;
    return { ok: true };
  }

  toJSON() {
    return {
      version: SAVE_VERSION,
      inventory: { ...this.inventory },
      collectedNodeIds: [...this.collectedNodeIds],
      beaconActivated: this.beaconActivated
    };
  }

  save(storage = globalThis.localStorage) {
    try {
      storage.setItem(SAVE_KEY, JSON.stringify(this.toJSON()));
      return { ok: true };
    } catch (error) {
      return { ok: false, reason: "storage-unavailable", error };
    }
  }

  static fromJSON(raw) {
    if (!raw || typeof raw !== "object" || raw.version !== SAVE_VERSION) return { ok: false, reason: "unsupported-save" };
    const inventory = {};
    for (const [key, def] of Object.entries(RESOURCE_DEFINITIONS)) {
      const value = raw.inventory?.[key];
      if (!Number.isInteger(value) || value < 0 || value > def.stackLimit) return { ok: false, reason: "invalid-inventory" };
      inventory[key] = value;
    }
    if (!Array.isArray(raw.collectedNodeIds) || raw.collectedNodeIds.some((id) => typeof id !== "string")) {
      return { ok: false, reason: "invalid-node-list" };
    }
    if (typeof raw.beaconActivated !== "boolean") return { ok: false, reason: "invalid-beacon-state" };
    const state = new GameState();
    state.inventory = inventory;
    state.collectedNodeIds = new Set(raw.collectedNodeIds);
    state.beaconActivated = raw.beaconActivated;
    return { ok: true, state };
  }

  static load(storage = globalThis.localStorage) {
    try {
      const text = storage.getItem(SAVE_KEY);
      if (!text) return { ok: true, state: new GameState(), fresh: true };
      const parsed = GameState.fromJSON(JSON.parse(text));
      return parsed.ok ? { ...parsed, fresh: false } : { ok: true, state: new GameState(), fresh: true, recovered: parsed.reason };
    } catch {
      return { ok: true, state: new GameState(), fresh: true, recovered: "malformed-save" };
    }
  }
}