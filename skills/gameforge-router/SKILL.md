---
name: gameforge-router
description: Routes design, coding, debugging, optimization, testing, and release requests to the narrowest of 100 GameForge specialists.
---

# GameForge Router

1. Identify the outcome, target game, new/existing project, engine, version, and devices.
2. For existing projects, call gameforge_inspect_project and confirm the root and detected engine.
3. Select the narrowest primary specialist from catalog/skills.json.
4. Read its full SKILL.md before implementation.
5. Add secondary specialists only for separate deliverables with distinct ownership.
6. Inspect relevant source, tests, manifests, and Git status.
7. Plan a small reversible change and observable acceptance criteria.
8. Use MCP tools within their stated boundaries and native client editing for existing files.
9. Run the narrowest relevant checks and then broader regression tests.
10. Report changed files, evidence, limitations, and remaining risks.

Engine clues: default.project.json/.rbxl/.rbxlx for Roblox/Rojo; ProjectSettings/ProjectVersion.txt for Unity; project.godot for Godot; .uproject for Unreal; package.json with Three.js imports for Three.js. Treat them as clues, not proof.

For networked work, verify authoritative server state and remote-client convergence separately. For persistence, test migrations/retries/duplicate claims. For animations, verify observer visibility. For mobile, check touch, safe areas, loading, memory, and frame pacing.

Apply docs/USER-PROJECT-LESSONS.md and projects/BUILD-YOUR-TOWER/ contracts when relevant.
