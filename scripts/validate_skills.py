#!/usr/bin/env python3
"""Validate the structure and cross-references of the 100-skill repository.

This is a static repository check. It does not execute game engines, compile
projects, validate runtime behavior, or prove that an agent chooses the best skill.
Run from any working directory: python scripts/validate_skills.py
"""

from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SKILLS_DIR = ROOT / "skills"
CATALOG = ROOT / "catalog" / "100-skills-index.md"
ROUTER = ROOT / "router" / "SKILL.md"
README = ROOT / "README.md"

EXPECTED_IDS = set(range(1, 101))
MAX_LINES = 500
REQUIRED_HEADINGS = (
    "## Outcome",
    "## When to use",
    "### Not for",
    "## Required inputs",
    "## Workflow",
    "## Technical guidance",
    "## Examples",
    "## Validation",
    "## Gotchas",
    "## Resources",
    "## Related skills",
    "## Version notes",
)
METADATA_KEYS = ("display_name", "short_description", "default_prompt")


def read_required(path: Path, errors: list[str]) -> str:
    if not path.is_file():
        errors.append(f"Missing required file: {path.relative_to(ROOT)}")
        return ""
    try:
        return path.read_text(encoding="utf-8")
    except UnicodeDecodeError as exc:
        errors.append(f"Not valid UTF-8: {path.relative_to(ROOT)} ({exc})")
        return ""


def extract_frontmatter_name(content: str) -> str | None:
    lines = content.splitlines()
    if not lines or lines[0].strip() != "---":
        return None
    try:
        end = lines.index("---", 1)
    except ValueError:
        return None
    frontmatter = "\n".join(lines[1:end])
    match = re.search(r"^name:\s*([a-z0-9][a-z0-9-]*)\s*$", frontmatter, re.MULTILINE)
    return match.group(1) if match else None


def check_skill_folder(folder: Path, errors: list[str]) -> tuple[int | None, str | None]:
    match = re.fullmatch(r"(?P<id>\d{3})-(?P<slug>[a-z0-9]+(?:-[a-z0-9]+)*)", folder.name)
    if not match:
        errors.append(f"Invalid skill folder name: {folder.name}")
        return None, None

    skill_id = int(match.group("id"))
    slug = folder.name
    skill_path = folder / "SKILL.md"
    metadata_path = folder / "agents" / "openai.yaml"
    content = read_required(skill_path, errors)
    metadata = read_required(metadata_path, errors)

    if content:
        declared_name = extract_frontmatter_name(content)
        if declared_name != slug:
            errors.append(
                f"{skill_path.relative_to(ROOT)}: frontmatter name {declared_name!r} "
                f"does not match folder {slug!r}"
            )

        missing = [
            heading
            for heading in REQUIRED_HEADINGS
            if not re.search(rf"^{re.escape(heading)}\s*$", content, re.MULTILINE)
        ]
        if missing:
            errors.append(
                f"{skill_path.relative_to(ROOT)}: missing required headings: "
                + ", ".join(missing)
            )

        line_count = len(content.splitlines())
        if line_count > MAX_LINES:
            errors.append(
                f"{skill_path.relative_to(ROOT)}: {line_count} lines exceeds {MAX_LINES}"
            )

    if metadata:
        if not re.search(r"^interface:\s*$", metadata, re.MULTILINE):
            errors.append(f"{metadata_path.relative_to(ROOT)}: missing interface mapping")
        for key in METADATA_KEYS:
            if not re.search(rf"^  {re.escape(key)}:\s*\S", metadata, re.MULTILINE):
                errors.append(f"{metadata_path.relative_to(ROOT)}: missing/non-empty {key}")

    return skill_id, slug


def main() -> int:
    errors: list[str] = []
    if not SKILLS_DIR.is_dir():
        print(f"ERROR: skills directory not found: {SKILLS_DIR}", file=sys.stderr)
        return 1

    folders = sorted(path for path in SKILLS_DIR.iterdir() if path.is_dir())
    found: dict[int, str] = {}
    for folder in folders:
        skill_id, slug = check_skill_folder(folder, errors)
        if skill_id is None or slug is None:
            continue
        if skill_id in found:
            errors.append(
                f"Duplicate skill ID {skill_id:03d}: {found[skill_id]} and {slug}"
            )
        found[skill_id] = slug

    missing_ids = sorted(EXPECTED_IDS - set(found))
    extra_ids = sorted(set(found) - EXPECTED_IDS)
    if missing_ids:
        errors.append("Missing skill IDs: " + ", ".join(f"{n:03d}" for n in missing_ids))
    if extra_ids:
        errors.append("Unexpected skill IDs: " + ", ".join(f"{n:03d}" for n in extra_ids))
    if len(found) != 100:
        errors.append(f"Expected exactly 100 skill folders; found {len(found)}")

    catalog = read_required(CATALOG, errors)
    router = read_required(ROUTER, errors)
    readme = read_required(README, errors)

    catalog_status: dict[int, str] = {}
    for line in catalog.splitlines():
        row = re.match(
            r"^\|\s*(\d{3})\s*\|.*\|\s*(Authored · structural checks passed|Planned)\s*\|$",
            line,
        )
        if row:
            skill_id = int(row.group(1))
            if skill_id in catalog_status:
                errors.append(f"Catalog contains duplicate ID {skill_id:03d}")
            catalog_status[skill_id] = row.group(2)

    for skill_id in sorted(EXPECTED_IDS):
        slug = found.get(skill_id)
        if skill_id not in catalog_status:
            errors.append(f"Catalog is missing ID {skill_id:03d}")
        elif catalog_status[skill_id] != "Authored · structural checks passed":
            errors.append(f"Catalog ID {skill_id:03d} is not marked authored")

        if slug and f"`{slug}`" not in router:
            errors.append(f"Router has no route reference for {slug}")
        if slug and f"{slug}/" not in readme:
            errors.append(f"README tree is missing {slug}/")

    if len(catalog_status) != 100:
        errors.append(f"Expected 100 catalog rows; found {len(catalog_status)}")

    if errors:
        print(f"FAILED: {len(errors)} validation issue(s)")
        for issue in errors:
            print(f" - {issue}")
        return 1

    print("PASS: 100 skill folders found.")
    print("PASS: SKILL.md frontmatter names match folder slugs.")
    print("PASS: required sections and discovery metadata exist for all skills.")
    print(f"PASS: all skill files are within the {MAX_LINES}-line limit.")
    print("PASS: catalog, router, and README cover IDs 001–100.")
    print("NOTE: this is a static structure check, not an engine/runtime test.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
