---
name: 047-ui-and-hud-engineering
description: >
  Builds interactive game interfaces: HUDs, menus, panels, dialogs, navigation,
  layout systems, focus/input behavior, accessibility, and UI state presentation.
  Use when a player-facing interface is difficult to navigate, resize, update, or
  maintain. Not for the gameplay data model behind inventory, quests, or economy.
---

# UI and HUD Engineering

## Outcome

Deliver a responsive, accessible, and maintainable game UI whose layout, navigation, state presentation, input behavior, and rendering cost are explicit. Every screen must have clear ownership, predictable transitions, and a defined empty/loading/error state.

This skill owns the **player-facing interface and presentation layer**, not the underlying gameplay systems that supply its data.

## When to use

- HUD elements, menus, settings screens, dialogs, shop views, maps, or onboarding need implementation.
- UI breaks across aspect ratios, safe areas, resolutions, or input devices.
- Keyboard, controller, touch, and pointer navigation need consistent focus behavior.
- Interface state becomes stale, duplicate panels open, or events are wired inconsistently.
- Text clipping, localization expansion, accessibility, or UI performance needs attention.
- UI screens need shared components, design tokens, themes, or reusable navigation.

### Not for

- Inventory item/slot rules and persistence: use [048 Inventory Architecture](../048-inventory-architecture/SKILL.md).
- Crafting recipes and transaction rules: use [049 Crafting and Recipe Systems](../049-crafting-and-recipe-systems/SKILL.md).
- Economy balance and pricing: use [050 In-Game Economy Simulation](../050-in-game-economy-simulation/SKILL.md).
- Game state and feature rules: use [002 Gameplay Systems Engineering](../002-gameplay-systems-engineering/SKILL.md).

## Required inputs

- Engine/version, UI framework, target platforms, resolution/aspect ratios, and input modes.
- Screen inventory, navigation graph, design references, and gameplay data contracts.
- Typography, iconography, color tokens, localization languages, and accessibility expectations.
- Required safe-area behavior, scaling rules, minimum tap/click targets, and controller focus rules.
- UI update frequency, expected list sizes, animation needs, and performance/memory budgets.
- Existing component library, event/state management approach, and reproducible layout defects.

## Workflow

1. Inventory screens, entry/exit paths, overlays, modal dialogs, and persistent HUD layers.
2. Draw the navigation/focus graph. Identify the first focus target, back behavior, and return destination for each screen.
3. Define the presentation state model: hidden, loading, ready, empty, error, disabled, submitting, and confirmation.
4. Identify authoritative data owners and create read-only UI view models or presentation adapters.
5. Choose layout primitives appropriate to the engine: anchors, containers, grids, flex-like layout, or canvas-based positioning.
6. Define responsive breakpoints, safe areas, aspect-ratio behavior, and minimum usable dimensions.
7. Build reusable components with semantic naming, style tokens, and consistent interaction states.
8. Implement input navigation for pointer/touch and keyboard/controller. Never make a critical flow pointer-only.
9. Connect UI actions to gameplay commands and display confirmed results; guard against duplicate submits.
10. Add loading/empty/error states, localization-ready text sizing, accessibility labels, and focus visibility.
11. Profile large lists, frequent bindings, layout rebuilds, animations, and overdraw.
12. Test every screen across supported sizes/input modes and record known limitations.

## Technical guidance

### State and data flow

- Keep gameplay state outside UI widgets. UI may request an action but must not become the sole owner of currency, health, inventory, or permissions.
- Prefer one-way data flow: model change updates presentation; user action sends a command; confirmed result updates the model.
- Use stable identifiers for list rows and diff updates rather than rebuilding every child on each change.
- Distinguish loading, no data, empty by design, failure, and disabled states. Do not use a blank screen for all of them.
- Disable or debounce submit controls while a request is pending; handle timeout/failure and allow a safe retry.
- Keep presentation animation separate from gameplay timing and authoritative state.

### Layout and responsive behavior

- Use anchors/containers/constraints according to content. Absolute pixel placement should not be the default for a multi-resolution game.
- Define safe-area handling for notches, rounded corners, mobile system bars, and touch edges.
- Test both short-wide and tall-narrow screens. Text expansion in translated languages can break fixed-width cards.
- Use scalable typography and a documented spacing/grid system.
- Provide minimum target sizes and enough separation between destructive/irreversible UI actions.
- Keep HUD hierarchy stable; do not let transient notifications push important controls unexpectedly.

### Input, focus, and accessibility

- Ensure every interactive control has a visible focus/hover/pressed/disabled state.
- Define navigation order rather than relying on accidental visual hierarchy.
- Support remappable actions or respect platform conventions where available.
- Do not convey status by color alone; combine text, shape, icon, or sound feedback.
- Provide options for text scale, contrast, motion reduction, and UI opacity when relevant.
- Make modal dialogs trap focus appropriately and restore focus to the invoking control when closed.
- Ensure screen readers/accessibility semantics where the engine and platform support them.

### Performance and lifecycle

- Virtualize or paginate very large lists. Do not instantiate hundreds/thousands of hidden rows unnecessarily.
- Avoid per-frame polling of values that change only on events.
- Reuse widgets where measured creation/layout cost justifies it; reset event subscriptions and state on reuse.
- Avoid nested layout rebuilds and broad invalidation from a single changing label.
- Load icons/fonts in a managed way and release temporary textures/resources.
- Keep effects and animations short and cancellable when screens close or gameplay state changes.

### Engine integration

- **Unity:** UI Toolkit supports runtime UI and retained visual trees with UXML/USS; uGUI remains relevant in existing projects. Choose one per screen architecture and avoid mixing without a clear bridge.
- **Roblox Studio:** build on ScreenGui and GuiObjects under the player's PlayerGui. Respect safe-area/screen-inset properties and use client UI for presentation, not authoritative state.
- **Godot:** Control nodes provide anchors/offsets and containers. Use container-driven layouts for complex responsive screens and test focus/navigation explicitly.
- **Unreal Engine:** UMG Widget Blueprints provide designer and graph workflows. Use widget ownership/lifecycle carefully and avoid expensive bindings on every frame.
- **Three.js:** core Three.js is a 3D renderer, not a full game UI toolkit. Use DOM/CSS overlays for conventional menus/HUDs or build a canvas/WebGL UI layer with explicit accessibility tradeoffs.

## Examples

### Screen contract

~~~text
Screen: InventoryPanel
Entry: player inventory command or menu action
States: opening, ready, empty, loading, error, closing
Data: read-only inventory view model
Actions: select item, equip request, move request, close
Input: pointer/touch plus keyboard/controller focus
Layout: safe-area aware, responsive grid, scrollable content
Exit: restore focus to invoking control
~~~

This is a presentation contract, not an engine API.

## Validation

- Every screen has a defined entry, exit, back behavior, and first focus target.
- All actions work with supported pointer/touch and keyboard/controller inputs.
- Layout remains usable at minimum/maximum resolutions and aspect ratios.
- Safe areas, text expansion, localization, and large UI scale settings do not hide content.
- Loading, empty, error, pending, disabled, and success states are distinguishable.
- Duplicate submits and stale event subscriptions are prevented.
- Critical status is not communicated by color alone.
- Large lists remain within frame-time/memory budgets and do not cause avoidable layout rebuilds.
- Test packaged builds on target devices; editor preview alone is insufficient.

## Gotchas

- **HUD shifts on different phones** → fixed offsets ignore safe areas/aspect ratios → anchor to safe-area-aware layout containers.
- **Controller cannot reach a button** → focus graph is incomplete → define navigation links and initial focus explicitly.
- **Text is cut off after localization** → fixed dimensions assume one language → use flexible containers and test expanded strings.
- **UI displays old currency/inventory** → view is not subscribed to the authoritative model → refresh from the model and handle event lifecycle.
- **Opening the same modal twice** → no screen ownership/transition guard → centralize navigation state and ignore duplicate open requests.
- **Scrolling causes frame drops** → too many live rows or repeated layout rebuilds → virtualize, paginate, and update by stable IDs.

## Resources

- [Unity UI Toolkit introduction](https://docs.unity3d.com/6000.0/Documentation/Manual/ui-systems/introduction-ui-toolkit.html) — runtime/editor UI, UXML, USS, and visual tree.
- [Roblox ScreenGui reference](https://create.roblox.com/docs/reference/engine/classes/ScreenGui) — on-screen UI container and safe-area properties.
- [Godot 4.5 UI documentation](https://docs.godotengine.org/en/4.5/tutorials/ui/index.html) — Control nodes, content controls, and layout.
- [Godot 4.5 Control](https://docs.godotengine.org/en/4.5/classes/class_control.html) — anchors, offsets, and size behavior.
- [Unreal Engine 5.9 UMG quick start](https://dev.epicgames.com/documentation/en-us/unreal-engine/umg-ui-designer-quick-start-guide-in-unreal-engine) — runtime HUD and widget construction.

## Related skills

- [048 Inventory Architecture](../048-inventory-architecture/SKILL.md) owns inventory state and operations.
- [049 Crafting and Recipe Systems](../049-crafting-and-recipe-systems/SKILL.md) owns crafting rules/transactions.
- [050 In-Game Economy Simulation](../050-in-game-economy-simulation/SKILL.md) owns economy calculations and balance.
- [074 Accessibility Engineering](../074-accessibility-engineering/SKILL.md) will own broader accessibility requirements when authored.

## Version notes

Last reviewed: 2026-12-26. Unity 6 UI Toolkit, Roblox ScreenGui, Godot 4.5 Control, and Unreal Engine 5.9 UMG references were checked. Framework capabilities and APIs vary by engine release. No UI was run on a target device during authoring.
## GameForge live tools

Native Agent Skill for Claude Code and Gemini CLI. Local executable operations are provided by the shared GameForge MCP server.

### Available operations
- gameforge_inspect_project
- gameforge_read_project_file
- gameforge_create_new_file
- gameforge_validate_project
- gameforge_run_checks
- gameforge_git_status

### Execution workflow
1. Inspect the project with gameforge_inspect_project and confirm engine/version.
2. Read relevant files with gameforge_read_project_file, respecting bounded size and credential-path blocks.
3. Follow this specialist's technical workflow and define state ownership, acceptance checks and rollback.
4. Use native editor tools for existing files, then review the diff. gameforge_create_new_file creates new files only and refuses overwrite.
5. Validate with gameforge_validate_project and an appropriate gameforge_run_checks profile.
6. Inspect final changes with gameforge_git_status.

### Evidence and boundaries
Report files actually changed, tool output, test environments and untested paths. Static checks, unit tests, engine builds and live client tests are not interchangeable. Do not claim success because source files exist. No delete, overwrite, data reset, publish, deploy or history rewrite is exposed; destructive work requires approval and backup.