# Islebound — Three.js Island Benchmark

## Requirements
- Node.js 22+
- npm 10+
- A modern browser with WebGL support

## Run locally
From this directory:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Verify
```bash
npm test
npm run build
```

## Controls
- Desktop: WASD to move, mouse to orbit (click the game first), Shift to run, Space to jump, E to gather/interact, I to open the backpack.
- Touch: left virtual joystick to move, drag the world view to rotate the camera, on-screen buttons to jump and interact.

## Current implementation status
This is the first playable vertical-slice candidate, not the finished benchmark:
- Implemented: procedural island terrain, ocean/sky, trees, resource deposits, camp beacon, third-person character, keyboard/touch movement, resource collection, inventory display, objective counters, local save/load, and unit tests for core state.
- Not yet implemented: robust obstacle collision, character animation, authored GLTF assets, cave interior, polished water shader, sound system, respawning, save reset UI, browser end-to-end tests, and measured desktop/mobile performance.
- Runtime status: not yet executed in a browser in this environment.
- Automated test status: authored but not yet executed.

Do not interpret the presence of these systems as proof that they pass the full benchmark. See the benchmark-level `../SCORECARD.md`.
