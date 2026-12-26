# Three.js Island — Skill Activation and Ownership Map

This map defines expected specialist contributions. The router must still read each selected skill's complete `SKILL.md` before using it. The benchmark is not passed merely because all skills are listed.

| Skill ID | Specialist | Benchmark responsibility | Evidence required |
|---|---|---|---|
| 001 | Game Engine Architecture | Module boundaries, lifecycle, state ownership, dependency direction | Architecture note, dependency map, one traced gameplay path |
| 002 | Gameplay Systems Engineering | Gathering, interaction commands, objectives, beacon state transitions | Rule tests, duplicate-request tests, working vertical slice |
| 003 | Character Controller Engineering | Third-person locomotion, grounding, slopes, jump, collision | Runtime movement checks and edge-case test notes |
| 005 | Physics Interaction Engineering | World collision, interactable obstruction/range contracts | Collision and interaction verification |
| 011 | Procedural World Generation | Deterministic island layout and biome/resource placement | Reproducible seed and generation validation |
| 012 | Terrain and Landscape Systems | Terrain geometry, walkability, terrain collision, LOD strategy | Terrain slope/collision evidence |
| 017 | Level Design and Spatial Pacing | Traversal loop, landmarks, route readability, resource placement | Playthrough review and navigation findings |
| 033 | Rendering Architecture | Renderer lifecycle, scene/render passes, GPU resource lifecycle | Build/runtime checks and cleanup evidence |
| 034 | Lighting and Exposure | Sun/environment lighting, shadow balance, exposure | Visual review under declared settings |
| 035 | Shader and Material Programming | Terrain, water, and stylized material implementation | Shader/material inspection and browser compatibility |
| 038 | Shadow Systems | Shadow coverage, bias, filtering, performance budget | Shadow artifact review and measured cost |
| 040 | Particle and VFX Systems | Gathering feedback, resource effects, beacon activation effects | Event-linked VFX checks and lifecycle cleanup |
| 041 | Cinematic Camera Systems | Third-person follow/orbit camera, collision, framing | Camera collision and input checks |
| 043 | 3D Asset Integration | Model/material import, transforms, hierarchy, attribution | Asset manifest and import/runtime checks |
| 047 | UI and HUD Engineering | HUD, inventory panel, prompts, objective display, responsive controls | Interaction checks at desktop/mobile sizes |
| 048 | Inventory Architecture | Item definitions, stacks, capacity, atomic add/remove | Unit tests and item conservation assertions |
| 054 | Save and Load Architecture | Versioned local save, validation, migration, recovery | Reload tests, malformed-save test, migration fixture |
| 076 | CPU Performance Optimization | Frame-loop, simulation, allocations, CPU profiling | Profile capture or reproducible measurements |
| 077 | GPU Performance Optimization | Draw calls, shadows, shader cost, overdraw, pixel ratio | Renderer metrics and GPU profiling where available |
| 078 | Memory and Resource Optimization | Geometry/material/texture lifecycle, disposal, pooling | Repeated scene lifecycle/memory observations |
| 079 | Mobile Game Optimization | Touch, viewport, device pixel ratio, thermals and frame pacing | Actual mobile-device test or explicitly blocked status |
| 081 | Automated Gameplay Testing | Deterministic gameplay tests and end-to-end scenarios | Executed test output and reproducible commands |
| 082 | Debugging and Root-Cause Analysis | Diagnose benchmark failures and verify minimal fixes | Reproduction, cause evidence, regression result |
| 083 | Regression and Compatibility Testing | Desktop/mobile/browser compatibility matrix | Matrix with tested/blocked/not-tested labels |
| 099 | Game Data and Configuration Architecture | Resource/item/world definitions, validation, tuning data | Schema validation and invalid-data tests |

## Collaboration rules

- 001 owns architecture boundaries, not every implementation.
- Each specialist owns only its declared subsystem.
- 002 owns gameplay rule outcomes; 048 owns inventory data operations; 054 owns persistence; 047 only presents state.
- 003 owns locomotion; 041 owns camera behavior; 005 owns general physical interaction contracts.
- 011 owns macro world placement; 012 owns terrain representation and terrain queries; 017 owns player experience and spatial pacing.
- 033 owns render architecture; 034 owns lighting; 035 owns shader/material code; 038 owns shadow quality; 040 owns event-driven VFX.
- 076/077/078/079 measure and optimize different bottlenecks; do not label the game optimized without measurements.
- 081 executes behavior coverage; 082 diagnoses failures; 083 evaluates supported configurations.

## Evaluation rule

If a specialist is invoked, record:
1. Why its scope matched the task.
2. Which files or artifacts it changed or reviewed.
3. What concrete output it produced.
4. Which validation commands/checks were actually executed.
5. What failed, remained blocked, or was not tested.
