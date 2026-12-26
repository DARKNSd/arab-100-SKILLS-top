# arab-100-SKILLS-top

**A curated library of 100 distinct, practical game-development Agent Skills.**

This repository is being built as a set of independent specialist skills for agents that help design, build, debug, optimize, test, and ship games.

## Goals

- Build **100 genuinely distinct specialties** rather than splitting a few broad topics into artificial sub-skills.
- Keep each skill engine-aware and practical across Unity, Roblox Studio, Godot, Unreal Engine, and web technologies such as Three.js.
- Give agents clear activation criteria, a repeatable workflow, technical guardrails, examples, and verifiable acceptance criteria.
- Prefer documented APIs and version-aware guidance; never invent engine APIs or claim tests were run when they were not.

## Repository map

```text
.
├── README.md
├── AGENTS.md
├── .github/
│   └── workflows/validate-skills.yml
├── router/
│   └── SKILL.md
├── templates/
│   └── SKILL_TEMPLATE.md
├── catalog/
│   └── 100-skills-index.md
├── evaluations/
│   ├── skill-routing-cases.json
│   └── README.md
├── scripts/
│   ├── validate_skills.py
│   ├── validate_routing_cases.py
│   └── README.md
└── skills/
    ├── 001-game-engine-architecture/
    │   ├── SKILL.md
    │   └── agents/openai.yaml
    ├── 002-gameplay-systems-engineering/
    ├── 003-character-controller-engineering/
    ├── 004-vehicle-simulation/
    ├── 005-physics-interaction-engineering/
    ├── 006-destruction-simulation/
    ├── 007-cloth-and-soft-body-simulation/
    ├── 008-ragdoll-and-procedural-rig-physics/
    ├── 009-fluid-simulation/
    ├── 010-voxel-and-block-world-engineering/
    ├── 011-procedural-world-generation/
    ├── 012-terrain-and-landscape-systems/
    ├── 013-cave-and-underground-generation/
    ├── 014-biome-and-ecology-design/
    ├── 015-city-and-settlement-generation/
    ├── 016-dungeon-and-interior-generation/
    ├── 017-level-design-and-spatial-pacing/
    ├── 018-open-world-streaming/
    ├── 019-world-state-simulation/
    ├── 020-weather-and-climate-systems/
    ├── 021-npc-behavior-architecture/
    ├── 022-enemy-encounter-ai/
    ├── 023-boss-encounter-design/
    ├── 024-navigation-and-pathfinding/
    ├── 025-crowd-simulation/
    ├── 026-tactical-decision-systems/
    ├── 027-companion-and-pet-ai/
    ├── 028-procedural-animation/
    ├── 029-motion-matching-systems/
    ├── 030-facial-animation-and-expression/
    ├── 031-animation-state-machine-design/
    ├── 032-inverse-kinematics/
    ├── 033-rendering-architecture/
    ├── 034-lighting-and-exposure/
    ├── 035-shader-and-material-programming/
    ├── 036-water-rendering/
    ├── 037-volumetric-rendering/
    ├── 038-shadow-systems/
    ├── 039-global-illumination/
    ├── 040-particle-and-vfx-systems/
    ├── 041-cinematic-camera-systems/
    ├── 042-post-processing-and-color-pipeline/
    ├── 043-3d-asset-integration/
    ├── 044-3d-modeling-pipeline/
    ├── 045-texture-and-surface-authoring/
    ├── 046-character-rigging-pipeline/
    ├── 047-ui-and-hud-engineering/
    ├── 048-inventory-architecture/
    ├── 049-crafting-and-recipe-systems/
    ├── 050-in-game-economy-simulation/
    ├── 051-trading-and-ownership-systems/
    ├── 052-quest-and-objective-frameworks/
    ├── 053-dialogue-and-conversation-systems/
    ├── 054-save-and-load-architecture/
    ├── 055-loot-and-reward-distribution/
    ├── 056-progression-and-skill-trees/
    ├── 057-tutorial-and-onboarding-design/
    ├── 058-multiplayer-networking-architecture/
    ├── 059-state-replication-and-synchronization/
    ├── 060-multiplayer-prediction-and-reconciliation/
    ├── 061-matchmaking-and-session-allocation/
    ├── 062-lobby-and-party-systems/
    ├── 063-dedicated-server-operations/
    ├── 064-persistent-online-world-architecture/
    ├── 065-multiplayer-security-and-trust-boundaries/
    ├── 066-multiplayer-observability/
    ├── 067-game-audio-architecture/
    ├── 068-spatial-audio-and-acoustics/
    ├── 069-interactive-music-systems/
    ├── 070-footstep-and-surface-audio/
    ├── 071-voice-and-dialogue-audio-pipeline/
    ├── 072-environmental-soundscapes/
    ├── 073-audio-performance-optimization/
    ├── 074-accessibility-engineering/
    ├── 075-haptics-and-controller-feedback/
    ├── 076-cpu-performance-optimization/
    ├── 077-gpu-performance-optimization/
    ├── 078-memory-and-resource-optimization/
    ├── 079-mobile-game-optimization/
    ├── 080-loading-and-asset-streaming-optimization/
    ├── 081-automated-gameplay-testing/
    ├── 082-debugging-and-root-cause-analysis/
    ├── 083-regression-and-compatibility-testing/
    ├── 084-build-and-release-engineering/
    ├── 085-cross-platform-porting/
    ├── 086-editor-and-developer-tooling/
    ├── 087-visual-scripting-and-node-graphs/
    ├── 088-asset-pipeline-automation/
    ├── 089-modding-and-user-generated-content/
    ├── 090-plugin-and-extension-architecture/
    ├── 091-localization-and-internationalization/
    ├── 092-game-analytics-and-telemetry/
    ├── 093-game-production-and-task-planning/
    ├── 094-game-design-research-and-benchmarking/
    ├── 095-procedural-narrative-systems/
    ├── 096-survival-and-needs-simulation/
    ├── 097-ecosystem-and-creature-simulation/
    ├── 098-game-monetization-design/
    ├── 099-game-data-and-configuration-architecture/
    └── 100-game-project-recovery-and-migration/
```

## Supported environments

The library targets compatible Agent Skills clients and coding agents. Engine-specific instructions belong inside the relevant skill or its references; a skill must state which engines and versions it actually supports.

## Using the library

1. Read [AGENTS.md](AGENTS.md) for repository-wide rules.
2. Read [the router](router/SKILL.md) to select the right specialist skill.
3. Open the selected skill's `SKILL.md`.
4. Follow its workflow and acceptance checks. Read referenced files only when needed.

## Skill format

Each skill lives in `skills/<skill-name>/SKILL.md`; its frontmatter name matches the directory. The body is an operational playbook with activation boundaries, an inspection-first workflow, validation, `Gotchas`, version notes, official resources, and related skills. Optional `agents/openai.yaml` files improve discovery in compatible clients.

## Quality standard

A skill is not considered complete merely because its folder exists. It must have a precise scope, useful instructions, supported-engine notes, safe and reversible workflows, examples where appropriate, and explicit validation criteria.

## Automated structural validation

Run the repository-wide structural check with:

~~~bash
python scripts/validate_skills.py
~~~

The same script is configured in GitHub Actions for relevant pushes and pull requests. It checks skill folders, frontmatter names, required headings, discovery metadata, line limits, and cross-references in the catalog, router, and README. It does not execute or benchmark any game engine and does not measure semantic routing quality.

## Skill-routing evaluation

The repository includes 100 golden routing prompts, one for each skill, with the expected primary skill and nearby confusion candidates. See [the evaluation guide](evaluations/README.md) and [the 100-case dataset](evaluations/skill-routing-cases.json).

Validate dataset structure with:

~~~bash
python scripts/validate_routing_cases.py
~~~

The dataset has not yet been run against a target agent. Its expected routes are test fixtures, not measured accuracy.

## Project status

- [x] Repository initialized.
- [x] Initial project structure and authoring standard.
- [x] Define and review the 100-specialty catalog.
- [x] Author 100 specialist skills with individual `SKILL.md` files and agent discovery metadata.
- [x] Verify SKILL.md and agents/openai.yaml presence, matching names, and line limits for IDs 001–100.
- [x] Apply the current required section structure to newly authored IDs 011–100.
- [x] Normalize legacy heading labels in IDs 001–010 to the current template.
- [x] Author and complete the first-pass structural review of all 100 specialist skills.
- [x] Add a dependency-free static validator and GitHub Actions workflow for repository structure.
- [x] Author 100 golden routing prompts with expected primary skills and confusion candidates.
- [x] Add static validation for the routing evaluation dataset and include it in GitHub Actions.
- [x] Run the same routing-fixture validation on both pushes and pull requests.
- [ ] Run semantic routing/outcome evaluations against the target agent and record measured accuracy.

## Language

Core instructions are written in clear English for broad agent compatibility. Arabic documentation may be added alongside them.

## License

No license has been selected yet. Until a license is added, do not assume this repository grants permission to reuse or redistribute its contents.
