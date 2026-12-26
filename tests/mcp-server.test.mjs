import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createInterface } from "node:readline";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

function startServer(t) {
  const child = spawn(process.execPath, ["runtime/server.mjs"], {
    cwd: process.cwd(),
    stdio: ["pipe", "pipe", "pipe"]
  });
  const lines = createInterface({ input: child.stdout });
  const pending = new Map();
  const received = new Map();
  const stderr = [];
  child.stderr.setEncoding("utf8");
  child.stderr.on("data", (chunk) => stderr.push(chunk));
  lines.on("line", (line) => {
    let message;
    try { message = JSON.parse(line); }
    catch { stderr.push("Invalid stdout MCP line: " + line); return; }
    const key = String(message.id);
    const waiter = pending.get(key);
    if (waiter) {
      pending.delete(key);
      waiter.resolve(message);
    } else if (message.id !== undefined) {
      received.set(key, message);
    }
  });
  function request(id, method, params = {}) {
    const key = String(id);
    return new Promise((resolve, reject) => {
      const prior = received.get(key);
      if (prior) {
        received.delete(key);
        resolve(prior);
        return;
      }
      const timeout = setTimeout(() => {
        pending.delete(key);
        reject(new Error("Timed out waiting for MCP response " + key + ". stderr=" + stderr.join("")));
      }, 5000);
      pending.set(key, {
        resolve: (message) => { clearTimeout(timeout); resolve(message); }
      });
      child.stdin.write(JSON.stringify({ jsonrpc: "2.0", id, method, params }) + "\n");
    });
  }
  t.after(() => {
    lines.close();
    child.kill();
  });
  return { child, request, stderr };
}

test("MCP stdio server initializes, lists tools, and executes project inspection", async (t) => {
  const client = startServer(t);
  const init = await client.request(1, "initialize", {
    protocolVersion: "2025-11-25",
    capabilities: {},
    clientInfo: { name: "gameforge-ci-test", version: "1.0.0" }
  });
  assert.equal(init.error, undefined);
  assert.ok(init.result.capabilities.tools);

  client.child.stdin.write(JSON.stringify({
    jsonrpc: "2.0",
    method: "notifications/initialized"
  }) + "\n");

  const listed = await client.request(2, "tools/list");
  assert.equal(listed.error, undefined);
  assert.equal(listed.result.tools.length, 9);
  assert.ok(listed.result.tools.some((tool) => tool.name === "gameforge_scaffold_project"));

  const temp = await fs.mkdtemp(path.join(os.tmpdir(), "gameforge-mcp-"));
  try {
    await fs.writeFile(path.join(temp, "project.godot"), "[application]\nconfig/name=\"MCP test\"\n");
    const called = await client.request(3, "tools/call", {
      name: "gameforge_inspect_project",
      arguments: { project_root: temp }
    });
    assert.equal(called.error, undefined);
    const payload = JSON.parse(called.result.content[0].text);
    assert.ok(payload.detected_engines.includes("godot"));
    assert.equal(called.result.isError, undefined);
  } finally {
    await fs.rm(temp, { recursive: true, force: true });
  }
});
