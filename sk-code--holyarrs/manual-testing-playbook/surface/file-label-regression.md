---
id: MU-004
category: surface
title: "MU-004 -- The file label regression holds"
description: "Proves that the file label probe prints one JSON line for app/frontend/package.json whose labels list holds HOLYARRS and whose missing list is empty, and exits 0."
expected_surface: HOLYARRS
version: 1.0.0.0
---

# MU-004 -- The file label regression holds

This scenario proves that the file label probe holds the label regression for the files named in `file-labels.json`. The probe reads the regression rows [SOURCE: sk-code--holyarrs/file-labels.json:1-6], prints one JSON line per named file [SOURCE: sk-code--holyarrs/scripts/check-file-labels.cjs:65] and fails when a required label is missing [SOURCE: sk-code--holyarrs/scripts/check-file-labels.cjs:66-68].

---

## 1. OVERVIEW

The regression rows in `file-labels.json` name `app/frontend/package.json` with the required label HOLYARRS [SOURCE: sk-code--holyarrs/file-labels.json:3-4]. The probe loads the per-file matcher of the shared sk-code quality scripts, decides the surface from the same detection block the workspace probe reads, and prints one JSON line per named file with its labels and its missing list. This scenario proves the line for `app/frontend/package.json` holds HOLYARRS in labels and nothing in missing.

---

## 2. SCENARIO CONTRACT

- Objective: confirm the file label probe prints the JSON line for app/frontend/package.json with HOLYARRS in labels, an empty missing list and exit 0
- Real user request: `Did the label of the frontend package file drift?`
- Prompt: `run the HolyArrs file label probe on this repository`
- Expected execution process: The operator runs the probe from the repository root with SKILLED_ROOT set to the repository root. The probe reads the fileLabels block and prints one JSON line for the named file.
- Expected signals: one JSON line for `app/frontend/package.json` whose `labels` list holds `HOLYARRS` and whose `missing` list is empty. The probe exits 0.
- Desired user-visible outcome: a builder can trust that the guarded file keeps its HOLYARRS label.
- Pass/fail: PASS only when the line names the file, labels holds HOLYARRS, missing is empty and the probe exits 0. FAIL for a missing label, a non-empty missing list, a wrong file name or a non-zero exit.

---

## 3. TEST EXECUTION

### Prompt

- Prompt: `run the HolyArrs file label probe on this repository`

### Commands

Run from the repository root.

1. Run `SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/check-file-labels.cjs .` and require one JSON line for `app/frontend/package.json` whose `labels` list holds `HOLYARRS` and whose `missing` list is empty, with exit 0.
2. Run `rg -n '"path"|"requires"' sk-code--holyarrs/file-labels.json` and require the rows that name the guarded file [SOURCE: sk-code--holyarrs/file-labels.json:3-4].
3. Run `rg -n '"path": "app/frontend/package.json"' sk-code--holyarrs/file-labels.json` and require the entry with its required label [SOURCE: sk-code--holyarrs/file-labels.json:3-4].

### Expected

The probe prints one JSON line for `app/frontend/package.json` with `HOLYARRS` in labels and an empty missing list, and exits 0. The rows file names the guarded file and its required label.

### Evidence

The probe output with its exit code and the metadata rows.

### Pass / Fail

- **Pass**: the JSON line names `app/frontend/package.json`, labels holds `HOLYARRS`, missing is empty, the probe exits 0, and the rows file names the file and its label.
- **Fail**: the label is missing from labels, the missing list is not empty, the file name differs, the probe exits non-zero, or the rows entry is missing.

### Failure Triage

1. For a missing label, compare the entry in `file-labels.json` with the labels the matcher found and restore the required label.
2. For a skip, set SKILLED_ROOT to the repository root and confirm the shared per-file matcher exists, because the probe stops without it [SOURCE: sk-code--holyarrs/scripts/check-file-labels.cjs:32].
3. For a non-zero exit, read the missing list in the JSON line and repair the named file before rerunning.

---

## 4. SOURCE FILES

### Playbook Sources

| File | Role |
| --- | --- |
| [manual-testing-playbook.md](../manual-testing-playbook.md) | Root playbook with the run rules |
| [../../references/feature-catalog/feature-catalog.md](../../references/feature-catalog/feature-catalog.md) | Root catalog with the feature inventory |
| [File label regression probe](../../references/feature-catalog/features--routing-references-and-checks.md#file-label-regression-probe) | Catalog feature this scenario tries |

### Implementation And Test Anchors

| File | Role |
| --- | --- |
| `scripts/check-file-labels.cjs` | File label regression probe |
| `file-labels.json` | Regression rows naming the guarded file and its required label |
| `graph-metadata.json` | surface_detection block the probe reads for the surface |
| `app/frontend/package.json` | The guarded file the probe checks |

---

## 5. SOURCE METADATA

- Group: Surface
- Playbook ID: MU-004
- Canonical root source: `manual-testing-playbook.md`
- Feature file path: `surface/file-label-regression.md`
