# Repository validation

Run the static repository validator from the repository root:

~~~bash
python scripts/validate_skills.py
~~~

The script uses only the Python standard library. It checks:

- Exactly 100 skill folders with IDs 001–100.
- Each skill has SKILL.md and agents/openai.yaml.
- Frontmatter names match folder slugs.
- All 12 required structural headings are present.
- Discovery metadata contains interface, display_name, short_description, and default_prompt.
- SKILL.md files do not exceed 500 lines.
- The catalog marks all IDs authored, and the router and README reference every skill.

GitHub Actions runs the same check on relevant pushes and pull requests.

This validator does not compile projects, launch Unity/Roblox Studio/Godot/Unreal, benchmark performance, validate runtime APIs, or assess whether a model selects the semantically best skill. Those require separate engine/runtime and agent-evaluation tests.
