---
title: "sk-code-holyarrs: Manual Testing Playbook"
description: "Operator-facing validation scenarios for the HolyArrs sk-code skill. Each scenario carries an exact prompt, exact commands, expected signals, evidence rules and a pass rule that can fail."
trigger_phrases:
  - "sk-code-holyarrs manual testing"
  - "holyarrs surface routing playbook"
importance_tier: "normal"
contextType: "general"
version: 1.2.0.0
---

# sk-code-holyarrs: Manual Testing Playbook

This playbook is the operator directory for the manual validation of the `sk-code--holyarrs` skill. The root file holds the run rules, the review protocol and the scenario index. Each scenario keeps its full execution contract in its own file under a category folder. The feature catalog at `../references/feature-catalog/feature-catalog.md` lists what the skill does today, and each catalog leaf links the scenario that tries it.

### Result persistence

<!-- MANUAL_PLAYBOOK_RESULT_PERSISTENCE_CONTRACT -->
A scenario run is complete only after its `PASS`, `FAIL` or `SKIP` outcome and reason are saved into `benchmark/reports/<YYYY-MM-DD>--<subject>--<variant>/` by `record-playbook-run.cjs`, the one writer for run folders. Save a run from the repository root with `node .skilled/skills/sk-doc/sk-create-manual-testing-playbook/scripts/record-playbook-run.cjs --playbook sk-code--holyarrs/manual-testing-playbook --results <verdicts.csv> --label manual-testing-playbook--<variant> --executor "<runtime and model>"`.

`<verdicts.csv>` has the header `scenario_id,verdict,reason,evidence`. The recorder refuses a scenario id this playbook does not define, a `FAIL` or `SKIP` without a reason and a run folder that already exists.

---

## 1. OVERVIEW

### Purpose

Exercise the machine-readable routing map, the `HOLYARRS` surface detection, the file label regression, the citation checks and the manual change checks for frontend, backend, build, recipe, checklist and template work.

### Realistic test model

1. A realistic user request is given to the operator.
2. The operator decides whether to work locally or delegate, and runs the exact commands of the scenario file.
3. The operator captures both the execution process and the user-visible outcome.
4. The scenario passes only when the expected signals are present and the result would satisfy a real user.

### What each feature file explains

- The realistic user request that triggers the behavior
- The exact prompt that drives the test
- The expected execution process and the exact commands
- The expected signals and the evidence to keep
- The pass rule, the fail conditions and the failure triage
- The source anchors that justify the scenario

### Scenario count

The validator walks the category folders and derives the scenario count from the tree. This root does not hand-type a count. Every scenario file is linked in the index below, and the index owns the display order.

---

## 2. GLOBAL PRECONDITIONS

1. The repository checkout is the HolyArrs fork at release 1.4.26.
2. The local link `.skilled/skills/local-sk-code--holyarrs` points at `sk-code--holyarrs`.
3. No scenario edits a file of HolyArrs.
4. No scenario runs a `--fix` script, a hub guard or a leaf generator in `.skilled`.
5. The change checks run against the finished skill: the checklists under `sk-code--holyarrs/sk-code-app/assets/checklists/` exist and `ROUTER.md` names the intents `CHECKLIST`, `TEMPLATE` and `PLAYBOOK`.
6. HR-006 runs only on a disposable clone with `HOLYARRS_FORK` set to that clone. It never runs on the real fork. Record SKIP with the reason when no clone can be made.

---

## 3. GLOBAL EVIDENCE REQUIREMENTS

- The scenario id, verdict and one-line reason for every scenario.
- The exact command and its output for every probe.
- The user request and the prompt used, as the scenario file states them.
- No run is invented here. A completed run is recorded under `benchmark/reports/` in the layout that `benchmark/README.md` names.

---

## 4. DETERMINISTIC COMMAND NOTATION

- All paths are relative to the repository root. Run every command from the repository root unless a step says otherwise.
- `<tmp>` marks a fresh folder outside the repository. `<path of the repository>` marks the path of this checkout. `<empty-folder>` marks a fresh empty folder. Replace each placeholder before you run a step.
- Record PASS, FAIL or SKIP for every scenario with a one-line reason. A SKIP names the missing part.
- No scenario invents a run or copies an output it did not produce.

---

## 5. REVIEW PROTOCOL AND RELEASE READINESS

### Inputs required

1. This root playbook.
2. The scenario files under the category folders.
3. The execution evidence for each run scenario.
4. The feature catalog cross-reference index below.
5. Triage notes for every non-pass outcome.

### Scenario acceptance rules

For each executed scenario, check:

1. The preconditions were satisfied.
2. The prompt and the command sequence were executed as written.
3. The expected signals are present.
4. The evidence is complete and readable.
5. The outcome rationale is explicit.

### Scenario verdicts

- `PASS`: every step ran and all acceptance checks are true. A step that cannot run makes the scenario `SKIP`, never `PASS`.
- `FAIL`: expected behavior is missing, the output contradicts the contract, or a critical check failed.
- `SKIP`: a specific sandbox or runtime blocker prevents a step from running. The reason names the blocker.

### Feature verdict rules

- `PASS`: every scenario mapped to the feature is `PASS`.
- `FAIL`: any mapped scenario is `FAIL`.
- `SKIP`: every mapped scenario is blocked by a named blocker.

Any critical-path scenario `FAIL` forces the feature verdict to `FAIL`.

### Release readiness rule

The skill is releasable only when no feature verdict is `FAIL`, all critical scenarios are `PASS`, every scenario the root index defines has a per-feature file, and no unresolved blocking triage item remains.

### Root versus feature rule

Keep global verdict logic in this root playbook. Put feature-specific acceptance caveats in the matching scenario file.

---

## 6. SUB-AGENT ORCHESTRATION AND WAVE PLANNING

### Purpose

This section records wave planning for a manual run of this playbook. It is not a runtime support matrix.

### Operational rules

1. Probe runtime capacity at the start of a run.
2. Reserve one coordinator.
3. Pre-assign explicit scenario ids and their files to each wave before execution.
4. Run the destructive scenarios, HR-005 step 8 and HR-006, in a dedicated wave that uses disposable clones only.
5. After each wave, save the context and the evidence, then begin the next wave.
6. Record the per-feature file references and the evidence paths in the final report.

---

## 7. SURFACE SCENARIOS

| ID | File | What it proves |
| --- | --- | --- |
| MU-001 | [routing-map.md](surface/routing-map.md) | The routing map holds the intent signals, the resource map and the guarded pseudocode |
| MU-002 | [workspace-detection.md](surface/workspace-detection.md) | The repository root detects as HOLYARRS |
| MU-003 | [empty-folder-detection.md](surface/empty-folder-detection.md) | An empty folder detects as null |
| MU-004 | [file-label-regression.md](surface/file-label-regression.md) | The file label probe labels app files HOLYARRS with nothing missing |
| MU-005 | [citation-checker.md](surface/citation-checker.md) | The citation checker passes on the skill and its self-test passes |

---

## 8. FRONTEND SCENARIOS

| ID | File | What it proves |
| --- | --- | --- |
| HR-001 | [routing-and-recipes.md](frontend/routing-and-recipes.md) | A frontend prompt selects the FRONTEND_RECIPE intent, which loads the frontend references and the recipes, and every expected resource exists |
| HR-002 | [verification-and-phone.md](frontend/verification-and-phone.md) | The frontend verification commands and the phone width audit run as the checklists state |

---

## 9. BACKEND SCENARIOS

| ID | File | What it proves |
| --- | --- | --- |
| HR-003 | [backend-change-recipes.md](backend/backend-change-recipes.md) | A backend prompt selects the BACKEND_RECIPE intent, which loads the backend references and the recipes, and every expected resource exists |

---

## 10. BUILD TEST AND REPIN SCENARIOS

| ID | File | What it proves |
| --- | --- | --- |
| HR-004 | [routing.md](build-test-repin/routing.md) | Build, test, release-move and setup prompts route to their intents and every expected resource exists |
| HR-005 | [build-and-test.md](build-test-repin/build-and-test.md) | The build, test and word checks run, and the word checker fails on a listed word in a disposable clone |
| HR-006 | [repin-conflict-abort.md](build-test-repin/repin-conflict-abort.md) | The release move script aborts on a conflict and restores the clone, on a disposable clone only |

---

## 11. RECIPE SCENARIOS

| ID | File | What it proves |
| --- | --- | --- |
| HR-007 | [held-back-feature.md](recipes/held-back-feature.md) | A held-back feature ships switched off with its flag, its test and its checklist entry |

---

## 12. ASSET SCENARIOS

| ID | File | What it proves |
| --- | --- | --- |
| HR-008 | [checklist-coverage.md](assets/checklist-coverage.md) | Every checklist exists and names the key terms its recipe relies on |
| HR-009 | [template-coverage.md](assets/template-coverage.md) | Every copy-ready template exists and holds made-up data only |

---

## 13. AUTOMATED TEST CROSS-REFERENCE

| Test module | Coverage | Playbook overlap |
| --- | --- | --- |
| `.skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs` | Source tags, required topics, em dashes and banned words across the skill text | MU-005 |
| `.skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs --self-test` | The checker grading itself on ten cases | MU-005 |
| `.skilled/skills/local-sk-code--holyarrs/scripts/detect-workspace-surface.cjs` | Workspace surface detection from path and file markers | MU-002, MU-003, HR-001, HR-003, HR-004, HR-005, HR-006 |
| `.skilled/skills/local-sk-code--holyarrs/scripts/check-file-labels.cjs` | File labels for app files | MU-004 |
| `fork/check-skills.sh` | The strict skill, catalog, playbook, links and root checks on a copy of the skill | All scenarios |
| `.skilled/skills/sk-doc/sk-create-feature-catalog/scripts/validate_catalog_package.py` | Catalog root and leaf structure | Catalog leaves |
| `.skilled/skills/sk-doc/sk-create-manual-testing-playbook/scripts/validate-playbook-package.cjs` | Playbook root and scenario structure | All scenarios |

---

## 14. FEATURE CATALOG CROSS-REFERENCE INDEX

The catalog root is [../references/feature-catalog/feature-catalog.md](../references/feature-catalog/feature-catalog.md). Each row links the scenario file and the catalog leaf that describes the ability.

| Scenario | Scenario file | Catalog leaf |
| --- | --- | --- |
| MU-001 | [routing-map.md](surface/routing-map.md) | [Intent routing and resource selection](../references/feature-catalog/features--routing-references-and-checks.md#intent-routing-and-resource-selection) |
| MU-002 | [workspace-detection.md](surface/workspace-detection.md) | [HOLYARRS surface detection](../references/feature-catalog/features--routing-references-and-checks.md#holyarrs-surface-detection) |
| MU-003 | [empty-folder-detection.md](surface/empty-folder-detection.md) | [HOLYARRS surface detection](../references/feature-catalog/features--routing-references-and-checks.md#holyarrs-surface-detection) |
| MU-004 | [file-label-regression.md](surface/file-label-regression.md) | [File label regression probe](../references/feature-catalog/features--routing-references-and-checks.md#file-label-regression-probe) |
| MU-005 | [citation-checker.md](surface/citation-checker.md) | [Citation and wording checks](../references/feature-catalog/features--routing-references-and-checks.md#citation-and-wording-checks) |
| HR-001 | [routing-and-recipes.md](frontend/routing-and-recipes.md) | [Frontend change recipes](../references/feature-catalog/features--recipes-and-templates.md#frontend-change-recipes) |
| HR-002 | [verification-and-phone.md](frontend/verification-and-phone.md) | [Page and browser test recipe](../references/feature-catalog/features--recipes-and-templates.md#page-and-browser-test-recipe) |
| HR-003 | [backend-change-recipes.md](backend/backend-change-recipes.md) | [Backend change recipes](../references/feature-catalog/features--recipes-and-templates.md#backend-change-recipes) |
| HR-004 | [routing.md](build-test-repin/routing.md) | [Build and test reference set](../references/feature-catalog/features--routing-references-and-checks.md#build-and-test-reference-set) |
| HR-005 | [build-and-test.md](build-test-repin/build-and-test.md) | [Strings recipe](../references/feature-catalog/features--recipes-and-templates.md#strings-recipe) |
| HR-006 | [repin-conflict-abort.md](build-test-repin/repin-conflict-abort.md) | [Release move recipe](../references/feature-catalog/features--recipes-and-templates.md#release-move-recipe) |
| HR-007 | [held-back-feature.md](recipes/held-back-feature.md) | [Held-back feature recipe](../references/feature-catalog/features--recipes-and-templates.md#held-back-feature-recipe) |
| HR-008 | [checklist-coverage.md](assets/checklist-coverage.md) | [Change checklists](../references/feature-catalog/features--routing-references-and-checks.md#change-checklists) |
| HR-009 | [template-coverage.md](assets/template-coverage.md) | [Copy-ready templates](../references/feature-catalog/features--recipes-and-templates.md#copy-ready-templates) |
