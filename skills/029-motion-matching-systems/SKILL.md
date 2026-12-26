---
name: 029-motion-matching-systems
description: >
  Builds motion-matching pipelines: animation data preparation, pose feature
  extraction, trajectory queries, searchable databases, candidate scoring,
  transitions, contact-aware filtering, runtime budgets, and diagnostics. Use when
  locomotion must select matching poses from a curated motion library. Not for
  procedural secondary motion, facial animation, or authoring the skeleton itself.
---

# Motion Matching Systems

## Outcome

Create a reproducible motion-matching pipeline that selects appropriate poses and transitions from an approved animation database using current pose and desired future movement. Own data preparation, feature/query design, search, selection, and runtime validation. Delegate rig authoring and secondary procedural motion.

## When to use

Use when a character needs continuous locomotion from a motion library, varied starts/stops/turns, trajectory-sensitive animation selection, or a replacement for a large set of manually authored locomotion transitions.

### Not for

- Secondary motion and procedural pose offsets: 028-procedural-animation.
- Facial animation: 030-facial-animation-and-expression.
- General animation state-machine architecture: 031-animation-state-machine-design.
- IK contact/reach solving: 032-inverse-kinematics.
- Skeleton/skin creation: 046-character-rigging-pipeline.

## Required inputs

- Engine/version and available motion-matching/runtime animation tooling.
- Character skeleton, retargeting rules, root-motion convention, and coordinate frame.
- Source clips/captured motion with usage rights and known frame rate.
- Intended movement set, movement speed/turn range, starts/stops, surfaces, and contact requirements.
- Feature dimensions and weights or candidate built-in schema for the engine.
- Database size, target hardware, query budget, memory budget, and required determinism/network behavior.

## Workflow

1. **Audit source motion.** Check clip rights/provenance, frame rate, skeleton compatibility, root trajectory, foot/contact quality, duplicate segments, and missing movement coverage.
2. **Normalize the data.** Convert all clips to one coordinate convention, sample rate, skeleton mapping, and root-motion definition. Preserve source IDs and processing version.
3. **Segment usable ranges.** Exclude broken frames, cuts, transitions with invalid root data, and ranges where contact labels are unreliable.
4. **Define the feature vector.** Select current pose features and future trajectory samples appropriate to the movement task. Normalize units and document feature weights.
5. **Add semantic filters.** Use tags for start/stop, gait, surface, contact state, turn class, and gameplay restrictions. Filter invalid candidates before scoring.
6. **Build the pose database.** Store sample-to-clip/frame mapping, features, trajectory, contact metadata, and database version. Make the build reproducible.
7. **Choose the search structure.** Evaluate brute-force for small databases, KD-tree/nearest-neighbor indexing, clustering, or engine-provided search. Measure build cost, memory, and query latency.
8. **Design the cost function.** Combine pose difference and future trajectory difference using normalized terms. Add penalties for invalid contact discontinuities, forbidden transitions, and incompatible movement modes.
9. **Control transition quality.** Define blend duration, inertialization or pose matching strategy, transition lockout, and minimum continuation policy. Avoid jumping to a distant sample every frame.
10. **Handle contact consistency.** Keep planted-foot and hand-contact metadata where needed; avoid candidate changes that cause visible sliding or impossible contact breaks.
11. **Support runtime updates.** Query at a bounded frequency or on meaningful trajectory changes, and retain the current sample when the score difference is too small.
12. **Instrument search.** Display top candidate scores, selected clip/frame, trajectory error, contact flags, query time, and transition reason.
13. **Test edge cases.** Test rapid direction changes, stopping, pivoting, acceleration, constrained spaces, low frame rate, missing data, and database updates.
14. **Profile packaged targets.** Measure query latency, memory, animation evaluation cost, and transition artifacts on the slowest supported device.

## Feature and search design

A feature set may contain:
- Root-relative velocity and orientation.
- Selected joint positions/velocities in a consistent space.
- Future desired trajectory positions and facing directions at chosen horizons.
- Contact state/foot phase and movement-mode tags.
- Optional surface or gameplay-mode constraints.

Use only features that materially improve selection. Too many weakly weighted dimensions can make search noisy and expensive. Scale each feature so units do not unintentionally dominate.

A candidate cost can be expressed as:

~~~text
cost = pose_error * pose_weight
     + trajectory_error * trajectory_weight
     + contact_penalty
     + transition_penalty
~~~

This is a design equation, not a prescribed engine implementation. Calibrate weights using recorded examples and measured artifacts.

## Database quality rules

- Keep a manifest with clip IDs, source provenance, skeleton version, sample rate, processing tool version, and database build version.
- Avoid database entries with broken root motion, inconsistent coordinate spaces, or invalid skeleton mapping.
- Ensure every supported movement mode has sufficient candidate coverage.
- Keep transitions between incompatible contact/movement modes explicitly filtered or specially handled.
- Rebuild indices when feature definitions, normalization, clip data, or skeleton mappings change.
- Do not silently change animation database content without incrementing its version.

## Technical guidance

Treat the animation database, feature extraction, trajectory prediction, search scoring, and runtime blend as separately testable stages. Version the database with its feature schema and keep fallback transitions for missing or invalid candidates.

## Engine integration

- **Unity:** inspect current Motion Matching package/feature availability and version support before choosing a Unity-specific workflow. Keep source processing and runtime database format versioned; do not assume a package is included in every project.
- **Roblox Studio:** do not assume the engine provides a native full motion-matching database search workflow. Confirm current animation runtime limitations; a simplified curated state/clip selection may be more suitable than a large custom per-frame search.
- **Godot:** no universal built-in motion-matching database should be assumed. Prototype feature extraction/search separately and validate the custom animation integration with the pinned version.
- **Unreal Engine:** inspect the current Motion Matching/Chooser/Pose Search feature set for the installed engine version and enabled plugins. Verify database build settings, schema, and packaged runtime support.
- **Three.js/web:** implement or integrate the pose search in application code; Three.js AnimationMixer plays selected clips but does not provide a native motion-matching database. Profile browser CPU and asset-memory cost.

## Examples

- A fixed input trajectory and pose query return a reproducible candidate from a versioned test database.
- If a search candidate violates a required contact or action constraint, the system falls back to a valid authored transition.

## Validation

- Database build is deterministic for the same sources and processing version.
- Every sample maps to a valid source clip/frame and compatible skeleton.
- Candidate scoring is normalized and explainable.
- Runtime query time and memory stay within the target budget.
- Transitions do not create frequent snapping, foot sliding, or invalid contact breaks.
- Rapid stops/turns and movement-mode changes have valid candidates or explicit fallbacks.
- Database version changes invalidate incompatible cached indices.
- A recorded movement test set can be replayed to compare selection and artifacts across revisions.

## Gotchas

- **Character snaps between poses:** transition continuity and query lockout are missing or feature weights are unstable.
- **Feet slide badly:** contact metadata and trajectory features are inadequate or source clips are inconsistent.
- **One clip always wins:** feature normalization or candidate filters are incorrectly configured.
- **Search cost grows too high:** index strategy and query frequency are not matched to database size.
- **A database update breaks runtime:** feature schema or skeleton version changed without rebuilding the index.
- **A supposedly supported engine lacks the feature:** package/feature availability was assumed instead of verified.

## Resources

- Unity: [Animation system manual](https://docs.unity3d.com/Manual/AnimationSection.html) — inspect current animation package and feature availability for the target release.
- Roblox: [Animation Editor](https://create.roblox.com/docs/animation/editor) — author/source clips; it is not a full motion-matching database.
- Godot: [AnimationTree](https://docs.godotengine.org/en/stable/tutorials/animation/animation_tree.html) — runtime animation blending for a custom selection system.
- Unreal: [Motion Matching Debugging](https://dev.epicgames.com/documentation/unreal-engine/motion-matching-debugging-in-unreal-engine?application_version=5.9) — inspect Pose Search database selections and runtime query diagnostics; verify the matching engine version and enabled plugins.
- Three.js: [AnimationMixer](https://threejs.org/docs/pages/AnimationMixer.html) — play selected animation clips, not the search algorithm.

## Related skills

- 028-procedural-animation owns secondary procedural pose layers.
- 031-animation-state-machine-design owns general animation graph/state orchestration.
- 032-inverse-kinematics owns explicit contact/reach correction.
- 046-character-rigging-pipeline owns skeleton/skin compatibility.
- 083-regression-and-compatibility-testing owns cross-version animation regression checks.

## Version notes

Last reviewed 2026-12-26. Motion-matching features and plugin names differ by engine release. Verify the installed version, licensed tool availability, database format, and packaged target support before claiming native support.

## GameForge live tools

This is a native specialist Agent Skill for Claude Code and Gemini CLI. Real local operations are provided by the shared GameForge MCP server.

### Available operations
- gameforge_inspect_project
- gameforge_read_project_file
- gameforge_create_new_file
- gameforge_validate_project
- gameforge_run_checks
- gameforge_git_status

### Required workflow
1. Inspect the target with gameforge_inspect_project and confirm the root and engine.
2. Read relevant bounded files with gameforge_read_project_file; do not request credentials or secrets.
3. Apply the specialist workflow after defining state ownership, interface boundaries, acceptance criteria and rollback.
4. Use native editor tools for existing-file edits and inspect the diff. gameforge_create_new_file only creates new files, refuses overwrite and defaults to dry-run.
5. Run gameforge_validate_project and the narrowest relevant gameforge_run_checks profile.
6. Check final branch and changes with gameforge_git_status.

### Proof of completion
Report exact changes, actual tool calls, test output, and untested runtime cases. Static review, unit testing, engine builds, editor launch, and live multiplayer are separate evidence levels. Do not claim a feature works because its file exists.

### Approval boundary
Do not delete, overwrite, publish, deploy, reset data, or rewrite history through the base MCP tools. Ask for approval and preserve a rollback point for destructive work.