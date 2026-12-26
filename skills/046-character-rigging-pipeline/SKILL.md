---
name: 046-character-rigging-pipeline
description: >
  Prepares animation-ready character rigs: joint hierarchy, bone axes, bind/rest
  poses, skin weights, deformation zones, naming, retarget profiles, and export
  validation. Use when a mesh must deform reliably under skeletal animation or
  share animation data with other characters. Not for runtime IK or animation-state
  orchestration.
---

# Character Rigging Pipeline

## Outcome

Deliver a predictable, animation-ready skeleton and skinned character whose hierarchy, rest pose, joint orientation, deformation, and export data are compatible with the target runtime. Provide a rig specification and reproducible deformation checks.

This skill owns the **source character skeleton and skin binding**, not runtime animation selection or IK solving.

## When to use

- A character mesh needs a new skeleton, bone hierarchy, skin weights, or bind pose.
- Elbows, knees, shoulders, hips, neck, or deformation zones collapse or twist during animation.
- Different characters need compatible rigs or a documented retarget profile.
- Imported animation moves the wrong joints, shifts the character, or produces scale/twist errors.
- A character needs a consistent rig naming convention, attachment bones, twist joints, or export skeleton.
- A rig must support humanoid, quadruped, stylized, or non-human movement.

### Not for

- Runtime IK goals, foot placement, and end-effector solving: use [032 Inverse Kinematics](../032-inverse-kinematics/SKILL.md).
- Animation graph states and transitions: use [031 Animation State-Machine Design](../031-animation-state-machine-design/SKILL.md).
- Procedural pose modification: use [028 Procedural Animation](../028-procedural-animation/SKILL.md).
- Importing/configuring finished assets in an engine: use [043 3D Asset Integration](../043-3d-asset-integration/SKILL.md).

## Required inputs

- Character mesh, topology, object hierarchy, source DCC application/version, and intended engine.
- Character type, proportions, deformation requirements, and target animation library.
- Skeleton naming convention, root-motion policy, root/pelvis responsibilities, and attachment needs.
- Rest/bind pose, unit scale, axis convention, and export format.
- Expected retargeting targets and whether skeleton sharing is required.
- Sample poses/animations exposing deformation problems and target hardware constraints.

## Workflow

1. Inspect mesh topology, object transforms, intended movement range, and any existing skeleton/skin data.
2. Define skeleton scope: root, pelvis/hips, spine chain, neck/head, limbs, fingers, feet, optional twist/IK/helper bones.
3. Establish naming, hierarchy, local bone axes, orientation convention, and root-motion ownership before weighting.
4. Place joints inside the mesh at defensible anatomical/articulated pivot locations; verify the rest pose.
5. Bind the mesh to the skeleton and choose an appropriate skinning method supported by the DCC/runtime.
6. Weight major deformation regions first: pelvis, shoulder, elbow, wrist, hip, knee, ankle, neck, and jaw when needed.
7. Inspect deformation using extreme test poses and volume-preserving corrections where the target pipeline supports them.
8. Add twist/helper joints only to solve a demonstrated deformation issue; document their animation/retarget role.
9. Define sockets/attachment bones for hands, feet, tools, accessories, and held objects.
10. Create retarget mappings or skeleton profiles for each target rig; do not rely on matching bone names alone.
11. Export a test character and one representative animation; reimport into a clean test project.
12. Validate scale, root motion, bind pose, skin deformation, animation playback, and asset dependencies before release.

## Technical guidance

### Skeleton hierarchy and transforms

- Use one clearly defined character root. Decide whether the root represents the model origin, movement capsule, or animation root.
- Keep hierarchy acyclic and avoid unnecessary parent transforms that complicate retargeting.
- Orient local bone axes consistently. Mirrored left/right bones should follow a documented convention.
- Keep rest pose and bind pose intentional and stable. A changed bind pose can invalidate existing weights and animation.
- Distinguish root motion from pelvis motion. Do not let both independently apply the same world displacement.
- Add bones only for a functional reason: deformation, animation control, attachments, or retarget compatibility.
- Keep non-deforming helper bones out of the skinned vertex influence set unless the target workflow requires them.

### Skin weighting and deformation

- Every skinned vertex must have valid influences according to the target runtime's limits.
- Normalize weights according to the engine/DCC convention and inspect vertices at seams, shoulders, hips, and joints.
- Avoid abrupt weight discontinuities across connected surfaces unless a hard mechanical boundary is intentional.
- Use deformation test poses: raised arms, crossed arms, deep knee bend, torso twist, crouch, and extreme head turn.
- Check shoulder volume, elbow/knee pinching, wrist collapse, hip deformation, and neck intersections.
- Use corrective shapes or additional joints only when the base skinning method cannot meet the visual target.
- Inspect deformation after triangulation/export because final triangle edges can reveal artifacts not visible in the DCC viewport.

### Retarget preparation

- Retarget compatibility requires more than similar bone names. Compare hierarchy, rest pose, axis orientation, proportions, and semantic mapping.
- Define which bones are essential, optional, or intentionally unmapped.
- Keep root scale consistent and document different limb proportions.
- Separate source-animation skeleton, target-character skeleton, and retarget profile as distinct responsibilities.
- Test root motion, foot contact, hand contact, and spine pose after retargeting.

### Engine integration

- **Unity:** choose Humanoid when the rig fits the supported human mapping and Generic for non-humanoid/custom skeletons. Validate Avatar mapping, root node, muscle settings, and import clips.
- **Roblox Studio:** follow the supported rigging/skinning workflow and character rig conventions. Validate joint hierarchy, attachments, influence behavior, and current avatar requirements in the importer.
- **Godot:** use Skeleton3D/Skin resources and verify Bone Rest, bone names, and retarget profiles. Godot 4 bone-pose/rest behavior differs from Godot 3; do not reuse old assumptions.
- **Unreal Engine:** import a skinned mesh with an intentional Skeleton asset. Use compatible hierarchy or IK Rig/retarget workflows where characters differ.
- **Three.js:** skeletal animation is represented by bones, Skeleton, SkinnedMesh, and animation tracks. Verify bind matrices, bone indices/weights, and export/import compatibility with the loader.

## Examples

### Rig specification

~~~text
Character: StylizedHumanoid_A
Root: Root
Main chain: Pelvis > Spine > Chest > Neck > Head
Arms: Shoulder > UpperArm > LowerArm > Hand
Legs: UpperLeg > LowerLeg > Foot > Toe
Optional: clavicles, twist helpers, finger chains
Rest pose: documented A-pose
Root motion: applied by gameplay controller, not duplicated by pelvis
Attachments: hand grips, back socket, head accessory
Retarget profile: HumanoidProfile_A
~~~

This is an example contract, not a required universal skeleton naming scheme.

## Validation

- Hierarchy has no cycles, missing parents, duplicate semantic names, or unintended scale.
- Rest/bind pose matches the approved reference and survives export/reimport.
- All skinned vertices have valid influence data within the target engine's limits.
- Major joints pass extreme-pose deformation checks without unacceptable collapse or twisting.
- Root motion does not double-apply displacement.
- Retargeted animation preserves expected direction, proportions, and contact behavior.
- Attachment bones/sockets remain aligned in representative poses.
- Validate one static pose, looping animation, root-motion clip, and extreme deformation clip.
- Record DCC review separately from engine import, animation preview, packaged build, and device checks.

## Gotchas

- **Mesh explodes on playback** → bone indices/weights or bind matrices are invalid → inspect skin data and reimport a minimal test.
- **Elbow twists sharply** → local axes or twist distribution is unsuitable → correct bone orientation and test the full range.
- **Shoulder collapses** → insufficient topology or poor weight distribution → revise deformation loops and weights together.
- **Retargeted character leans/rotates** → rest pose or bone mapping differs → compare bone rests and semantic mapping.
- **Character drifts during locomotion** → root motion and pelvis movement are both applied → assign one movement owner.
- **Attachments move incorrectly** → socket parent/orientation convention is inconsistent → standardize attachment bones and local offsets.

## Resources

- [Unity Humanoid asset preparation](https://docs.unity3d.com/6000.0/Documentation/Manual/UsingHumanoidChars.html) — modeling, rigging, skinning, and Avatar preparation.
- [Roblox rigging and skinning](https://create.roblox.com/docs/art/modeling/rigging) — rig bones and mesh deformation.
- [Roblox rig a humanoid model](https://create.roblox.com/docs/art/modeling/rig-a-humanoid-model) — humanoid rig preparation workflow.
- [Godot retargeting 3D skeletons](https://docs.godotengine.org/en/stable/tutorials/assets_pipeline/retargeting_3d_skeletons.html) — BoneMap, rest pose, and skeleton compatibility.
- [Unreal Engine skeletons](https://dev.epicgames.com/documentation/en-us/unreal-engine/skeletons-in-unreal-engine) — bones, Skeleton assets, and animation associations.
- [Three.js SkinnedMesh](https://threejs.org/docs/pages/SkinnedMesh.html) — skeletal mesh and bind behavior.

## Related skills

- [032 Inverse Kinematics](../032-inverse-kinematics/SKILL.md) owns runtime chain solving.
- [031 Animation State-Machine Design](../031-animation-state-machine-design/SKILL.md) owns authored animation state flow.
- [043 3D Asset Integration](../043-3d-asset-integration/SKILL.md) owns engine import and validation.
- [028 Procedural Animation](../028-procedural-animation/SKILL.md) owns runtime pose layers.

## Version notes

Last reviewed: 2026-12-26. Roblox rigging, Godot retargeting, and Unreal Engine 5.9 skeleton references were checked. Bone-pose behavior and importer details vary by engine release. No rig was authored or runtime-tested.
## GameForge live tools

Native Agent Skill for Claude Code and Gemini CLI. Local executable operations are provided by the shared GameForge MCP server.

### Available operations
- gameforge_inspect_project
- gameforge_read_project_file
- gameforge_create_new_file
- gameforge_validate_project
- gameforge_run_checks
- gameforge_git_status
- gameforge_check_asset_manifest

### Execution workflow
1. Inspect the project with gameforge_inspect_project and confirm engine/version.
2. Read relevant files with gameforge_read_project_file, respecting bounded size and credential-path blocks.
3. Follow this specialist's technical workflow and define state ownership, acceptance checks and rollback.
4. Use native editor tools for existing files, then review the diff. gameforge_create_new_file creates new files only and refuses overwrite.
5. Validate with gameforge_validate_project and an appropriate gameforge_run_checks profile.
6. Inspect final changes with gameforge_git_status.

### Evidence and boundaries
Report files actually changed, tool output, test environments and untested paths. Static checks, unit tests, engine builds and live client tests are not interchangeable. Do not claim success because source files exist. No delete, overwrite, data reset, publish, deploy or history rewrite is exposed; destructive work requires approval and backup.