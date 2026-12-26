---
name: 091-localization-and-internationalization
description: >
  Prepare game text, UI, narrative, typography, assets, formats, and content workflows for multiple locales without hard-coded language assumptions. Not accessibility auditing or recorded voice production.
---

# Localization and Internationalization

## Outcome
Make the game ready to support multiple languages and regional conventions through locale-independent content architecture, translation workflows, text rendering, formatting, language fallback, and quality assurance. Own the infrastructure and integration needed to ship localized experiences.

## When to use
- Prepare a game for translation or regional release.
- Remove hard-coded player-facing strings and centralize locale-aware content.
- Support right-to-left scripts, mixed-direction text, plural rules, date/number formatting, and locale-specific layouts.
- Manage translation keys, context, glossary, string limits, font coverage, and localized assets.
- Validate language changes across menus, dialogue, tutorials, HUD, notifications, and generated text.

### Not for
Accessibility features such as assistive semantics and alternative controls belong to 074; branching conversation logic belongs to 053; recorded voice capture/editing and voice-bank delivery belong to 071.

## Required inputs
- Engine/editor version, UI framework, text-rendering system, and supported platforms.
- Target locales, fallback language, release priorities, and supported writing systems.
- Complete string sources, dialogue keys, dynamic text templates, voice/subtitle mapping, and existing translation assets.
- Font licenses and glyph coverage, layout constraints, image-text assets, and device/display matrix.
- Translation vendor/workflow, reviewer roles, glossary, tone guide, and string/context ownership.

## Workflow
1. Inventory all player-visible text and locale-sensitive content across menus, gameplay, tutorials, errors, notifications, store pages, and settings.
2. Detect hard-coded strings, concatenated sentences, embedded text in images, and runtime-generated labels.
3. Define stable translation keys that identify meaning and context rather than using translated text as an identifier.
4. Separate source-language content from code and ensure every key has an owner, description, and review state.
5. Design locale fallback rules for missing strings, unsupported locales, and partially downloaded language packs.
6. Replace sentence concatenation with complete translatable templates and named parameters.
7. Use locale-aware plural/select rules and format numbers, dates, times, units, and currencies through verified platform/library facilities.
8. Test right-to-left layout, bidirectional text, punctuation, mixed numerals, embedded Latin terms, and mirrored navigation where appropriate.
9. Check font glyph coverage, shaping, ligatures, line breaking, fallback fonts, emoji, and missing-glyph behavior for each writing system.
10. Design layouts for text expansion and contraction; avoid fixed-width assumptions and clipped labels.
11. Localize image-based text, tutorial screenshots, icon direction, cultural references, and region-specific content as separate assets where needed.
12. Connect dialogue, subtitle, and voice asset keys while keeping text localization and voice production workflows independently versioned.
13. Import translations with validation for missing keys, duplicate keys, malformed placeholders, unexpected whitespace, and stale source revisions.
14. Test runtime language switching, saved preference persistence, downloadable packs, offline fallback, and scene transitions.
15. Run native-language linguistic review and in-context layout review on representative target devices.
16. Record locale coverage, known exclusions, source revision, translator/reviewer status, and release approval.

## Technical guidance
- Distinguish internationalization (designing systems for multiple locales) from localization (adapting content to a specific locale).
- Never use display strings as database IDs, save keys, network identifiers, or gameplay enum values.
- Keep placeholders typed and named; translators need context for gender, number, case, and sentence role.
- Do not assume all languages use the same plural categories, word order, punctuation, or text direction.
- Bidirectional text may mix RTL and LTR fragments; use a text system with proper Unicode bidirectional handling.
- Mirror directional navigation only when meaning requires it; not every icon or layout should be mirrored.
- Use fonts with appropriate shaping and glyph coverage; a character existing in a font file does not guarantee correct shaping.
- Provide translator notes for variables, character limits, speaker identity, tone, and context without embedding implementation details in the translated string.
- Keep source changes and translation updates traceable so stale translations can be identified.
- Validate dynamic strings and player names against truncation, injection, and unsupported character assumptions.
- Avoid storing sensitive location or identity data merely to infer a player's language; use explicit locale selection or documented platform preference with user control.
- Engine localization packages and import conventions differ; confirm the exact Unity, Roblox, Godot, Unreal, or web text stack before implementation.

## Examples
- A menu label uses a stable key and a locale-aware string table; the same key resolves to different translations without changing gameplay state.
- A price display formats a numeric value using locale rules while preserving the underlying integer/minor-unit representation.
- An Arabic locale uses RTL text layout and bidirectional punctuation handling while embedded product codes remain readable.
- A subtitle key resolves to translated text and a separately versioned voice asset for the selected locale.

## Validation
- All player-visible strings are inventoried and have a source key or documented exclusion.
- Missing keys and invalid placeholders are detected before a release build.
- Critical layouts pass in every supported writing direction and representative text-expansion cases.
- Plurals, number/date/currency formatting, and mixed-direction text are reviewed with native-language context.
- Font coverage and shaping are checked on real target runtimes, not only in source files.
- Runtime language switching, fallback, persistence, and offline behavior match documented expectations.
- Locale release status identifies which strings and assets have actually received linguistic and visual review.

## Gotchas
- Translated sentence sounds unnatural → source string was assembled from fragments → translate complete contextual templates.
- Arabic text appears disconnected or punctuation moves incorrectly → shaping/bidi path is incomplete → test the exact UI renderer and font stack.
- Text is clipped after translation → layout assumes source-language width → use flexible containers and expansion test cases.
- Missing translation displays a key → fallback policy is undefined → provide explicit locale fallback and missing-key reporting.
- Voice and subtitle versions drift → asset identity is not linked → use stable dialogue IDs and independent revision metadata.

## Resources
- Unicode Bidirectional Algorithm: https://www.unicode.org/reports/tr9/
- Unicode Common Locale Data Repository: https://cldr.unicode.org/
- W3C Internationalization: https://www.w3.org/International/
- Unity Localization package: https://docs.unity3d.com/Packages/com.unity.localization@latest
- Consult the exact engine text, font, and localization package documentation used by the project.

## Related skills
- 053 Dialogue and Conversation Systems — owns branching conversation state and choice logic.
- 071 Voice and Dialogue Audio Pipeline — owns recorded dialogue production and audio asset handoff.
- 074 Accessibility Engineering — owns alternative access paths and assistive compatibility.
- 047 UI and HUD Engineering — owns screen layout and player-facing interface behavior.

## Version notes
Last reviewed: 2026-12-26. Unicode, locale data, fonts, platform language APIs, and engine localization packages evolve; verify the actual runtime and package versions.
## GameForge live tools

Native specialist Agent Skill for Claude Code and Gemini CLI; local project operations use the shared MCP server.

### Available operations
- gameforge_inspect_project
- gameforge_read_project_file
- gameforge_create_new_file
- gameforge_validate_project
- gameforge_run_checks
- gameforge_git_status

### Workflow
1. Call gameforge_inspect_project to establish project root, engine and structure.
2. Inspect necessary bounded files with gameforge_read_project_file, without requesting secrets.
3. Apply this skill's process with explicit ownership, interface contracts, acceptance criteria, and rollback.
4. Use the client's native editor for existing files and review its diff. gameforge_create_new_file creates new files only and refuses overwrite.
5. Run gameforge_validate_project and the most focused applicable gameforge_run_checks profile.
6. Use gameforge_git_status to inspect final changes.

### Evidence
Report actual changes, executed checks, output, environment and limitations. A plan, fixture or static review is not a completed runtime test. Do not invent benchmarks, compatibility or build results.

### Safety
The MCP tools do not delete/overwrite project files, reset data, deploy, publish, or rewrite Git history. Explicit approval and a recovery point are required for destructive actions.