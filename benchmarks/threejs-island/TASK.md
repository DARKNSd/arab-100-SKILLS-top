# Three.js Island — Benchmark Task

## Mission

Build a complete, playable, visually polished 3D third-person exploration and resource-gathering game in Three.js. The project must run in a browser and must be maintainable enough to extend into a larger game.

This is an implementation task, not a concept document. The deliverable must contain working source code, real gameplay state, connected UI, reproducible run instructions, and test evidence.

## 1. Runtime and project foundation

- Use Three.js with a pinned, explicit version and a reproducible package manifest/lockfile.
- Use a modern module-based JavaScript or TypeScript project. Prefer TypeScript if the setup remains lightweight and testable.
- Provide documented development and production commands.
- Handle renderer creation, resize, pixel ratio limits, animation loop, visibility changes, and cleanup correctly.
- Include a loading state that reflects actual asset/setup readiness; do not fake progress.
- Display a clear error state if WebGL is unavailable or initialization fails.
- Avoid hidden global state and giant single-file architecture.

## 2. World and island layout

Create one cohesive island with readable landmarks and a navigable loop:
- A safe beach/arrival area with a small camp.
- A green central meadow with resource clusters.
- A dense forest with varied tree silhouettes and clear paths.
- A rocky highland with climbable routes and lookout points.
- A small cave containing rarer resources.
- A stream or pond that visually connects parts of the terrain.
- A visible distant horizon and surrounding ocean that makes the island feel bounded but not like a flat test plane.

World requirements:
- Terrain must have a deliberate silhouette, elevation changes, slopes, paths, shore transition, and walkable collision.
- Biomes must be visually distinct through ground materials, vegetation, color palette, prop density, and lighting.
- Place landmarks to help navigation; avoid random clutter.
- Use modular, reusable environment prefabs or procedural generators with deterministic seeds.
- Use instancing or merged geometry where it materially reduces draw calls.
- Avoid obvious repeated patterns, floating props, severe intersections, and objects placed without regard to terrain slope.
- Add fog/atmospheric depth without hiding playable space.
- Include a minimap or clear compass/landmark navigation aid.

## 3. Player controller and camera

- Third-person character with responsive keyboard/mouse controls and touch controls for mobile.
- Walk, run, jump, and grounded movement with gravity.
- Stable ground detection, slope handling, collision against world obstacles, and sensible fall recovery.
- Camera follows smoothly, rotates around the player, respects pitch limits, and avoids clipping through terrain/large obstacles.
- Movement is relative to camera direction.
- Add animation states or procedural movement feedback that clearly distinguishes idle, locomotion, and jump/fall.
- Input must work after UI interaction and recover cleanly after focus loss.
- No movement through solid world geometry or permanent falling below the world.

## 4. Resource gathering gameplay

Implement a real loop:
1. Find a resource node.
2. Approach within a defined interaction radius.
3. Interact using keyboard or touch.
4. Play a gathering response with animation/VFX/audio feedback.
5. Decrease node durability or progress.
6. Grant the correct item exactly once when completed.
7. Update inventory and objective progress.
8. Respawn resources according to an explicit rule, if respawn is enabled.

Include at least:
- Wood from trees.
- Stone from rock deposits.
- Crystal from cave deposits.

Each node type needs distinct appearance, interaction feedback, time/progress behavior, and item identity. Prevent duplicate grants from repeated inputs or frame updates.

## 5. Inventory and progression

- Inventory with item identifiers, quantities, stack limits, capacity rules, and add/remove operations.
- A readable inventory panel that opens/closes and displays real runtime inventory data.
- Resource counters update from state changes, not by manually changing UI text.
- A simple objective/progression loop, such as collecting a defined amount of wood, stone, and crystal to activate a beacon at camp.
- Validate requirements before consuming items.
- Show clear success/failure feedback for interactions.
- No placeholder buttons: every visible action must work or be visibly disabled with a reason.

## 6. World interaction

- Beacon or camp device with a multi-step activation state.
- Interaction prompt appears only when a valid target is in range and unobstructed where appropriate.
- Target selection must be deterministic when multiple objects overlap.
- Use stable object IDs and explicit interaction contracts.
- Ensure UI focus and gameplay input do not conflict.

## 7. Visual quality and art direction

Target a cohesive stylized 3D art direction, not a pile of default primitives:
- Consistent proportions, silhouettes, material response, and palette.
- Terrain material variation for grass, dirt, rock, sand, and cave surfaces.
- Tree families with varied trunks/canopies; bushes, rocks, flowers, and ground details.
- Readable resource-node silhouettes.
- Water with coherent color, shoreline, and restrained surface motion.
- Sky/environment lighting, ambient fill, directional sunlight, shadows, and atmospheric perspective.
- High-quality UI hierarchy, typography, spacing, iconography, hover/pressed/disabled states, and responsive layout.
- Gathering VFX should be brief, legible, and tied to actual gameplay events.
- Use authored or procedurally generated assets with consistent style. Do not claim custom hand-modeled assets if they are procedural or sourced.
- Avoid excessive bloom, over-saturated colors, flat lighting, z-fighting, texture stretching, and noisy clutter.

## 8. Audio

- Add original or properly licensed ambient and interaction sounds.
- Include mute/volume controls and respect browser audio activation requirements.
- Avoid autoplay assumptions.
- Audio events must be tied to gameplay events and cleaned up correctly.

## 9. Save and load

- Persist inventory, objective progress, beacon state, and relevant world state.
- Use a versioned save schema and validate data when loading.
- Handle malformed or missing saves safely.
- Provide a reset-save action with confirmation.
- Clearly document that browser-local persistence is local to that browser/profile unless a server is implemented.

## 10. Performance and accessibility

- Target stable 60 FPS on a representative desktop and a practical 30–60 FPS on a representative mobile device, reporting actual measurements rather than promising unsupported results.
- Limit device pixel ratio, shadow map cost, overdraw, unnecessary allocations, and per-frame scene traversal.
- Use instancing, object reuse, and disposal rules where appropriate.
- Provide quality settings or adaptive scaling for weaker devices.
- Support keyboard and touch; ensure UI controls are labelled and have visible focus states.
- Avoid relying on color alone to communicate resource or objective state.

## 11. Automated tests and verification

Add tests for:
- Inventory add/remove, capacity, stack limits, invalid quantities, and item conservation.
- Resource gathering progress and exactly-once rewards.
- Interaction range/eligibility and duplicate input.
- Objective requirements and beacon activation transitions.
- Save schema validation, version migration, and malformed data recovery.
- Player/world collision smoke checks where the chosen test environment supports them.

Run and record:
- Dependency install from a clean checkout.
- Type checking and linting, if configured.
- Unit tests.
- Production build.
- Browser smoke test: load, move, jump, gather each resource, open inventory, complete objective, activate beacon, reload and verify save.
- Desktop and mobile viewport checks.
- Performance sample with device/browser/build details.

## 12. Required deliverables

- Complete source project.
- Clear README with setup/run/build/test commands.
- Architecture note showing module ownership and important state flows.
- Asset/source attribution list and licenses.
- Automated tests and captured results.
- Known limitations and untested items.
- A short benchmark report mapping each requirement to evidence.

## Definition of done

The benchmark is complete only when a clean checkout can install, build, launch, and play through the core loop; the tests actually run; save/load works; and the report clearly separates verified behavior from remaining limitations.
