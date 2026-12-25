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
├── router/
│   └── SKILL.md
├── templates/
│   └── SKILL_TEMPLATE.md
├── catalog/
│   └── 100-skills-index.md
└── skills/
    ├── 001-.../
    │   └── SKILL.md
    └── ...
```

## Supported environments

The library targets compatible Agent Skills clients and coding agents. Engine-specific instructions belong inside the relevant skill or its references; a skill must state which engines and versions it actually supports.

## Using the library

1. Read [AGENTS.md](AGENTS.md) for repository-wide rules.
2. Read [the router](router/SKILL.md) to select the right specialist skill.
3. Open the selected skill's `SKILL.md`.
4. Follow its workflow and acceptance checks. Read referenced files only when needed.

## Quality standard

A skill is not considered complete merely because its folder exists. It must have a precise scope, useful instructions, supported-engine notes, safe and reversible workflows, examples where appropriate, and explicit validation criteria.

## Project status

- [x] Repository initialized.
- [x] Initial project structure and authoring standard.
- [ ] Finalize and review the 100-skill catalog.
- [ ] Implement and validate all 100 specialist skills.
- [ ] Add cross-skill consistency checks and usage examples.

## Language

Core instructions are written in clear English for broad agent compatibility. Arabic documentation may be added alongside them.

## License

No license has been selected yet. Until a license is added, do not assume this repository grants permission to reuse or redistribute its contents.
