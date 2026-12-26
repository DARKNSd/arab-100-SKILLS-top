import fs from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const errors = [];
let catalog = [];
try {
  catalog = JSON.parse(await fs.readFile(path.join(root, "catalog", "skills.json"), "utf8"));
} catch (error) {
  errors.push("catalog/skills.json invalid: " + error.message);
}
if (catalog.length !== 100) errors.push("Expected 100 skill catalog entries, found " + catalog.length);

const seen = new Set();
for (const item of catalog) {
  if (!item.id || !item.slug || !item.name || !item.primary_responsibility) errors.push("Skill entry lacks required metadata: " + JSON.stringify(item));
  if (seen.has(item.slug)) errors.push("Duplicate skill slug: " + item.slug);
  seen.add(item.slug);
  const file = path.join(root, "skills", item.slug, "SKILL.md");
  try {
    const body = await fs.readFile(file, "utf8");
    const front = body.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    if (!front) errors.push(item.slug + ": missing YAML frontmatter");
    else if (front[1].match(/^name:\s*(.+)$/m)?.[1]?.trim() !== item.slug) errors.push(item.slug + ": frontmatter name mismatch");
    if (!body.includes("## GameForge live tools")) errors.push(item.slug + ": missing live tool binding");
    if (!Array.isArray(item.mcp_tools) || !item.mcp_tools.length) errors.push(item.slug + ": missing MCP tool map");
  } catch {
    errors.push(item.slug + ": SKILL.md missing");
  }
}

const requiredFiles = [
  "GEMINI.md","gemini-extension.json","skills/gameforge-router/SKILL.md",".mcp.json",".claude-plugin/plugin.json",
  ".claude-plugin/marketplace.json","runtime/server.mjs","runtime/launcher.mjs","runtime/lib.mjs",
  "tests/runtime.test.mjs","docs/USER-PROJECT-LESSONS.md",
  "projects/BUILD-YOUR-TOWER/acceptance-checklist.md"
];
for (const file of requiredFiles) {
  try { await fs.access(path.join(root, file)); }
  catch { errors.push("Missing required integration file: " + file); }
}

const server = await fs.readFile(path.join(root, "runtime", "server.mjs"), "utf8").catch(() => "");
const toolNames = [
  "gameforge_inspect_project","gameforge_read_project_file","gameforge_create_new_file",
  "gameforge_scaffold_project","gameforge_validate_project","gameforge_audit_roblox_authority",
  "gameforge_check_asset_manifest","gameforge_run_checks","gameforge_git_status"
];
for (const name of toolNames) if (!server.includes(name)) errors.push("MCP server missing tool: " + name);
if (!server.includes("StdioServerTransport")) errors.push("MCP server missing stdio transport");
if (server.includes("shell: true")) errors.push("Unsafe shell execution flag found");
if (!server.includes("confirm_write") || !server.includes("confirm_create")) errors.push("Explicit confirmation flags missing");
if (catalog.length === 100 && seen.size !== 100) errors.push("Skill slug uniqueness check failed");

if (errors.length) {
  console.error("Repository validation failed:");
  for (const item of errors) console.error(" - " + item);
  process.exitCode = 1;
} else {
  console.log("Validated all 100 skills, discovery metadata, MCP tool contracts, integrations, and safety gates.");
}
