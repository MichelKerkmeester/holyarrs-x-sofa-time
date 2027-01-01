---
id: HR-008
category: assets
title: "HR-008 -- Checklist coverage"
description: "Proves that all six change checklists exist under assets/checklists/, that the CHECKLIST intent row names them, and that each list names the key rules of its kind of work."
expected_surface: HOLYARRS
expected_intent:
  - CHECKLIST
expected_resources:
  - assets/checklists/backend-change-checklist.md
  - assets/checklists/frontend-change-checklist.md
  - assets/checklists/frontend-verify-checklist.md
  - assets/checklists/build-test-checklist.md
  - assets/checklists/new-feature-checklist.md
  - assets/checklists/repin-checklist.md
version: 1.0.0.0
---

# HR-008 -- Checklist coverage

This scenario proves that the six change checklists exist and that the CHECKLIST intent loads them. It also proves that each list names the key rules of its kind of work, so a builder can tick the right list while working.

---

## 1. OVERVIEW

The `CHECKLIST` intent fires on checklist, tick list and change check prompts and loads the six checklists in `assets/checklists/` [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:54]. The intent row stands in the intent model [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:54], the signal row in INTENT_SIGNALS [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:100] and the resource map row in RESOURCE_MAP [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:172]. This scenario proves the six files, the three rows and one key rule per list.

---

## 2. SCENARIO CONTRACT

- Objective: confirm the HOLYARRS surface, the CHECKLIST intent rows, the six checklist files and one key rule per list
- Real user request: `Give me the tick list for my change so I do not forget a rule.`
- Prompt: `give me the change checklist for my kind of work`
- Expected execution process: The surface probe reports HOLYARRS. The router names the CHECKLIST intent with the keywords this prompt carries. All six lists exist under `sk-code--holyarrs/sk-code-app/assets/checklists/` and the resource map names them. Each list names the key rule of its kind of work.
- Expected signals: the probe prints `HOLYARRS`. The intent row, the signal row and the resource map row are present. The file check prints nothing. Every key rule search prints at least one row.
- Desired user-visible outcome: a builder finds the tick list for their kind of work and can tick it while working.
- Pass/fail: PASS only when every step ran and passed, including the fresh session step, and the surface, the intent rows, all six files and every key rule check out. SKIP when no fresh AI session can be started here, with that blocker named. FAIL for a wrong surface, a missing intent row, a missing list or a missing key rule.

---

## 3. TEST EXECUTION

### Prompt

- Prompt: `give me the change checklist for my kind of work`

### Commands

Run from the repository root.

1. Run `SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/detect-workspace-surface.cjs .` and require the output `HOLYARRS`.
2. Run `rg -n 'CHECKLIST' sk-code--holyarrs/sk-code-app/ROUTER.md` and require the intent row [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:54], the signal row [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:100] and the resource map row [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:172].
3. Run `for f in backend-change-checklist frontend-change-checklist frontend-verify-checklist build-test-checklist new-feature-checklist repin-checklist; do test -f "sk-code--holyarrs/sk-code-app/assets/checklists/$f.md" || echo "missing: $f"; done` and require no output.
4. Run `rg -n 'RoutePerms' sk-code--holyarrs/sk-code-app/assets/checklists/backend-change-checklist.md` and require the route permission rule [SOURCE: sk-code--holyarrs/sk-code-app/assets/checklists/backend-change-checklist.md:44].
5. Run `rg -n 'logical propert|design-system' sk-code--holyarrs/sk-code-app/assets/checklists/frontend-change-checklist.md` and require the frontend change rules.
6. Run `rg -n 'phone-audit' sk-code--holyarrs/sk-code-app/assets/checklists/frontend-verify-checklist.md` and require the phone audit rule [SOURCE: sk-code--holyarrs/sk-code-app/assets/checklists/frontend-verify-checklist.md:37].
7. Run `rg -n 'make test' sk-code--holyarrs/sk-code-app/assets/checklists/build-test-checklist.md` and require the make target rule [SOURCE: sk-code--holyarrs/sk-code-app/assets/checklists/build-test-checklist.md:34].
8. Run `rg -n 'store_delete_person' sk-code--holyarrs/sk-code-app/assets/checklists/new-feature-checklist.md` and require the people check [SOURCE: sk-code--holyarrs/sk-code-app/assets/checklists/new-feature-checklist.md:36].
9. Run `rg -n 'repin.sh' sk-code--holyarrs/sk-code-app/assets/checklists/repin-checklist.md` and require the release move rules [SOURCE: sk-code--holyarrs/sk-code-app/assets/checklists/repin-checklist.md:33].
10. Give the prompt of this scenario to a fresh AI session that starts in the root of the repository with no prior context. The session loads the skill and answers `give me the change checklist for my kind of work`. Require the answer to open the checklists under `assets/checklists/` and to name the list that matches the kind of work asked about. The step fails when the answer names no checklist file or invents a list instead of opening one. When no fresh AI session can be started here, the scenario verdict is SKIP with the reason `needs a fresh AI session, run by the reviewer`. Run every other step for real and keep its evidence.

### Expected

The probe prints `HOLYARRS`. The three intent rows are present. The file check prints nothing. Each key rule search prints at least one row. The fresh session answer opens a checklist and names the list for the kind of work. When no fresh session can start, the scenario is SKIP with the reason named.

### Evidence

The probe output, the intent rows, the file check output and one key rule row per list.

### Pass / Fail

- **Pass**: every step ran, the surface is HOLYARRS, the three intent rows are present, all six lists exist, every key rule search prints a row, and the fresh session answer opens a checklist and names the list for the kind of work.
- **Skip**: no fresh AI session can be started here. The reason names that blocker, and the scenario is not PASS.
- **Fail**: the surface differs, an intent row is missing, a list is missing, a key rule is missing from its list, or the fresh session answer names no checklist file.

### Failure Triage

1. For a wrong surface, compare the markers in `graph-metadata.json` with the probe output.
2. For a missing intent row, compare the intent model and `INTENT_SIGNALS` in `ROUTER.md` with the prompt words.
3. For a missing list, check the path under `sk-code--holyarrs/sk-code-app/assets/checklists/` and the RESOURCE_MAP row in `ROUTER.md`.
4. For a missing key rule, open the list and compare its boxes with the rules of its kind of work.

---

## 4. SOURCE FILES

### Playbook Sources

| File | Role |
| --- | --- |
| [manual-testing-playbook.md](../manual-testing-playbook.md) | Root playbook with the run rules |
| [../../references/feature-catalog/feature-catalog.md](../../references/feature-catalog/feature-catalog.md) | Root catalog with the feature inventory |
| [Change checklists](../../references/feature-catalog/features--routing-references-and-checks.md#change-checklists) | Catalog feature this scenario tries |

### Implementation And Test Anchors

| File | Role |
| --- | --- |
| `ROUTER.md` | CHECKLIST intent row, signal row and resource map row |
| `assets/checklists/backend-change-checklist.md` | Tick list for a backend change |
| `assets/checklists/frontend-change-checklist.md` | Tick list for a frontend change |
| `assets/checklists/frontend-verify-checklist.md` | Tick list for proving a frontend change |
| `assets/checklists/build-test-checklist.md` | Tick list for build and test |
| `assets/checklists/new-feature-checklist.md` | Tick list for a new feature packet |
| `assets/checklists/repin-checklist.md` | Tick list for a release move |
| `scripts/detect-workspace-surface.cjs` | Workspace detection probe |

---

## 5. SOURCE METADATA

- Group: Assets
- Playbook ID: HR-008
- Canonical root source: `manual-testing-playbook.md`
- Feature file path: `assets/checklist-coverage.md`
