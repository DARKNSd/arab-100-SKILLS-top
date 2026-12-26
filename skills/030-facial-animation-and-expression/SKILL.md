---
name: 030-facial-animation-and-expression
description: >
  Builds facial performance systems: facial rigs, blendshape/pose controls,
  expression layers, visemes, speech timing, eye and gaze behavior, emotion-to-pose
  mapping, and cross-character validation. Use when character faces must communicate
  dialogue and emotion consistently. Not for full-body procedural animation,
  skeleton asset production, or dialogue writing/localization.
---

# Facial Animation and Expression

## Outcome

Create a facial animation pipeline that communicates speech, expression, gaze, and performance without unstable deformation or conflicting control sources. Own runtime facial pose/expression behavior and its data contract. Delegate creation/cleanup of the face rig and dialogue content/localization.

## When to use

Use for blendshape facial animation, facial pose libraries, viseme playback, lip-sync curves, eye direction, blinking, brow/mouth expressions, layered facial performance, and debugging faces that clip, jitter, or lose synchronization with speech.

### Not for

- Full-body procedural pose and secondary motion: 028-procedural-animation.
- Skeleton/skin and facial mesh authoring: 046-character-rigging-pipeline and 044-3d-modeling-pipeline.
- Dialogue writing and localization: 053-dialogue-and-conversation-systems and 091-localization-and-internationalization.
- Audio asset integration/mixing: 071-voice-and-dialogue-audio-pipeline.

## Required inputs

- Engine/version, character rig format, facial control names, and target runtime.
- Whether the face uses blendshapes/morph targets, joints, curves, or a hybrid rig.
- Source animation, viseme set, dialogue audio, phoneme timing, and localization scope.
- Required expressions, gaze targets, blink behavior, emotional range, and accessibility/readability needs.
- Performance targets: number of visible faces, update rate, LOD, and memory budget.
- Replication policy and whether facial motion is gameplay-critical or cosmetic.

## Workflow

1. **Inspect the face rig.** Verify control names, neutral values, limits, symmetry, corrective shapes, jaw/eye relationships, and skeleton/morph-target update order.
2. **Define a canonical control vocabulary.** Map engine/asset-specific controls to a stable semantic layer such as jaw open, lip close, lip round, smile, brow raise, blink, and gaze.
3. **Separate performance sources.** Identify authored facial clips, viseme/lip-sync curves, expression state, gaze, blink, and procedural micro-motion.
4. **Define layer priority.** Decide how speech, expression, gaze, blink, and scripted override blend. Prevent two systems from writing the same control independently.
5. **Build viseme mapping.** Map phoneme/timing input to the supported facial pose set. Use coarticulation/smoothing so neighboring mouth shapes transition naturally rather than switching as hard labels.
6. **Synchronize to audio time.** Use the dialogue/audio playback clock as the timing authority; handle pause, seek, playback-rate changes, and voice-line cancellation.
7. **Blend expression semantics.** Convert a small set of authored emotion/intention tags into bounded pose weights. Expression should support the performance rather than overpower speech or distort unrelated face regions.
8. **Implement gaze and blinking.** Define target smoothing, eye limits, blink timing, saccade policy, and focus priorities. Clamp eye rotations to rig limits and handle missing targets.
9. **Support authored overrides.** Give cutscenes and key dialogue moments an explicit priority/lease so procedural layers can yield and restore state cleanly.
10. **Validate deformations.** Test extremes, asymmetry, jaw opening, lip closure, eye movement, and combinations of expression plus speech. Use corrective shapes/pose spaces where the rig requires them.
11. **Add LOD.** Reduce update frequency or facial detail for distant/small faces; preserve synchronized speech cues when they are still visibly important.
12. **Handle networking.** Replicate semantic expression/viseme state or compact animation timing where necessary; do not stream every morph-target value at high frequency without a measured need.
13. **Build diagnostics.** Display audio timestamp, viseme, expression weights, control conflicts, and active override owner.
14. **Test across lines and characters.** Include fast speech, pauses, plosives, rounded vowels, silence, overlapping emotion cues, different rigs, and interrupted dialogue.

## Facial control contract

A canonical facial pose should declare:
- Stable semantic control ID and mapped rig control(s).
- Neutral/default value and valid range.
- Blend mode and layer priority.
- Whether it is speech-driven, expression-driven, gaze-driven, or authored.
- Duration/interpolation and cancellation behavior.
- LOD relevance and replication policy.

Keep per-character mapping data versioned. Different meshes may need different corrective shapes even when they share the same semantic control vocabulary.

## Lip-sync and expression rules

- Use the audio playback clock, not render-frame accumulation, as the timing source.
- Map phoneme/viseme samples to bounded weights and smooth transitions without erasing important consonant closures.
- Do not assume one viseme set fits every language or character design.
- Separate jaw motion from lip rounding/closure when the rig supports it.
- Expression overlays should respect speech clarity and authored facial animation.
- Missing/late timing data should fall back to a neutral or simplified mouth state rather than leaving a stale pose.
- Eye gaze needs target validation and a safe neutral direction after target loss.

## Technical guidance

Define one source of truth for each facial control and an explicit blend priority for speech, expression, gaze, and gameplay reactions. Validate jaw/viseme ranges, expression conflicts, and neutral recovery when dialogue or audio is interrupted.

## Engine integration

- **Unity:** inspect SkinnedMeshRenderer blendshapes, Animator update mode, Timeline, and any facial animation package. Keep semantic mapping separate from mesh-specific blendshape indices.
- **Roblox Studio:** inspect current facial animation/face controls available for the avatar type and platform. Verify animation permissions and replication; do not assume every custom mesh supports identical facial controls.
- **Godot:** inspect the imported scene's mesh blend-shape tracks, AnimationPlayer/AnimationTree, and version-specific skeleton APIs. Validate morph naming after reimport.
- **Unreal Engine:** inspect Morph Targets, Control Rig, Animation Blueprint layers, MetaHuman tooling if present, and audio/sequence timing. Separate asset-specific rig controls from semantic gameplay expressions.
- **Three.js/web:** use morphTargetInfluences and the selected animation runtime; align updates to the audio element/Web Audio clock and keep mesh-specific index mapping in validated data.

## Examples

- A dialogue viseme track drives mouth shapes while an expression layer adds a compatible emotion without overriding eye or jaw ownership.
- Muting or interrupting a voice line clears speech-driven facial controls and returns them to a neutral pose.

## Validation

- Every semantic facial control maps to a valid rig control and neutral value.
- Speech mouth motion remains synchronized after pause, seek, interruption, and playback-rate changes.
- Expression, gaze, blink, and speech layers blend under explicit ownership without writing conflicts.
- Extreme combinations do not cause unacceptable clipping or invalid eye/jaw motion.
- Different character rigs can use the shared semantic layer through separate mapping data.
- Distant-face LOD reduces cost without visible timing errors at expected camera distances.
- Missing animation/audio data returns to a safe neutral state.
- Reimporting/rebuilding assets does not silently remap control indices.

## Gotchas

- **Mouth keeps moving after dialogue stops:** audio cancellation does not clear viseme state.
- **Lip sync drifts over a long line:** timing uses accumulated frame delta rather than the audio clock.
- **Expression erases speech shape:** layer priorities and blend spaces are undefined.
- **Eyes rotate unnaturally:** gaze targets are not clamped to rig-specific limits.
- **Face breaks after mesh reimport:** code relies on raw morph-target indices without a validated name mapping.
- **Only one character looks correct:** semantic controls were assumed to map identically across rigs.

## Resources

- Unity: [Blend Shapes](https://docs.unity3d.com/Manual/BlendShapes.html) — mesh deformation controls and import behavior.
- Roblox: [Animation Editor](https://create.roblox.com/docs/animation/editor) — author animation assets; verify current facial control support for the avatar type.
- Godot: [AnimationPlayer](https://docs.godotengine.org/en/stable/classes/class_animationplayer.html) — animate imported facial properties and tracks.
- Unreal: [Morph Targets](https://dev.epicgames.com/documentation/en-us/unreal-engine/morph-targets-in-unreal-engine) — facial mesh deformation data.
- Three.js: [Mesh](https://threejs.org/docs/pages/Mesh.html) — morphTargetInfluences on supported meshes; verify imported morph target names.

## Related skills

- 028-procedural-animation owns full-body procedural pose layers.
- 031-animation-state-machine-design owns general animation state graphs.
- 044-3d-modeling-pipeline owns facial mesh topology and asset preparation.
- 046-character-rigging-pipeline owns rig and control compatibility.
- 071-voice-and-dialogue-audio-pipeline owns dialogue audio asset timing and delivery.
- 091-localization-and-internationalization owns language-specific text/content support.

## Version notes

Last reviewed 2026-12-26. Facial controls, blendshape import, runtime animation APIs, and avatar support vary by engine and asset type. Verify exact version and character format with a real test asset before assuming a universal mapping.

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