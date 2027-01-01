---
id: MU-001
category: surface
title: "MU-001 -- Routing map exists"
description: "Proves that ROUTER.md holds the intent signals, the resource map, the intent order, the no-match checklist and the guarded machine router pseudocode."
expected_surface: HOLYARRS
version: 1.0.0.0
---

# MU-001 -- Routing map exists

This scenario proves that the routing map of the skill exists and holds the parts a reader parses first. The router file holds the guarded pseudocode, so a reader can parse the intent map.

---

## 1. OVERVIEW

`ROUTER.md` holds the intent model in prose and one machine-readable projection under the MACHINE ROUTER heading [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:66]. The projection names the intent signals [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:85], the resource map [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:110], the intent order [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:191] and the no-match checklist [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:193]. The guard keeps every load inside the skill folder [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:206]. This scenario proves those parts exist.

---

## 2. SCENARIO CONTRACT

- Objective: confirm the routing map exists with its intent signals, resource map, intent order, no-match checklist and guarded pseudocode
- Real user request: `Which files does the HolyArrs skill load when I ask for a backend change?`
- Prompt: `show me the routing map of the HolyArrs code skill`
- Expected execution process: The operator runs the commands from the repository root. The router file holds the guarded pseudocode, so a reader can parse the intent map. Every named part prints at least one row.
- Expected signals: the first command exits 0. The name search prints one row for each of the four names. The section search prints the MACHINE ROUTER heading. The guard search prints the guard function.
- Desired user-visible outcome: a reader can name the file that decides what loads and can parse its intent map.
- Pass/fail: PASS only when every step ran and passed, including the fresh session step. SKIP when no fresh AI session can be started here, with that blocker named. FAIL for a missing name, a missing section, a missing guard or a non-zero exit.

---

## 3. TEST EXECUTION

### Prompt

- Prompt: `show me the routing map of the HolyArrs code skill`

### Commands

Run from the repository root.

1. Run `rg -q 'discover_markdown_resources' sk-code--holyarrs/sk-code-app/ROUTER.md` and require exit 0. The inventory function stands in the pseudocode [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:199].
2. Run `rg -n 'INTENT_SIGNALS|RESOURCE_MAP|INTENT_ORDER|UNKNOWN_FALLBACK_CHECKLIST' sk-code--holyarrs/sk-code-app/ROUTER.md` and require one row for each of the four names.
3. Run `rg -n '^## 3\. MACHINE ROUTER' sk-code--holyarrs/sk-code-app/ROUTER.md` and require the machine router heading [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:66].
4. Run `rg -n '_guard_in_skill' sk-code--holyarrs/sk-code-app/ROUTER.md` and require the guard that keeps every load inside the skill folder [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:206].
5. Give the prompt of this scenario to a fresh AI session that starts in the root of the repository with no prior context. The session loads the skill and answers `show me the routing map of the HolyArrs code skill`. Require the answer to name `ROUTER.md` as the routing map, to name the intent model and the machine router projection, and to name at least one intent with the files it loads. The step fails when the answer names no file of the skill or answers without opening `ROUTER.md`. When no fresh AI session can be started here, the scenario verdict is SKIP with the reason `needs a fresh AI session, run by the reviewer`. Run every other step for real and keep its evidence.

### Expected

The first command exits 0. The name search prints one row for each of the four names. The section search prints the MACHINE ROUTER heading. The guard search prints the guard function. The fresh session answer names the router file and one intent with its files. When no fresh session can start, the scenario is SKIP with the reason named.

### Evidence

The four command outputs with their exit codes.

### Pass / Fail

- **Pass**: every step ran, the first command exits 0, every search prints its rows, and the fresh session answer names the router file and one intent with its files.
- **Skip**: no fresh AI session can be started here. The reason names that blocker, and the scenario is not PASS.
- **Fail**: a command exits non-zero, a name is missing, the MACHINE ROUTER heading is missing, the guard is missing, or the fresh session answer names no skill file.

### Failure Triage

1. For a missing name, open `ROUTER.md` and compare the intent model in prose with the machine router projection.
2. For a missing guard, read the pseudocode under the MACHINE ROUTER heading and check that the load path resolves inside the skill root.
3. For a non-zero exit, confirm the command ran from the repository root and that the path `sk-code--holyarrs/sk-code-app/ROUTER.md` exists.

---

## 4. SOURCE FILES

### Playbook Sources

| File | Role |
| --- | --- |
| [manual-testing-playbook.md](../manual-testing-playbook.md) | Root playbook with the run rules |
| [../../references/feature-catalog/feature-catalog.md](../../references/feature-catalog/feature-catalog.md) | Root catalog with the feature inventory |
| [Intent routing and resource selection](../../references/feature-catalog/features--routing-references-and-checks.md#intent-routing-and-resource-selection) | Catalog feature this scenario tries |

### Implementation And Test Anchors

| File | Role |
| --- | --- |
| `ROUTER.md` | Intent model, INTENT_SIGNALS, RESOURCE_MAP, INTENT_ORDER, UNKNOWN_FALLBACK_CHECKLIST and the guarded pseudocode |
| `SKILL.md` | Contract that points at the router |
| `fork/check-skills.sh` | Strict checks that read the skill form |

---

## 5. SOURCE METADATA

- Group: Surface
- Playbook ID: MU-001
- Canonical root source: `manual-testing-playbook.md`
- Feature file path: `surface/routing-map.md`
