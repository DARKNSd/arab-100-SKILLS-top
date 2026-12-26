---
name: 080-loading-and-asset-streaming-optimization
description: >
  Own startup, scene transition, dependency-aware asynchronous asset loading, prefetch, cancellation, and unload sequencing. Not spatial open-world region streaming or memory budgets.
---

# Loading and Asset Streaming Optimization
## Outcome
Load and release game content predictably with minimal stalls by designing dependency-aware asynchronous pipelines, prefetch rules, progress reporting, cancellation, and safe unload.
## When to use
- Improve startup, scene changes, level entry, asset bundles/chunks, and first-use stalls.
- Build asynchronous load queues, dependency graphs, prefetch, and unload policies.
- Diagnose missing assets, duplicate loads, loading deadlocks, or transition hitches.
### Not for
Spatial world-region streaming belongs to 018; memory budgets and lifetime ownership belong to 078; mobile-wide optimization belongs to 079.
## Required inputs
- Engine version, content packaging format, scene graph, asset dependency data, and storage targets.
- Startup/transition requirements, progress UI behavior, cancellation points, and fallback policy.
- Asset sizes, load frequencies, shared dependencies, and expected concurrent requests.
- Memory budget and ownership rules from 078; spatial streaming requirements from 018 where relevant.
## Workflow
1. Map the content lifecycle from install and first launch through menu, gameplay, transitions, and shutdown.
2. Capture cold/warm startup and scene-transition timings on target storage and hardware.
3. Build or inspect the dependency graph, identifying shared assets, cycles, oversized groups, and duplicate references.
4. Separate required-before-play assets from optional, deferred, and first-use content.
5. Define load request identity, priority, dependency resolution, and deduplication behavior.
6. Use asynchronous loading where supported and ensure callers can await readiness without blocking the main thread.
7. Design progress reporting from actual completed work or weighted estimates; never fake a percentage that jumps to completion.
8. Prefetch only content with a credible near-future use signal and a bounded memory/storage budget.
9. Cancel obsolete requests safely when scenes change, users back out, or owners are destroyed.
10. Prevent stale async completions from attaching content to a scene that no longer owns it.
11. Define dependency reference counts or ownership tokens so shared assets are not unloaded prematurely.
12. Unload content at explicit lifecycle boundaries and coordinate release with 078.
13. Handle missing/corrupt bundles, interrupted downloads, offline mode, version mismatch, and retry limits.
14. Test cold cache, warm cache, slow storage, low memory, rapid scene changes, and concurrent load requests.
15. Record startup/transition traces, hitch counts, bytes read, request latency, and failure reasons.
## Technical guidance
- Distinguish package download, file I/O, decompression, deserialization, GPU upload, and object instantiation; they create different bottlenecks.
- A task labeled asynchronous can still cause a main-thread hitch during integration or resource upload.
- Group assets by co-usage and dependency lifetime, not simply by folder or asset type.
- Avoid giant all-game bundles that increase first-use cost and tiny bundles that explode request overhead.
- Deduplicate concurrent requests for the same asset and define cancellation semantics for shared callers.
- Progress should reflect real stages and expose indeterminate work where accurate weighting is unavailable.
- Keep load order deterministic where gameplay or network authority requires it.
- Never unload shared assets solely because one scene requested release.
- Unity Addressables, Unreal Asset Manager/streaming, Godot ResourceLoader, Roblox content loading, and web bundlers differ; inspect exact version and documented behavior.
## Examples
- A level transition loads mandatory geometry and gameplay data first, then optional cosmetics in the background.
- Two systems request the same asset; one shared operation resolves both callers without duplicate I/O.
- A player cancels matchmaking while a level prefetch is running; cancellation prevents stale scene instantiation.
## Validation
- Cold and warm startup meet defined targets on representative hardware.
- Scene transitions do not block on avoidable synchronous I/O or integration work.
- Duplicate requests are coalesced and dependencies are available before use.
- Cancellation and rapid transition tests do not attach stale assets or leak handles.
- Shared assets remain valid until all owners release them.
- Failure/retry/offline paths produce clear state and recover without deadlock.
- Progress UI corresponds to actual pipeline stages and handles indeterminate operations honestly.
## Gotchas
- Async API still hitches at instantiate/upload → profile each pipeline stage.
- Bundle contains entire game → first-use cost too high → split by co-usage and dependency lifetime.
- Cancellation destroys shared work → track per-caller ownership.
- Progress jumps randomly → report stages and measured/weighted completion.
- Scene unload releases shared dependency → centralize lifetime ownership and test overlap.
## Resources
- Unity Addressables: https://docs.unity3d.com/Packages/com.unity.addressables@latest
- Unreal Asset Manager: https://dev.epicgames.com/documentation/en-us/unreal-engine/asset-management-in-unreal-engine
- Godot ResourceLoader: https://docs.godotengine.org/en/stable/classes/class_resourceloader.html
- Roblox content streaming/loading: https://create.roblox.com/docs/reference/engine/classes/ContentProvider
## Related skills
- 018 Open-World Streaming — owns spatial region residency.
- 078 Memory and Resource Optimization — owns resource budgets and lifetime policy.
- 079 Mobile Game Optimization — owns mobile startup and device constraints.
- 084 Build and Release Engineering — owns packaging and release delivery.
## Version notes
Last reviewed: 2026-12-26. Loading APIs and package systems are engine/version-specific; verify actual async guarantees and handle semantics.