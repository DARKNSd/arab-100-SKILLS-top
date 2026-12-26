---
name: 007-cloth-and-soft-body-simulation
description: >
  Builds deformable game objects such as clothing, flags, capes, ropes, soft props,
  and flexible surfaces. Designs constraints, pinning, collision, wind response,
  stability, LOD, and animation/physics handoff. Use when fabric stretches, clips,
  explodes, jitters, or must react plausibly to motion and wind. Not for rigid-body
  ragdolls, fluid solvers, or ordinary hinge/rope interaction setup.
---

# Cloth and Soft-Body Simulation

## Outcome

Create deformable objects that remain visually stable and affordable. Choose between engine-provided cloth, soft-body simulation, a constraint-based approximation, and authored deformation according to the object's purpose and performance budget.

## When to use

Use for character clothing, flags, capes, banners, flexible props, soft toys, rubber-like surfaces, and deformable meshes.

### Not for

Do not own rigid-body ragdolls, general joint/rope setup, water/fluid simulation, or procedural character animation. A rope used as a simple mechanical connection may belong to physics interactions; a deformable rope with distributed bending and collision belongs here.

## Required inputs

- Engine/version and actual cloth/soft-body solver or package.
- Mesh topology, scale, rest pose, skinning/rigging setup, and pin/anchor candidates.
- Desired material behavior: stretch, bend, shear, damping, thickness, and response to wind.
- Collision targets and whether self-collision is required.
- Camera distance, platform target, number of simultaneous simulated objects, and update budget.
- Whether cloth must affect gameplay or is visual-only.

## Workflow

1. **Classify the object's role.** Decide whether it is visual-only, physically interactive, or gameplay-critical. Avoid making clothing simulation authoritative for gameplay unless the design truly requires it.
2. **Inspect the mesh.** Check triangle distribution, edge lengths, non-manifold areas, duplicated vertices, normals, UV seams, and scale. Simulation quality depends on topology, not just solver settings.
3. **Choose the solver.** Use a built-in cloth/soft-body solver when its constraints fit. Use a lightweight constraint approximation for flags or simple accessories. Do not create a custom particle solver before establishing why the built-in option is insufficient.
4. **Define anchors and pin weights.** Specify fixed points, attachment hierarchy, blend weights, and what happens when the character or parent object is destroyed or reloaded.
5. **Set material constraints.** Tune stretch, bend, shear, damping, mass distribution, and pressure only where the solver supports them. Keep units and ranges explicit.
6. **Plan collision.** Start with a small set of stable proxy colliders. Add self-collision or dense collision only when visible penetration cannot be solved with simpler geometry.
7. **Apply external forces.** Add wind and motion from a bounded, stable source. Avoid frame-rate-dependent force application and discontinuous force spikes.
8. **Integrate with animation.** Define whether the cloth follows a skinned pose, simulates after animation, or blends between animation and physics. Make the order explicit and prevent two systems from writing the same vertices.
9. **Manage quality tiers.** Provide near/mid/far simulation levels, sleeping or disabling when hidden, and a non-simulated fallback for low-end targets.
10. **Reset and recover.** Define initial pose, teleport behavior, scene unload, character respawn, and recovery after a solver reset. Prevent stretched state from surviving a teleport.
11. **Verify.** Test representative motion, collisions, wind, fast turns, teleports, and many simultaneous cloth instances on target hardware.

## Simulation model decisions

### Mesh resolution

Use enough topology to show the folds or deformation that matter at the camera distance. More vertices increase cost and may worsen stability. Do not subdivide uniformly when the deformation needs detail only in a few regions.

### Pinning and attachment

- Pin stable anchors to a defined transform or bone.
- Blend pinning where a hard seam would look unnatural.
- Ensure anchor transforms are evaluated in the correct coordinate space.
- Rebind or reset anchors after character respawn or mesh replacement.
- Avoid parent transforms with unsupported non-uniform scale.

### Collision strategy

Prioritize simple body proxies and well-defined thickness. Cloth collision, self-collision, and collision against animated meshes are expensive and solver-dependent. Add one collision class at a time and measure the cost.

## Engine integration

- **Unity:** inspect the current Cloth component and supported mesh/skinning constraints for the project's Unity version. Do not assume a non-skinned decorative mesh can be used in the same way as character clothing.
- **Roblox Studio:** use the platform's documented physical constraints for simple flexible links; for full deformable surface behavior, verify whether the target platform API actually supports the required simulation rather than faking it with many unanchored parts.
- **Godot:** inspect SoftBody3D support and the project's selected 3D physics backend. Solver quality and performance can differ by backend and project settings.
- **Unreal Engine:** inspect the installed Chaos Cloth workflow and clothing asset pipeline. Validate simulation, collision, and skinning in the target engine version.
- **Three.js/web:** Three.js does not provide a full cloth solver by itself. Choose a physics library or implement a bounded vertex/constraint approximation; keep simulation buffers and render geometry updates separate.

## Technical guidance

Select solver fidelity from camera distance and gameplay importance. Validate mesh topology and anchor transforms before increasing solver iterations; add collision classes incrementally, keep one system responsible for vertex updates, and define reset behavior for teleports and respawns.

## Examples

- A character cape uses stable shoulder anchors, a bounded near-camera simulation, and a cheaper distant motion fallback.
- A flag uses a small constraint grid and approximate wind response instead of creating a high-cost solver for every vertex.

## Validation

- Anchors remain fixed or blend exactly as specified.
- Stretch and bend remain within the authored material limits.
- Cloth does not explode, invert, or drift after long simulation.
- Collision proxies prevent visible intersections in the approved camera range.
- Fast turns, jumps, respawns, and teleports restore a stable state.
- Quality tiers reduce solver work and maintain an acceptable silhouette.
- CPU/GPU and memory costs are measured with the maximum expected active cloth count.

## Gotchas

- **Cloth stretches into long spikes:** inspect anchors, mesh scale, topology, and constraint stiffness before increasing solver iterations blindly.
- **Fabric clips through a character:** simplify and reposition proxy colliders; dense skinned-mesh collision may be unsupported or too expensive.
- **Simulation shakes after animation:** establish evaluation order and a single vertex writer; do not feed the solver a changing pose twice per frame.
- **Object flies away after teleport:** reset or reinitialize simulation state and velocity when the parent transform jumps.
- **Flag simulation is too expensive:** use a small grid, reduced update rate, approximate wind, or vertex shader motion for distant flags.
- **Godot soft body behaves differently on another project:** inspect the selected physics backend and project version rather than assuming identical solver behavior.

## Resources

- Unity: [Cloth manual](https://docs.unity3d.com/Manual/class-Cloth.html) — read when using Unity's skinned-mesh cloth component.
- Godot: [SoftBody3D](https://docs.godotengine.org/en/stable/classes/class_softbody3d.html) and [Using SoftBody3D](https://docs.godotengine.org/en/stable/tutorials/physics/soft_body.html) — read for backend, topology, and simulation constraints.
- Unreal: [Clothing Tool](https://dev.epicgames.com/documentation/en-us/unreal-engine/clothing-tool-in-unreal-engine) — read for Chaos Cloth asset authoring.
- Roblox: [Mechanical constraints](https://create.roblox.com/docs/physics/mechanical-constraints) — read for supported rope/spring/hinge-style physical links, not a full cloth solver.
- Three.js: [Physics](https://threejs.org/manual/pages/physics.html) — read when selecting an external physics simulation.

## Related skills

- `008-ragdoll-and-procedural-rig-physics` — rigid physical skeletons and animation handoff.
- `009-fluid-simulation` — liquids and fluid-like volumes.
- `028-procedural-animation` — procedural motion generation.
- `005-physics-interaction-engineering` — ordinary rigid constraints and contact behavior.

## Version notes

Last reviewed 2026-12-26. Cloth support, solver behavior, physics backend integration, and platform permissions vary. Confirm the installed engine version and test the actual target hardware before treating editor preview as runtime evidence.

## GameForge live tools

Native Agent Skill for Claude Code and Gemini CLI. Local operations run through the shared GameForge MCP server; this file is not an executable program alone.

### Available operations
- gameforge_inspect_project
- gameforge_read_project_file
- gameforge_create_new_file
- gameforge_validate_project
- gameforge_run_checks
- gameforge_git_status

### Execution workflow
1. Call gameforge_inspect_project and verify project root, engine and structure.
2. Use gameforge_read_project_file for bounded source/config inspection; never request credentials or secrets.
3. Follow this skill's process and define state ownership, interfaces, acceptance checks and rollback.
4. Edit existing files with the coding client's native editor and review its diff. gameforge_create_new_file only creates new files, refuses overwrite and defaults to dry-run.
5. Run gameforge_validate_project and the narrowest gameforge_run_checks profile. Report missing engine tools as not run.
6. Use gameforge_git_status to summarize final branch and working tree.

### Evidence required
- Report actual files changed, behavior, tools/checks run and output.
- Distinguish static review, unit tests, engine build, editor launch and live multi-client testing.
- Verify authoritative state and remote-client convergence separately for multiplayer.
- File creation alone does not prove a feature works.

### Safety boundary
Do not delete or overwrite files, reset saves, deploy, publish or rewrite history through these tools. Destructive operations require explicit approval and a recovery point.