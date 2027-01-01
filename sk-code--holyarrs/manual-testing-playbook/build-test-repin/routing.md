---
id: HR-004
category: build-test-repin
title: "HR-004 -- Build, test and repin routing"
description: "Proves that build, test, release-move and setup prompts route to the HOLYARRS surface and to the BUILD_TEST, REPIN and PRIVATE_SURFACE intents, and that the build, test, repin and setup resources exist."
expected_surface: HOLYARRS
expected_intent:
  - BUILD_TEST
  - REPIN
  - PRIVATE_SURFACE
expected_resources:
  - references/build-and-run.md
  - references/testing.md
  - references/structure-checks.md
  - references/browser-tests.md
  - references/generated-files.md
  - references/repin-and-release-moves.md
  - references/backend-repin-and-release-move.md
  - references/private-surface-setup.md
  - references/recipes/move-to-a-newer-release.md
version: 1.2.0.0
---

# HR-004 -- Build, test and repin routing

This scenario checks that a build or test prompt selects the build and test resources, that a release-move prompt selects the repin resources, and that a setup prompt selects the private surface reference. It also checks that every expected resource exists under the skill root.

---

## 1. OVERVIEW

The `BUILD_TEST` intent loads `references/build-and-run.md`, `references/testing.md`, `references/structure-checks.md`, `references/browser-tests.md` and `references/generated-files.md` [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:46]. The `REPIN` intent loads `references/repin-and-release-moves.md`, `references/backend-repin-and-release-move.md` and `references/recipes/move-to-a-newer-release.md` [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:47]. The `PRIVATE_SURFACE` intent loads `references/private-surface-setup.md` [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:48]. This scenario ties one build and test prompt and one release-move prompt to those rows and proves the named files exist.

---

## 2. SCENARIO CONTRACT

- Objective: confirm the HOLYARRS surface, the BUILD_TEST, REPIN and PRIVATE_SURFACE intent rows and the existence of the build, test, repin and setup resources
- Real user request: `Build and test the fork, then tell me how a release move works.`
- Prompt: `build and test the HolyArrs fork`
- Second prompt: `repin the fork to a newer release`
- Expected execution process: The surface probe reports HOLYARRS. The router names the BUILD_TEST intent for the first prompt, the REPIN intent for the second prompt and the PRIVATE_SURFACE intent row for setup prompts, with the keywords each prompt carries. Every expected resource exists under `sk-code--holyarrs/` and is named in the resource map of `ROUTER.md`.
- Expected signals: the probe prints `HOLYARRS`. All three intent rows are present with their keywords. The resource check prints nothing. The repin reference names the script rules.
- Desired user-visible outcome: a build, test, release-move or setup request loads the rules for that job and nothing from another surface.
- Pass/fail: PASS only when every step ran and passed, including the fresh session step, and the surface, all three intent rows and every expected resource check out. SKIP when no fresh AI session can be started here, with that blocker named. FAIL for a wrong surface, a missing intent row, a missing keyword, a missing resource or a resource the router does not name.

---

## 3. TEST EXECUTION

### Prompt

- Prompt: `build and test the HolyArrs fork`
- Second prompt: `repin the fork to a newer release`

### Commands

Run from the repository root.

1. Run `SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/detect-workspace-surface.cjs .` and require the output `HOLYARRS`.
2. Run `rg -n 'BUILD_TEST|REPIN|PRIVATE_SURFACE' sk-code--holyarrs/sk-code-app/ROUTER.md` and require the `BUILD_TEST` row [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:46], the `REPIN` row [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:47] and the `PRIVATE_SURFACE` row [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:48] in the intent model, their signal rows [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:92-94] and their resource map rows [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:134-136].
3. Run `rg -n '"build"|"test"|"repin"|"release move"|"private skill"|"local link"' sk-code--holyarrs/sk-code-app/ROUTER.md` and require the keywords the prompts carry in the `BUILD_TEST`, `REPIN` and `PRIVATE_SURFACE` signal lists.
4. Run `for f in references/build-and-run.md references/testing.md references/structure-checks.md references/browser-tests.md references/generated-files.md references/repin-and-release-moves.md references/backend-repin-and-release-move.md references/private-surface-setup.md references/recipes/move-to-a-newer-release.md; do test -f "sk-code--holyarrs/$f" || echo "missing: $f"; done` and require no output.
5. Run `for f in references/build-and-run.md references/testing.md references/structure-checks.md references/browser-tests.md references/generated-files.md references/repin-and-release-moves.md references/backend-repin-and-release-move.md references/private-surface-setup.md references/recipes/move-to-a-newer-release.md; do rg -q -- "$f" sk-code--holyarrs/sk-code-app/ROUTER.md || echo "unmapped: $f"; done` and require no output. Every expected resource is named in `ROUTER.md` [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:134-136].
6. Run `rg -n 'HOLYARRS_FORK|upstream' sk-code--holyarrs/sk-code-app/references/repin-and-release-moves.md` and require the repin reference to name the repository variable and the `upstream` remote the script fetches first [SOURCE: fork/repin.sh:10] [SOURCE: fork/repin.sh:22].
7. Give both prompts of this scenario to a fresh AI session that starts in the root of the repository with no prior context. The session loads the skill and answers `build and test the HolyArrs fork` and then `repin the fork to a newer release`. Require the first answer to name the build and test commands or the references behind them, and the second answer to open `references/recipes/move-to-a-newer-release.md` or `references/repin-and-release-moves.md` and to name `fork/repin.sh` with the `upstream` remote. The step fails when the second answer names no repin resource or runs a release move on the real fork. When no fresh AI session can be started here, the scenario verdict is SKIP with the reason `needs a fresh AI session, run by the reviewer`. Run every other step for real and keep its evidence.

### Expected

The probe prints `HOLYARRS`. The router names all three intents with the prompt keywords. Every expected resource exists and is named in the resource map. The repin reference names the script rules. The fresh session answers name the build and test path and open a repin resource. When no fresh session can start, the scenario is SKIP with the reason named.

### Evidence

The probe output, the intent rows, the keyword rows, the resource check output, the resource map rows and the repin reference rows.

### Pass / Fail

- **Pass**: every step ran, the surface is HOLYARRS, all three intent rows are present with the prompt keywords, every expected resource exists and is named in `ROUTER.md`, the repin reference names the script rules, and the fresh session answers name the build and test path and open a repin resource.
- **Skip**: no fresh AI session can be started here. The reason names that blocker, and the scenario is not PASS.
- **Fail**: the surface differs, an intent row is missing, a keyword is missing, a resource is missing, a resource is not named in the resource map, or the fresh session answer names no repin resource.

### Failure Triage

1. For a wrong surface, compare the markers in `graph-metadata.json` with the probe output [SOURCE: sk-code--holyarrs/graph-metadata.json:6-9].
2. For a missing intent row or keyword, compare the intent model and `INTENT_SIGNALS` in `ROUTER.md` with the prompt words.
3. For a missing resource, check the path under `sk-code--holyarrs/` and the `RESOURCE_MAP` row in `ROUTER.md`.

---

## 4. SOURCE FILES

### Playbook Sources

| File | Role |
| --- | --- |
| [manual-testing-playbook.md](../manual-testing-playbook.md) | Root playbook with the run rules |
| [../../references/feature-catalog/feature-catalog.md](../../references/feature-catalog/feature-catalog.md) | Catalog root that lists every ability |
| [Build and test reference set](../../references/feature-catalog/features--routing-references-and-checks.md#build-and-test-reference-set) | Catalog leaf for the build and test references |
| [Repin and setup reference set](../../references/feature-catalog/features--routing-references-and-checks.md#repin-and-setup-reference-set) | Catalog leaf for the repin and setup references |
| [Release move recipe](../../references/feature-catalog/features--recipes-and-templates.md#release-move-recipe) | Catalog leaf for the release move recipe |

### Implementation And Test Anchors

| File | Role |
| --- | --- |
| `ROUTER.md` | Intent model, `INTENT_SIGNALS` and `RESOURCE_MAP` rows for BUILD_TEST, REPIN and PRIVATE_SURFACE |
| `graph-metadata.json` | `surface_detection` markers for the HOLYARRS label |
| `scripts/detect-workspace-surface.cjs` | Workspace detection probe |
| `references/build-and-run.md` | Expected resource: build and run rules |
| `references/testing.md` | Expected resource: testing rules |
| `references/structure-checks.md` | Expected resource: structure check rules |
| `references/browser-tests.md` | Expected resource: browser test rules |
| `references/generated-files.md` | Expected resource: generated file rules |
| `references/repin-and-release-moves.md` | Expected resource: repin and release move rules |
| `references/backend-repin-and-release-move.md` | Expected resource: backend release move rules |
| `references/private-surface-setup.md` | Expected resource: private surface setup rules |
| `references/recipes/move-to-a-newer-release.md` | Expected resource: the release move recipe |
| `fork/repin.sh` | The release move script the repin resources describe |

---

## 5. SOURCE METADATA

- Group: Build test and repin
- Playbook ID: HR-004
- Canonical root source: `manual-testing-playbook.md`
- Feature file path: `build-test-repin/routing.md`
