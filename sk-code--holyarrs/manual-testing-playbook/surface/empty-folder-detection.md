---
id: MU-003
category: surface
title: "MU-003 -- An empty folder detects as null"
description: "Proves that the workspace probe prints null and exits 0 for a fresh empty folder, so a workspace without markers never routes to the HolyArrs surface."
expected_surface: HOLYARRS
version: 1.0.0.0
---

# MU-003 -- An empty folder detects as null

This scenario proves that the workspace probe prints null for a project that holds no marker. A plain copy of the HolyArrs `app/` folder from the release tag also prints `HOLYARRS`, because the structure check folder and the structure graph source stand inside it.

---

## 1. OVERVIEW

The probe prints the label only when a marked path or file exists under the project directory [SOURCE: sk-code--holyarrs/scripts/detect-workspace-surface.cjs:40-45]. When none exists, it prints null [SOURCE: sk-code--holyarrs/scripts/detect-workspace-surface.cjs:45]. This scenario proves both directions: an empty folder prints null, and this repository prints HOLYARRS as MU-002 proves.

---

## 2. SCENARIO CONTRACT

- Objective: confirm the workspace probe prints null and exits 0 for a fresh empty folder
- Real user request: `Would the probe also claim an unrelated project as HolyArrs work?`
- Prompt: `run the HolyArrs surface probe on an empty folder`
- Expected execution process: The operator makes a fresh empty folder outside the repository and runs the probe on it with SKILLED_ROOT set to the repository root. The probe finds no marker and prints null.
- Expected signals: the probe prints `null` and exits 0 for the empty folder.
- Desired user-visible outcome: a workspace without markers never routes to the HolyArrs surface.
- Pass/fail: PASS only when the probe prints `null` and exits 0 for the empty folder. FAIL for the label HOLYARRS on the empty folder, a skip or a non-zero exit. Record SKIP with the reason when no fresh folder can be made outside the repository. The missing folder is the blocker.

---

## 3. TEST EXECUTION

### Prompt

- Prompt: `run the HolyArrs surface probe on an empty folder`

### Commands

Run from the repository root. `<empty-folder>` marks a fresh empty folder outside the repository. Replace the placeholder before you run the step.

1. Make the folder with `mkdir -p <empty-folder>` and require it to be empty.
2. Run `SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/detect-workspace-surface.cjs <empty-folder>` and require the output `null` with exit 0.
3. Run `SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/detect-workspace-surface.cjs .` and require the output `HOLYARRS`, so the negative result is not a broken probe.
4. Delete the folder with `rm -rf <empty-folder>` and require it to be gone.

### Expected

The probe prints `null` and exits 0 for the empty folder, prints `HOLYARRS` for this repository, and the folder is deleted.

### Evidence

Both probe outputs with their exit codes and the delete check.

### Pass / Fail

- **Pass**: the empty folder prints `null` with exit 0, the repository prints `HOLYARRS`, and the folder is deleted.
- **Fail**: the empty folder prints `HOLYARRS`, the repository prints `null`, a command exits non-zero, or the folder is left behind.

### Failure Triage

1. For `HOLYARRS` on the empty folder, check that the folder is truly empty and outside the repository, because a marker inside it would hit.
2. For `null` on the repository, compare the markers in `graph-metadata.json` with the folders of this checkout.
3. For a skip, set SKILLED_ROOT to the repository root and rerun.

---

## 4. SOURCE FILES

### Playbook Sources

| File | Role |
| --- | --- |
| [manual-testing-playbook.md](../manual-testing-playbook.md) | Root playbook with the run rules |
| [../../references/feature-catalog/feature-catalog.md](../../references/feature-catalog/feature-catalog.md) | Root catalog with the feature inventory |
| [HOLYARRS surface detection](../../references/feature-catalog/features--routing-references-and-checks.md#holyarrs-surface-detection) | Catalog feature this scenario tries |
| [workspace-detection.md](./workspace-detection.md) | Companion scenario MU-002 for the positive direction |

### Implementation And Test Anchors

| File | Role |
| --- | --- |
| `scripts/detect-workspace-surface.cjs` | Workspace detection probe with the null branch |
| `graph-metadata.json` | surface_detection block with the markers the empty folder lacks |

---

## 5. SOURCE METADATA

- Group: Surface
- Playbook ID: MU-003
- Canonical root source: `manual-testing-playbook.md`
- Feature file path: `surface/empty-folder-detection.md`
