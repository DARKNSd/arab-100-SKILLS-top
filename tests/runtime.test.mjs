import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import {
  safeRelativePath,
  isInside,
  detectEngines,
  auditRobloxSource,
  scaffoldFiles,
  createNewFile,
  validateProject
} from "../runtime/lib.mjs";

test("safeRelativePath blocks traversal, absolute paths and secrets", () => {
  assert.throws(() => safeRelativePath("../outside.txt"));
  assert.throws(() => safeRelativePath("/etc/passwd"));
  assert.throws(() => safeRelativePath(".env"));
  assert.equal(safeRelativePath("src/game/Main.luau"), path.join("src", "game", "Main.luau"));
});

test("isInside rejects paths outside project root", () => {
  assert.equal(isInside("/tmp/game", "/tmp/game/src/main.js"), true);
  assert.equal(isInside("/tmp/game", "/tmp/other/main.js"), false);
});

test("engine detection recognizes Roblox, Godot, Unity and web", () => {
  assert.deepEqual(detectEngines(["default.project.json"]), ["roblox-or-rojo"]);
  assert.deepEqual(detectEngines(["project.godot"]), ["godot"]);
  assert.deepEqual(detectEngines(["ProjectSettings/ProjectVersion.txt"]), ["unity"]);
  assert.deepEqual(detectEngines(["package.json", "src/main.js"]), ["web-or-threejs"]);
});

test("Roblox static audit reports a remote handler missing guard hints", () => {
  const source = [
    "remote.OnServerEvent:Connect(function(player, amount)",
    " cash.Value += amount",
    "end)"
  ].join("\n");
  const findings = auditRobloxSource(source, "src/server/Shop.server.luau");
  assert.equal(findings.length, 1);
  assert.ok(findings[0].missing_guard_hints.includes("rate_limit_or_cooldown"));
  assert.ok(findings[0].missing_guard_hints.includes("permission_or_ownership_check"));
});

test("Roblox static audit recognizes visible guard hints", () => {
  const source = [
    "remote.OnServerEvent:Connect(function(player, action)",
    " if typeof(action) ~= \"string\" then return end",
    " if not Permissions.IsAdmin(player) then return end",
    " if not RateLimiter:Allow(player.UserId) then return end",
    " local state = Economy.Get(player)",
    "end)"
  ].join("\n");
  assert.equal(auditRobloxSource(source).length, 0);
});

test("scaffold templates include entry files and require a Unity version", () => {
  assert.ok(Object.hasOwn(scaffoldFiles("roblox-rojo", "Tower"), "default.project.json"));
  assert.ok(Object.hasOwn(scaffoldFiles("godot", "Tower"), "project.godot"));
  assert.ok(Object.hasOwn(scaffoldFiles("threejs", "Tower"), "src/main.js"));
  assert.throws(() => scaffoldFiles("unity", "Tower"));
  assert.ok(Object.hasOwn(scaffoldFiles("unity", "Tower", "6000.0.0f1"), "ProjectSettings/ProjectVersion.txt"));
});

test("createNewFile is dry-run by default and refuses overwriting", async () => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "gameforge-"));
  try {
    await fs.mkdir(path.join(root, "src"));
    const dry = await createNewFile(root, "src/new.txt", "hello");
    assert.equal(dry.created, false);
    assert.equal(await fs.access(path.join(root, "src/new.txt")).then(() => true).catch(() => false), false);
    const write = await createNewFile(root, "src/new.txt", "hello", { dry_run: false, confirm_write: true });
    assert.equal(write.created, true);
    await assert.rejects(createNewFile(root, "src/new.txt", "overwrite", { dry_run: false, confirm_write: true }));
  } finally {
    await fs.rm(root, { recursive: true, force: true });
  }
});

test("project validation rejects malformed Rojo path references", async () => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "gameforge-rojo-"));
  try {
    await fs.writeFile(path.join(root, "default.project.json"), JSON.stringify({ tree: { Shared: { $path: "../outside" } } }));
    const report = await validateProject(root);
    assert.equal(report.ok, false);
    assert.ok(report.errors.some((item) => item.includes("Unsafe Rojo")));
  } finally {
    await fs.rm(root, { recursive: true, force: true });
  }
});
