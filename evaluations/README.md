# Skill-routing evaluation dataset

The file `skill-routing-cases.json` contains 100 authored prompts, one for each specialist ID (001–100). Each case records:

- A realistic user request.
- The expected primary skill ID and folder slug.
- Nearby skills that may be confused with the primary owner.
- A short rationale for the expected routing decision.

## Validate the dataset

~~~bash
python scripts/validate_routing_cases.py
~~~

This checks JSON structure, coverage, unique IDs/prompts, skill-folder references, router references, and confusing-neighbor IDs.

## Run a semantic evaluation

Submit each prompt to the target agent with the repository router available. Record, for every case, the selected primary skill, any additional skills loaded, whether the expected primary skill was selected, and whether unnecessary specialists were loaded.

Report at least:

- Primary-route accuracy: correct expected primary selections / 100.
- Over-routing rate: cases where more specialists were loaded than the task required.
- Under-routing rate: cases where a required secondary deliverable had no specialist coverage.
- Confusion pairs: the most frequent substitutions between neighboring skills.
- Outcome quality: whether the selected skill produced the expected deliverable and met its acceptance criteria.

Do not treat the expected IDs as measured results. The dataset is a set of test fixtures; semantic accuracy remains unmeasured until an actual target agent is run against all cases.
