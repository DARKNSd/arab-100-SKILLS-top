---
name: 071-voice-and-dialogue-audio-pipeline
description: >
  Own the production-to-runtime pipeline for recorded spoken dialogue: scripts, recording metadata, edit/QC, localization variants, cue authoring, subtitle alignment, and playback integration. It does not own branching conversation logic (053), facial animation systems (030), or the general audio runtime (067).
---

# Voice and Dialogue Audio Pipeline
## Outcome
Deliver traceable, correctly edited, localized, timed, and runtime-playable spoken dialogue assets with reliable cue-to-line identity and subtitle alignment.
## When to use
- Plan voice recording, pickup sessions, naming, takes, edit, approval, and delivery.
- Import dialogue recordings and connect them to speaker/line/cue IDs.
- Build voice banks, localized variants, subtitle timing, and dialogue playback integration.
### Not for
Branching dialogue graphs and choices belong to 053; facial rigging and visemes belong to 030; global buses and voice concurrency belong to 067.
## Required inputs
- Dialogue script or export with stable line IDs, speaker IDs, context, and pronunciation notes.
- Target languages, locale fallback policy, platform formats, sample-rate/channel constraints, and loudness requirements.
- Recording/editing source, usage rights and approvals, delivery naming convention, and runtime cue interface.
- Subtitle rules, timing precision, speaker presentation, and accessibility requirements.
## Workflow
1. Inspect the dialogue source and establish immutable IDs independent of translated text or filenames.
2. Define a manifest schema for line ID, speaker, locale, take, status, duration, format, checksum, and approval.
3. Freeze script revision and record a revision identifier; route later script changes through explicit change tracking.
4. Prepare pronunciation, emotion, pacing, character context, and alternate-take notes for each session.
5. Record or ingest takes while preserving original masters and take metadata.
6. Edit approved takes for clean starts/ends, consistent room tone, breaths, and natural performance; do not erase meaningful acting.
7. Apply only documented processing and preserve an unprocessed source for re-editing.
8. Normalize technical format in a batch with logged settings; avoid repeated lossy conversions.
9. Run QC for clipping, noise, clicks, missing words, truncation, channel layout, and intelligibility.
10. Mark each line as draft, recorded, edited, reviewed, approved, rejected, or pickup-required.
11. Export locale-specific assets using deterministic paths and stable IDs; never use translated strings as primary keys.
12. Align subtitle cues to audible speech, including pauses and speaker changes; validate reading duration and overlap policy.
13. Connect runtime dialogue events to the manifest through a generated lookup table or data asset.
14. Define fallback when a locale line is missing: approved fallback locale, subtitle-only, or intentionally silent; never silently substitute the wrong character.
15. Validate cue interruption, skip, replay, scene unload, save/load, and rapid line transitions.
16. Package a review report listing missing lines, obsolete assets, orphaned cues, duplicate IDs, and unresolved approvals.
## Technical guidance
- Separate script identity, recording take identity, final asset identity, and runtime cue identity.
- Keep source masters immutable; generated exports should be reproducible from source plus processing settings.
- Store subtitle timing in a documented time base and specify whether timestamps are clip-relative or timeline-relative.
- Treat loudness targets and codec choices as project/platform decisions, not universal constants.
- Use deterministic import rules and content hashes to detect stale or mismatched files.
- Keep voice playback requests data-driven; pass speaker, line, locale, priority, and interruption policy explicitly.
- Unity, Unreal, Godot, Roblox, and web runtimes have different importers and audio APIs; inspect the target version and verify supported formats before prescribing settings.
- Do not expose private performer information in runtime manifests or public logs.
## Examples
- A line ID remains stable across English and Arabic recordings while each locale points to its own approved clip and subtitle timing.
- A changed script revision marks only affected lines as pickup-required and retains the previous approved take for rollback.
- A missing localized line triggers the project's explicit fallback policy and appears in the localization QA report.
## Validation
- Every runtime cue resolves to exactly one approved asset per available locale.
- No duplicate stable IDs, orphaned files, or untracked takes remain in the release manifest.
- Subtitle timing covers the audible line and follows the project's overlap/readability rules.
- QC report records technical checks and human intelligibility review separately.
- Skip, interruption, replay, locale switching, and scene teardown do not leave stale playback.
- Rebuilding exports from the same approved sources produces a manifest-equivalent result.
## Gotchas
- Filename-based identity → translations and pickups break references → use stable IDs.
- Repeated lossy conversion → degraded speech → preserve masters and convert once.
- Subtitle timings copied between different performances → drift → align per approved recording.
- Missing locale hidden by default fallback → wrong language in release → report every fallback.
- Runtime cues point to stale clips → checksum assets and validate generated manifests.
## Resources
- Unity audio import settings: https://docs.unity3d.com/Manual/class-AudioClip.html
- Unreal audio overview: https://dev.epicgames.com/documentation/en-us/unreal-engine/audio-in-unreal-engine
- Godot AudioStream: https://docs.godotengine.org/en/stable/classes/class_audiostream.html
- Roblox audio assets: https://create.roblox.com/docs/audio
## Related skills
- 030 Facial Animation and Expression — consume approved phoneme/viseme timing.
- 053 Dialogue and Conversation Systems — provides line IDs and conversation events.
- 067 Game Audio Architecture — owns runtime routing, concurrency, and lifecycle.
- 091 Localization and Internationalization — owns locale policy and language QA.
## Version notes
Last reviewed: 2026-12-26. Engine audio import and streaming behavior is version-dependent; no cross-engine runtime test is claimed.