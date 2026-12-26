# Three.js Island — Evidence-Based Scorecard

Score each category from 0 to 5. A score without evidence is not valid.

- **0 — Missing:** no implementation or relevant evidence.
- **1 — Placeholder:** superficial or disconnected implementation.
- **2 — Partial:** meaningful implementation, but core paths fail or are unverified.
- **3 — Functional:** acceptance criteria pass in the declared environment.
- **4 — Strong:** robust edge handling, clean integration, and repeatable tests.
- **5 — Excellent:** polished, maintainable, measured, and verified across the declared support matrix.

| Category | Weight | Score | Evidence / notes |
|---|---:|---:|---|
| Architecture and state ownership | 8 | TBD | |
| World layout, terrain, and biome identity | 10 | TBD | |
| Player movement, collision, and camera | 12 | TBD | |
| Gathering and interaction gameplay | 10 | TBD | |
| Inventory, objectives, and progression | 8 | TBD | |
| Rendering, lighting, materials, and shadows | 12 | TBD | |
| Visual effects and audio feedback | 5 | TBD | |
| UI, usability, and responsive input | 7 | TBD | |
| Save/load correctness | 6 | TBD | |
| CPU/GPU/memory/mobile performance | 10 | TBD | |
| Automated tests and regression quality | 8 | TBD | |
| Documentation and reproducibility | 4 | TBD | |

## Hard gates

A high weighted score cannot compensate for these failures:
- Project cannot install/build/launch from a clean checkout.
- Core loop cannot be completed.
- Player can routinely fall through terrain or become permanently stuck.
- Gathering can duplicate rewards or corrupt inventory.
- Save/load silently loses or invents progress.
- Tests are claimed as passing without execution evidence.
- Critical UI actions are non-functional.
- Severe runtime errors remain in the core playthrough.

## Evidence log

| Check | Environment / command | Result | Evidence |
|---|---|---|---|
| Clean install | TBD | Not run | |
| Type check / lint | TBD | Not run | |
| Unit tests | TBD | Not run | |
| Production build | TBD | Not run | |
| Browser smoke test | TBD | Not run | |
| Desktop visual review | TBD | Not run | |
| Mobile touch/device review | TBD | Not run | |
| Performance sample | TBD | Not run | |
| Save/reload scenario | TBD | Not run | |

## Final verdict

Status: **Not evaluated**.

Do not calculate a passing result until the hard gates and evidence log have been reviewed.
