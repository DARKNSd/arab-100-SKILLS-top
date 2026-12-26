import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import fs from "node:fs/promises";
import {
  inspectProject,
  resolveProjectRoot,
  resolveSafeExistingFile,
  validateProject,
  auditRobloxProject,
  checkAssetManifest,
  createNewFile,
  scaffoldProject,
  runApprovedCheck,
  gitStatus
} from "./lib.mjs";

const server = new McpServer({ name: "gameforge-studio", version: "2.0.0" });

function result(value, isError = false) {
  return { content: [{ type: "text", text: JSON.stringify(value, null, 2) }], isError };
}

server.registerTool("gameforge_inspect_project", {
  description: "Read-only inspection of a game project: detects engine clues, lists bounded source samples and counts extensions.",
  inputSchema: { project_root: z.string() }
}, async ({ project_root }) => {
  try { return result(await inspectProject(project_root)); }
  catch (error) { return result({ error: error.message }, true); }
});

server.registerTool("gameforge_read_project_file", {
  description: "Read one non-secret file inside project_root. Refuses traversal/symlink escapes and files larger than 64 KiB.",
  inputSchema: { project_root: z.string(), relative_path: z.string() }
}, async ({ project_root, relative_path }) => {
  try {
    const root = await resolveProjectRoot(project_root);
    const file = await resolveSafeExistingFile(root, relative_path);
    const stat = await fs.stat(file);
    if (stat.size > 64 * 1024) throw new Error("File exceeds the 64 KiB read limit");
    return result({ relative_path, bytes: stat.size, content: await fs.readFile(file, "utf8") });
  } catch (error) { return result({ error: error.message }, true); }
});

server.registerTool("gameforge_create_new_file", {
  description: "Create a missing file only. Never overwrites existing content. Dry-run by default; actual write requires confirm_write=true.",
  inputSchema: {
    project_root: z.string(),
    relative_path: z.string(),
    content: z.string(),
    dry_run: z.boolean().optional(),
    confirm_write: z.boolean().optional()
  }
}, async (args) => {
  try { return result(await createNewFile(args.project_root, args.relative_path, args.content, args)); }
  catch (error) { return result({ error: error.message }, true); }
});

server.registerTool("gameforge_scaffold_project", {
  description: "Prepare a fresh starter project for Roblox/Rojo, Godot, Unity or Three.js. Never merges into an existing directory; dry-run default and explicit confirmation required.",
  inputSchema: {
    destination: z.string(),
    engine: z.enum(["roblox-rojo", "godot", "unity", "threejs"]),
    project_name: z.string(),
    unity_version: z.string().optional(),
    dry_run: z.boolean().optional(),
    confirm_create: z.boolean().optional()
  }
}, async ({ destination, engine, project_name, unity_version, dry_run, confirm_create }) => {
  try {
    return result(await scaffoldProject(destination, engine, project_name, {
      unity_version,
      dry_run: dry_run !== false,
      confirm_create: confirm_create === true
    }));
  } catch (error) { return result({ error: error.message }, true); }
});

server.registerTool("gameforge_validate_project", {
  description: "Validate recognized project manifests and basic references without claiming to launch an engine.",
  inputSchema: { project_root: z.string() }
}, async ({ project_root }) => {
  try { return result(await validateProject(project_root)); }
  catch (error) { return result({ error: error.message }, true); }
});

server.registerTool("gameforge_audit_roblox_authority", {
  description: "Heuristically inspect Luau RemoteEvent handlers for likely missing input, permission, rate-limit and state checks. Not a security proof.",
  inputSchema: { project_root: z.string() }
}, async ({ project_root }) => {
  try { return result(await auditRobloxProject(project_root)); }
  catch (error) { return result({ error: error.message }, true); }
});

server.registerTool("gameforge_check_asset_manifest", {
  description: "Check local file paths listed in a JSON asset manifest. The manifest is an array or an object with an assets array.",
  inputSchema: { project_root: z.string(), manifest_path: z.string().optional() }
}, async ({ project_root, manifest_path }) => {
  try { return result(await checkAssetManifest(project_root, manifest_path || "assets.manifest.json")); }
  catch (error) { return result({ error: error.message }, true); }
});

server.registerTool("gameforge_run_checks", {
  description: "Run a fixed allowlist of test/check profiles. Does not accept arbitrary shell commands or model-supplied arguments.",
  inputSchema: {
    project_root: z.string(),
    profile: z.enum(["node-tests", "python-pytest", "godot-headless", "rojo-sourcemap", "luau-analyze", "unity-batchmode"])
  }
}, async ({ project_root, profile }) => {
  try { return result(await runApprovedCheck(project_root, profile)); }
  catch (error) { return result({ profile, passed: false, error: error.message }, true); }
});

server.registerTool("gameforge_git_status", {
  description: "Read-only Git branch and status summary for a project.",
  inputSchema: { project_root: z.string() }
}, async ({ project_root }) => {
  try { return result(await gitStatus(project_root)); }
  catch (error) { return result({ error: error.message }, true); }
});

await server.connect(new StdioServerTransport());
