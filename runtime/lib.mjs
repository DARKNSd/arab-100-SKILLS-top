import fs from "node:fs/promises";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);
const SKIP_DIRS = new Set([".git", "node_modules", ".godot", "Library", "Temp", "Obj", "obj", "bin", "dist", "build", ".venv", "__pycache__"]);
const BLOCKED_SEGMENTS = new Set([".env", ".ssh", ".aws", ".config", "secrets", "credentials", "private-keys"]);

export function safeRelativePath(value) {
  if (typeof value !== "string" || !value.trim()) throw new Error("relative_path must be a non-empty string");
  if (path.isAbsolute(value)) throw new Error("Absolute paths are not allowed");
  const normalized = value.replace(/\\/g, "/");
  const parts = normalized.split("/");
  if (parts.some((part) => !part || part === "." || part === "..")) throw new Error("Path traversal or empty path segment is not allowed");
  if (parts.some((part) => BLOCKED_SEGMENTS.has(part.toLowerCase()))) throw new Error("Sensitive paths are blocked");
  return parts.join(path.sep);
}

export function isInside(root, target) {
  const rel = path.relative(root, target);
  return rel === "" || (rel !== ".." && !rel.startsWith(".." + path.sep) && !path.isAbsolute(rel));
}

export async function resolveProjectRoot(value) {
  if (typeof value !== "string" || !value.trim()) throw new Error("project_root is required");
  const root = await fs.realpath(path.resolve(value));
  const stat = await fs.stat(root);
  if (!stat.isDirectory()) throw new Error("project_root must be a directory");
  return root;
}

export async function resolveSafeExistingFile(root, relativePath) {
  const safe = safeRelativePath(relativePath);
  const target = path.resolve(root, safe);
  if (!isInside(root, target)) throw new Error("Path escapes project root");
  const real = await fs.realpath(target);
  if (!isInside(root, real)) throw new Error("Symlink target escapes project root");
  const stat = await fs.stat(real);
  if (!stat.isFile()) throw new Error("Requested path is not a regular file");
  return real;
}

export async function resolveSafeNewFile(root, relativePath) {
  const safe = safeRelativePath(relativePath);
  const target = path.resolve(root, safe);
  if (!isInside(root, target)) throw new Error("Path escapes project root");
  const parent = await fs.realpath(path.dirname(target));
  if (!isInside(root, parent)) throw new Error("Parent symlink escapes project root");
  const finalTarget = path.join(parent, path.basename(target));
  try {
    await fs.lstat(finalTarget);
    throw new Error("Target already exists; overwriting is disabled");
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  return finalTarget;
}

export function detectEngines(files, topLevel = []) {
  const result = [];
  if (files.some((file) => file === "default.project.json" || file.endsWith(".rbxl") || file.endsWith(".rbxlx")) || topLevel.includes("default.project.json")) result.push("roblox-or-rojo");
  if (files.includes("project.godot") || topLevel.includes("project.godot")) result.push("godot");
  if (files.some((file) => file.startsWith("ProjectSettings/ProjectVersion.txt")) || topLevel.includes("ProjectSettings")) result.push("unity");
  if (files.some((file) => file.endsWith(".uproject"))) result.push("unreal");
  if (files.includes("package.json") && (files.some((file) => file.endsWith("src/main.js") || file.endsWith("src/main.ts")))) result.push("web-or-threejs");
  return result.length ? result : ["unknown"];
}

export async function walkProject(root, maxDepth = 4, maxFiles = 1800) {
  const output = [];
  async function visit(directory, depth) {
    if (depth > maxDepth || output.length >= maxFiles) return;
    let entries = [];
    try { entries = await fs.readdir(directory, { withFileTypes: true }); } catch { return; }
    entries.sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      if (output.length >= maxFiles) break;
      if (entry.name.startsWith(".") && entry.name !== ".github") continue;
      if (SKIP_DIRS.has(entry.name)) continue;
      const full = path.join(directory, entry.name);
      const rel = path.relative(root, full).split(path.sep).join("/");
      if (entry.isDirectory()) await visit(full, depth + 1);
      else if (entry.isFile()) output.push(rel);
    }
  }
  await visit(root, 0);
  return output;
}

export async function inspectProject(projectRoot) {
  const root = await resolveProjectRoot(projectRoot);
  const [files, topLevel] = await Promise.all([walkProject(root), fs.readdir(root)]);
  const extensions = {};
  for (const file of files) {
    const ext = path.extname(file).toLowerCase() || "[no extension]";
    extensions[ext] = (extensions[ext] || 0) + 1;
  }
  return {
    project_root: root,
    detected_engines: detectEngines(files, topLevel),
    sampled_file_count: files.length,
    sample_limit: 1800,
    extension_counts: extensions,
    top_level_entries: topLevel,
    sample_files: files.slice(0, 100)
  };
}

export function auditRobloxSource(source, filePath = "unknown.luau") {
  const lines = source.split(/\r?\n/);
  const findings = [];
  for (let i = 0; i < lines.length; i += 1) {
    if (!/OnServerEvent\s*:\s*Connect/.test(lines[i])) continue;
    const context = lines.slice(Math.max(0, i - 2), Math.min(lines.length, i + 35)).join("\n");
    const checks = [
      ["type_or_range_validation", /typeof\s*\(|math\.clamp|IsA\s*\(/.test(context)],
      ["permission_or_ownership_check", /UserId|GetRankInGroup|IsAdmin|owner|Owner|permission|CanAccess/i.test(context)],
      ["rate_limit_or_cooldown", /rate.?limit|cooldown|lastRequest|nextAllowed|throttle|requestsPer/i.test(context)],
      ["server_state_validation", /GetAttribute|FindFirstChild|table\\.find|Inventory|Balance|Currency|Can[A-Z]|\\bstate\\s*=|Economy\\.(Get|GetState)\\(/.test(context)]
    ];
    const missing = checks.filter(([, found]) => !found).map(([name]) => name);
    if (missing.length) {
      findings.push({
        severity: missing.includes("permission_or_ownership_check") ? "high" : "medium",
        file: filePath,
        line: i + 1,
        kind: "remote-handler-guard-review",
        missing_guard_hints: missing,
        note: "Heuristic only: inspect the entire handler and final server-side mutation."
      });
    }
  }
  return findings;
}

export async function auditRobloxProject(projectRoot) {
  const root = await resolveProjectRoot(projectRoot);
  const files = (await walkProject(root, 7, 4000)).filter((file) => /\.(luau|lua)$/i.test(file));
  const findings = [];
  for (const file of files) {
    const full = await resolveSafeExistingFile(root, file);
    const stat = await fs.stat(full);
    if (stat.size > 256 * 1024) continue;
    const source = await fs.readFile(full, "utf8");
    findings.push(...auditRobloxSource(source, file));
  }
  return {
    files_scanned: files.length,
    findings,
    limitation: "Static heuristic only; this is not a security proof and does not execute Roblox Studio."
  };
}

function collectPathReferences(value, result = []) {
  if (Array.isArray(value)) {
    for (const item of value) collectPathReferences(item, result);
  } else if (value && typeof value === "object") {
    if (typeof value.$path === "string") result.push(value.$path);
    for (const [key, child] of Object.entries(value)) if (key !== "$path") collectPathReferences(child, result);
  }
  return result;
}

export async function validateProject(projectRoot) {
  const root = await resolveProjectRoot(projectRoot);
  const files = await walkProject(root, 7, 5000);
  const topLevel = await fs.readdir(root);
  const errors = [];
  const warnings = [];
  const engines = detectEngines(files, topLevel);
  if (files.includes("default.project.json")) {
    try {
      const manifest = JSON.parse(await fs.readFile(path.join(root, "default.project.json"), "utf8"));
      for (const reference of collectPathReferences(manifest)) {
        const ref = reference.replace(/\\/g, "/").replace(/\/+$/, "");
        if (ref.startsWith("/") || ref.split("/").includes("..")) {
          errors.push("Unsafe Rojo $path reference: " + reference);
        } else if (!files.some((file) => file === ref || file.startsWith(ref + "/"))) {
          errors.push("Missing Rojo $path target: " + reference);
        }
      }
    } catch (error) {
      errors.push("Invalid default.project.json: " + error.message);
    }
  }
  if (files.includes("project.godot")) {
    const contents = await fs.readFile(path.join(root, "project.godot"), "utf8");
    const match = contents.match(/run\/main_scene\s*=\s*"res:\/\/([^"]+)"/);
    if (match && !files.includes(match[1])) errors.push("Godot main scene missing: res://" + match[1]);
    if (!match) warnings.push("Could not confirm Godot run/main_scene from project.godot.");
  }
  if (files.includes("package.json")) {
    try {
      const pkg = JSON.parse(await fs.readFile(path.join(root, "package.json"), "utf8"));
      for (const entry of [pkg.main, pkg.module]) {
        if (typeof entry === "string" && !files.includes(entry)) warnings.push("Package entry was not found in sampled project files: " + entry);
      }
    } catch (error) {
      errors.push("Invalid package.json: " + error.message);
    }
  }
  if (engines.includes("unity") && !files.includes("Packages/manifest.json")) warnings.push("Unity Packages/manifest.json was not found.");
  return { project_root: root, detected_engines: engines, files_checked: files.length, errors, warnings, ok: errors.length === 0 };
}

export async function checkAssetManifest(projectRoot, manifestPath = "assets.manifest.json") {
  const root = await resolveProjectRoot(projectRoot);
  const full = await resolveSafeExistingFile(root, manifestPath);
  const manifest = JSON.parse(await fs.readFile(full, "utf8"));
  const assets = Array.isArray(manifest) ? manifest : manifest.assets;
  if (!Array.isArray(assets)) throw new Error("Manifest must be an array or contain an assets array");
  const present = [];
  const missing = [];
  for (const item of assets) {
    const rel = typeof item === "string" ? item : item && item.path;
    if (typeof rel !== "string") {
      missing.push({ item, reason: "Asset entry requires a string path" });
      continue;
    }
    try {
      const fullPath = await resolveSafeExistingFile(root, rel);
      const stat = await fs.stat(fullPath);
      present.push({ path: rel, bytes: stat.size });
    } catch (error) {
      missing.push({ path: rel, reason: error.message });
    }
  }
  return { total: assets.length, present, missing, ok: missing.length === 0 };
}

export async function createNewFile(projectRoot, relativePath, content, options = {}) {
  const root = await resolveProjectRoot(projectRoot);
  if (typeof content !== "string") throw new Error("content must be a string");
  if (Buffer.byteLength(content, "utf8") > 256 * 1024) throw new Error("New file content exceeds 256 KiB");
  const dryRun = options.dry_run !== false;
  const confirmWrite = options.confirm_write === true;
  const target = await resolveSafeNewFile(root, relativePath);
  if (dryRun) return { created: false, dry_run: true, target, bytes: Buffer.byteLength(content, "utf8") };
  if (!confirmWrite) throw new Error("Set confirm_write=true after reviewing the dry-run");
  const handle = await fs.open(target, "wx");
  try { await handle.writeFile(content, "utf8"); }
  finally { await handle.close(); }
  return { created: true, dry_run: false, target, bytes: Buffer.byteLength(content, "utf8") };
}

export function scaffoldFiles(engine, projectName, unityVersion = "") {
  const name = String(projectName || "GameForgeGame").replace(/[^A-Za-z0-9_-]/g, "").slice(0, 48) || "GameForgeGame";
  if (engine === "roblox-rojo") {
    return {
      "default.project.json": JSON.stringify({
        name,
        tree: {
          $className: "DataModel",
          ReplicatedStorage: {
            $className: "ReplicatedStorage",
            Shared: { $path: "src/shared" },
            Remotes: { $path: "src/remotes" }
          },
          ServerScriptService: {
            $className: "ServerScriptService",
            Server: { $path: "src/server" }
          },
          StarterPlayer: {
            $className: "StarterPlayer",
            StarterPlayerScripts: {
              $className: "StarterPlayerScripts",
              Client: { $path: "src/client" }
            }
          }
        }
      }, null, 2) + "\n",
      "src/shared/Config.luau": "return { MaxTowerPieces = 250, StartingCash = 100, CashPerPiece = 5, RequestCooldownSeconds = 0.25 }\n",
      "src/remotes/TowerRequest.meta.json": JSON.stringify({ $className: "RemoteEvent" }, null, 2) + "\n",
      "src/server/TowerService.luau": [
        "local TowerService = {}",
        "local towers = {}",
        "",
        "function TowerService.Get(player)",
        "    return towers[player.UserId]",
        "end",
        "",
        "function TowerService.Create(player, startingCash)",
        "    if towers[player.UserId] then return towers[player.UserId] end",
        "    local state = { OwnerUserId = player.UserId, PieceCount = 0, Cash = startingCash, Version = 1 }",
        "    towers[player.UserId] = state",
        "    return state",
        "end",
        "",
        "function TowerService.TryAddPiece(player, config)",
        "    local state = towers[player.UserId]",
        "    if not state then return false, \"tower_not_ready\" end",
        "    if state.PieceCount >= config.MaxTowerPieces then return false, \"tower_limit\" end",
        "    state.PieceCount += 1",
        "    state.Cash += config.CashPerPiece",
        "    state.Version += 1",
        "    return true, state",
        "end",
        "",
        "function TowerService.Remove(player)",
        "    towers[player.UserId] = nil",
        "end",
        "",
        "return TowerService"
      ].join("\n") + "\n",
      "src/server/Bootstrap.server.luau": [
        "local Players = game:GetService(\"Players\")",
        "local ReplicatedStorage = game:GetService(\"ReplicatedStorage\")",
        "local Config = require(ReplicatedStorage.Shared.Config)",
        "local TowerService = require(script.Parent.TowerService)",
        "local remote = ReplicatedStorage.Remotes:WaitForChild(\"TowerRequest\")",
        "local lastRequest = {}",
        "",
        "Players.PlayerAdded:Connect(function(player)",
        "    TowerService.Create(player, Config.StartingCash)",
        "end)",
        "",
        "Players.PlayerRemoving:Connect(function(player)",
        "    lastRequest[player.UserId] = nil",
        "    TowerService.Remove(player)",
        "end)",
        "",
        "remote.OnServerEvent:Connect(function(player, action)",
        "    if typeof(action) ~= \"string\" or action ~= \"add_piece\" then return end",
        "    local now = os.clock()",
        "    local previous = lastRequest[player.UserId] or 0",
        "    if now - previous < Config.RequestCooldownSeconds then return end",
        "    lastRequest[player.UserId] = now",
        "    local ok, result = TowerService.TryAddPiece(player, Config)",
        "    if ok then",
        "        remote:FireAllClients(\"tower_updated\", player.UserId, result.PieceCount, result.Cash, result.Version)",
        "    else",
        "        remote:FireClient(player, \"request_rejected\", result)",
        "    end",
        "end)"
      ].join("\n") + "\n",
      "src/client/Bootstrap.client.luau": [
        "local ReplicatedStorage = game:GetService(\"ReplicatedStorage\")",
        "local remote = ReplicatedStorage.Remotes:WaitForChild(\"TowerRequest\")",
        "",
        "-- Connect this request to a button after the UI is implemented.",
        "-- The server validates the request and owns all resulting state.",
        "local function requestAddPiece()",
        "    remote:FireServer(\"add_piece\")",
        "end",
        "",
        "_G.GameForgeRequestAddPiece = requestAddPiece"
      ].join("\n") + "\n",
      "README.md": "# " + name + "\n\nRoblox/Rojo starter generated by GameForge AI. Import default.project.json using Rojo, open the synced place in Roblox Studio, and run multi-client tests. TowerService is intentionally in-memory only; add versioned DataStore persistence and a complete UI before release.\n"
    };
  }
  if (engine === "godot") {
    return {
      "project.godot": '[application]\nconfig/name="' + name + '"\nrun/main_scene="res://scenes/Main.tscn"\n\n[rendering]\nrenderer/rendering_method="gl_compatibility"\n',
      "scenes/Main.tscn": '[gd_scene load_steps=2 format=3]\n\n[ext_resource type="Script" path="res://scripts/main.gd" id="1"]\n\n[node name="Main" type="Node2D"]\nscript = ExtResource("1")\n',
      "scripts/main.gd": 'extends Node2D\n\nfunc _ready() -> void:\n    print("' + name + ' started")\n',
      "README.md": "# " + name + "\n\nGodot starter. Open project.godot with a pinned editor version and run the main scene.\n"
    };
  }
  if (engine === "threejs") {
    return {
      "package.json": JSON.stringify({ name: name.toLowerCase(), private: true, version: "1.0.0", type: "module", scripts: { dev: "vite", build: "vite build", test: "node --test" }, dependencies: { three: "^0.180.0" }, devDependencies: { vite: "^7.0.0" } }, null, 2) + "\n",
      "index.html": '<!doctype html>\n<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"><title>' + name + '</title></head><body><div id="app"></div><script type="module" src="/src/main.js"></script></body></html>\n',
      "src/main.js": [
        'import * as THREE from "three";',
        "const scene = new THREE.Scene();",
        "scene.background = new THREE.Color(0x182338);",
        "const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);",
        "camera.position.set(4, 4, 7);",
        "const renderer = new THREE.WebGLRenderer({ antialias: true });",
        "renderer.setSize(window.innerWidth, window.innerHeight);",
        'document.querySelector("#app").appendChild(renderer.domElement);',
        "scene.add(new THREE.HemisphereLight(0xffffff, 0x334455, 2));",
        "const cube = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: 0x54b7a5 }));",
        "scene.add(cube);",
        "function frame() { requestAnimationFrame(frame); cube.rotation.y += 0.005; renderer.render(scene, camera); }",
        "frame();",
        "window.addEventListener(\"resize\", () => { camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix(); renderer.setSize(window.innerWidth, window.innerHeight); });"
      ].join("\n") + "\n",
      "README.md": "# " + name + "\n\nThree.js starter. Run npm install, npm run dev, and npm run build. Add browser and interaction tests before release.\n"
    };
  }
  if (engine === "unity") {
    if (!/^\d{4}\.\d+\.\d+[abfp]\d+$/.test(unityVersion)) throw new Error("Provide an exact Unity editor version, e.g. 6000.0.0f1");
    return {
      "ProjectSettings/ProjectVersion.txt": "m_EditorVersion: " + unityVersion + "\n",
      "Packages/manifest.json": "{\n  \"dependencies\": {}\n}\n",
      "Assets/Scripts/GameBootstrap.cs": "using UnityEngine;\n\npublic sealed class GameBootstrap : MonoBehaviour\n{\n    private void Awake()\n    {\n        Debug.Log(\"" + name + " started\");\n    }\n}\n",
      "README.md": "# " + name + "\n\nUnity starter. Open with Unity Editor " + unityVersion + ". Create and save an initial scene before production.\n"
    };
  }
  throw new Error("Unsupported engine. Choose roblox-rojo, godot, unity, or threejs.");
}

export async function scaffoldProject(destinationInput, engine, projectName, options = {}) {
  if (typeof destinationInput !== "string" || !destinationInput.trim()) throw new Error("destination is required");
  const destination = path.resolve(destinationInput);
  const parent = await fs.realpath(path.dirname(destination));
  const target = path.join(parent, path.basename(destination));
  const dryRun = options.dry_run !== false;
  const confirmCreate = options.confirm_create === true;
  const generated = scaffoldFiles(engine, projectName, options.unity_version || "");
  try {
    await fs.lstat(target);
    throw new Error("Destination already exists; scaffolding never merges or overwrites");
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  if (dryRun) return { created: false, dry_run: true, destination: target, engine, files: Object.keys(generated) };
  if (!confirmCreate) throw new Error("Set confirm_create=true after reviewing the dry-run");
  await fs.mkdir(target, { recursive: false });
  try {
    for (const [relative, content] of Object.entries(generated)) {
      const file = path.join(target, ...relative.split("/"));
      await fs.mkdir(path.dirname(file), { recursive: true });
      await fs.writeFile(file, content, { encoding: "utf8", flag: "wx" });
    }
  } catch (error) {
    await fs.rm(target, { recursive: true, force: true });
    throw error;
  }
  return { created: true, dry_run: false, destination: target, engine, files: Object.keys(generated) };
}

export async function runApprovedCheck(projectRoot, profile) {
  const root = await resolveProjectRoot(projectRoot);
  const definitions = {
    "node-tests": { command: "node", args: ["--test"] },
    "python-pytest": { command: "python", args: ["-m", "pytest", "-q"] },
    "godot-headless": { command: "godot", args: ["--headless", "--path", root, "--editor", "--quit"] },
    "rojo-sourcemap": { command: "rojo", args: ["sourcemap", "default.project.json"] }
  };
  if (profile === "luau-analyze") {
    const sources = (await walkProject(root, 8, 5000)).filter((file) => /\.(luau|lua)$/i.test(file));
    if (!sources.length) throw new Error("No Luau source files found");
    const result = await execFileAsync("luau-analyze", sources, { cwd: root, timeout: 120000, maxBuffer: 4 * 1024 * 1024 });
    return { profile, exit_code: 0, stdout: result.stdout.slice(0, 20000), stderr: result.stderr.slice(0, 20000) };
  }
  if (profile === "unity-batchmode") {
    const executable = process.env.UNITY_EDITOR_PATH;
    if (!executable) throw new Error("Set UNITY_EDITOR_PATH to an installed Unity Editor executable");
    const result = await execFileAsync(executable, ["-batchmode", "-quit", "-projectPath", root, "-logFile", "-"], { cwd: root, timeout: 180000, maxBuffer: 4 * 1024 * 1024 });
    return { profile, exit_code: 0, stdout: result.stdout.slice(0, 20000), stderr: result.stderr.slice(0, 20000) };
  }
  const definition = definitions[profile];
  if (!definition) throw new Error("Unknown check profile");
  const result = await execFileAsync(definition.command, definition.args, { cwd: root, timeout: 180000, maxBuffer: 4 * 1024 * 1024 });
  return { profile, exit_code: 0, stdout: result.stdout.slice(0, 20000), stderr: result.stderr.slice(0, 20000) };
}

export async function gitStatus(projectRoot) {
  const root = await resolveProjectRoot(projectRoot);
  const result = await execFileAsync("git", ["status", "--short", "--branch"], { cwd: root, timeout: 15000, maxBuffer: 1024 * 1024 });
  return { status: result.stdout.trim(), branch_summary: result.stdout.split(/\r?\n/)[0] || "" };
}
