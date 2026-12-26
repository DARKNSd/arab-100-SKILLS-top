#!/usr/bin/env python3
"""Validate the 100-case golden dataset used for semantic skill-routing evaluation.

This validates dataset completeness and references only. It does not run an agent,
score model selections, or claim routing accuracy.
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SKILLS_DIR = ROOT / "skills"
ROUTER = ROOT / "router" / "SKILL.md"
CASES_FILE = ROOT / "evaluations" / "skill-routing-cases.json"
EXPECTED_IDS = {f"{number:03d}" for number in range(1, 101)}


def fail(message: str, errors: list[str]) -> None:
    errors.append(message)


def main() -> int:
    errors: list[str] = []
    try:
        payload = json.loads(CASES_FILE.read_text(encoding="utf-8"))
    except FileNotFoundError:
        print(f"ERROR: missing {CASES_FILE.relative_to(ROOT)}", file=sys.stderr)
        return 1
    except json.JSONDecodeError as exc:
        print(f"ERROR: invalid JSON at line {exc.lineno}, column {exc.colno}: {exc.msg}", file=sys.stderr)
        return 1

    if payload.get("schema_version") != "1.0":
        fail("schema_version must be '1.0'", errors)
    cases = payload.get("cases")
    if not isinstance(cases, list):
        fail("cases must be a JSON array", errors)
        cases = []

    if payload.get("expected_case_count") != 100:
        fail("expected_case_count must be 100", errors)
    if len(cases) != 100:
        fail(f"expected 100 routing cases, found {len(cases)}", errors)

    router_text = ROUTER.read_text(encoding="utf-8") if ROUTER.is_file() else ""
    seen_case_ids: set[str] = set()
    seen_skill_ids: set[str] = set()
    seen_prompts: set[str] = set()

    for index, case in enumerate(cases, start=1):
        label = f"cases[{index - 1}]"
        if not isinstance(case, dict):
            fail(f"{label} must be an object", errors)
            continue

        case_id = case.get("case_id")
        prompt = case.get("prompt")
        expected = case.get("expected_primary_skill")
        neighbors = case.get("confusing_neighbor_ids")
        rationale = case.get("rationale")

        if not isinstance(case_id, str) or not re.fullmatch(r"route-\d{3}", case_id):
            fail(f"{label}.case_id must match route-NNN", errors)
        elif case_id in seen_case_ids:
            fail(f"duplicate case_id: {case_id}", errors)
        else:
            seen_case_ids.add(case_id)

        if not isinstance(prompt, str) or len(prompt.strip()) < 25:
            fail(f"{label}.prompt must contain at least 25 non-whitespace characters", errors)
        elif prompt.strip() in seen_prompts:
            fail(f"duplicate prompt text in {label}", errors)
        else:
            seen_prompts.add(prompt.strip())

        if not isinstance(expected, dict):
            fail(f"{label}.expected_primary_skill must be an object", errors)
            continue

        skill_id = expected.get("id")
        slug = expected.get("slug")
        if not isinstance(skill_id, str) or skill_id not in EXPECTED_IDS:
            fail(f"{label}.expected_primary_skill.id must be a three-digit ID from 001 to 100", errors)
            continue
        if skill_id in seen_skill_ids:
            fail(f"duplicate expected skill ID: {skill_id}", errors)
        seen_skill_ids.add(skill_id)

        if not isinstance(slug, str) or not re.fullmatch(rf"{re.escape(skill_id)}-[a-z0-9]+(?:-[a-z0-9]+)*", slug):
            fail(f"{label}.expected_primary_skill.slug does not match its ID", errors)
            continue

        folder = SKILLS_DIR / slug
        if not folder.is_dir() or not (folder / "SKILL.md").is_file():
            fail(f"{label} references missing skill folder/file: {slug}", errors)
        if f"`{slug}`" not in router_text:
            fail(f"{label} skill is not referenced in router: {slug}", errors)

        if not isinstance(neighbors, list) or not neighbors:
            fail(f"{label}.confusing_neighbor_ids must be a non-empty array", errors)
        else:
            for neighbor in neighbors:
                if not isinstance(neighbor, str) or neighbor not in EXPECTED_IDS:
                    fail(f"{label} has invalid confusing neighbor ID: {neighbor!r}", errors)
                elif neighbor == skill_id:
                    fail(f"{label} lists its own skill as a confusing neighbor", errors)

        if not isinstance(rationale, str) or not rationale.strip():
            fail(f"{label}.rationale must explain why the expected skill owns the request", errors)

        expected_case_id = f"route-{skill_id}"
        if case_id != expected_case_id:
            fail(f"{label}.case_id should be {expected_case_id}", errors)

    missing_ids = sorted(EXPECTED_IDS - seen_skill_ids)
    if missing_ids:
        fail("missing expected skill IDs: " + ", ".join(missing_ids), errors)

    if errors:
        print(f"FAILED: {len(errors)} routing-dataset issue(s)")
        for issue in errors:
            print(f" - {issue}")
        return 1

    print("PASS: 100 unique routing cases found.")
    print("PASS: every skill ID 001–100 has exactly one expected primary route.")
    print("PASS: prompts, rationales, and confusing-neighbor references are valid.")
    print("PASS: all expected skills exist and are referenced by the router.")
    print("NOTE: this validates test fixtures only; it does not measure model routing accuracy.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
