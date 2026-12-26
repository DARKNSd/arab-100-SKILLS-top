import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

const pluginRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

async function dependenciesAvailable() {
  try {
    await import("@modelcontextprotocol/sdk/server/mcp.js");
    await import("zod");
    return true;
  } catch {
    return false;
  }
}

if (!(await dependenciesAvailable())) {
  const npm = process.platform === "win32" ? "npm.cmd" : "npm";
  const install = spawnSync(npm, [
    "install",
    "--prefix",
    pluginRoot,
    "--ignore-scripts",
    "--no-audit",
    "--no-fund",
    "--omit=dev"
  ], {
    encoding: "utf8",
    timeout: 180000,
    maxBuffer: 4 * 1024 * 1024,
    windowsHide: true
  });

  if (install.stdout) process.stderr.write(install.stdout);
  if (install.stderr) process.stderr.write(install.stderr);
  if (install.error) throw new Error("Could not bootstrap GameForge dependencies: " + install.error.message);
  if (install.status !== 0) throw new Error("GameForge dependency bootstrap failed with exit code " + install.status);
  if (!(await dependenciesAvailable())) throw new Error("Pinned MCP dependencies are still unavailable after installation.");
}

await import("./server.mjs");
