---
id: MU-002
category: surface
title: "MU-002 -- The repository detects as HOLYARRS"
description: "Proves that the workspace probe prints HOLYARRS for this repository and exits 0, read from the surface_detection markers in graph-metadata.json."
expected_surface: HOLYARRS
version: 1.0.0.0
---

# MU-002 -- The repository detects as HOLYARRS

This scenario proves that the workspace probe detects this repository as the HOLYARRS surface. The probe reads the surface_detection markers in `graph-metadata.json` [SOURCE: sk-code--holyarrs/graph-metadata.json:6] and prints the label when a marked path or file exists [SOURCE: sk-code--holyarrs/scripts/detect-workspace-surface.cjs:40-45].

---

## 1. OVERVIEW

The probe takes one project directory and reads only its own metadata. A path marker names a folder or file under the project directory, and a file marker names a file directly in it [SOURCE: sk-code--holyarrs/scripts/detect-workspace-surface.cjs:37-39]. The markers stand in the surface_detection block of `graph-metadata.json`: the fork repin script, the structure check folder, the structure graph source, the English message folder, and the two file markers [SOURCE: sk-code--holyarrs/graph-metadata.json:9-18]. When any marker hits, the probe prints the label HOLYARRS [SOURCE: sk-code--holyarrs/scripts/detect-workspace-surface.cjs:45].

---

## 2. SCENARIO CONTRACT

- Objective: confirm the workspace probe prints HOLYARRS for this repository and exits 0
- Real user request: `Does this checkout count as HolyArrs work for the code skill?`
- Prompt: `detect the surface of this workspace with the HolyArrs probe`
- Expected execution process: The operator runs the probe from the repository root with SKILLED_ROOT set to the repository root. The probe reads the markers and prints the label.
- Expected signals: the probe prints `HOLYARRS` and exits 0.
- Desired user-visible outcome: the shared hub routes this workspace to the HolyArrs surface ahead of its own fallback.
- Pass/fail: PASS only when the probe prints `HOLYARRS` and exits 0. FAIL for a different label, a null result, a skip or a non-zero exit.

---

## 3. TEST EXECUTION

### Prompt

- Prompt: `detect the surface of this workspace with the HolyArrs probe`

### Commands

Run from the repository root.

1. Run `SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/detect-workspace-surface.cjs .` and require the output `HOLYARRS` with exit 0.
2. Run `rg -n '"label": "HOLYARRS"' sk-code--holyarrs/graph-metadata.json` and require the label row [SOURCE: sk-code--holyarrs/graph-metadata.json:7].
3. Run `rg -n '"pathMarkers"|"fileMarkers"' sk-code--holyarrs/graph-metadata.json` and require both marker lists [SOURCE: sk-code--holyarrs/graph-metadata.json:9] [SOURCE: sk-code--holyarrs/graph-metadata.json:15].

### Expected

The probe prints `HOLYARRS` and exits 0. The metadata names the label and both marker lists.

### Evidence

The probe output with its exit code and the metadata rows.

### Pass / Fail

- **Pass**: the probe prints `HOLYARRS`, exits 0, and the metadata names the label and both marker lists.
- **Fail**: the probe prints `null` or another label, exits non-zero, skips, or a marker list is missing from the metadata.

### Failure Triage

1. For a null result, compare the markers in `graph-metadata.json` with the folders of this checkout and check that SKILLED_ROOT named the repository root.
2. For a skip, set SKILLED_ROOT to the repository root and rerun. The probe refuses to run without it [SOURCE: sk-code--holyarrs/scripts/detect-workspace-surface.cjs:26].
3. For a missing marker list, restore the surface_detection block in `graph-metadata.json` before rerunning.

---

## 4. SOURCE FILES

### Playbook Sources

| File | Role |
| --- | --- |
| [manual-testing-playbook.md](../manual-testing-playbook.md) | Root playbook with the run rules |
| [../../references/feature-catalog/feature-catalog.md](../../references/feature-catalog/feature-catalog.md) | Root catalog with the feature inventory |
| [HOLYARRS surface detection](../../references/feature-catalog/features--routing-references-and-checks.md#holyarrs-surface-detection) | Catalog feature this scenario tries |

### Implementation And Test Anchors

| File | Role |
| --- | --- |
| `scripts/detect-workspace-surface.cjs` | Workspace detection probe |
| `graph-metadata.json` | surface_detection block with the label and the markers |
| `SKILL.md` | Contract that names the probe and the detection flow |

---

## 5. SOURCE METADATA

- Group: Surface
- Playbook ID: MU-002
- Canonical root source: `manual-testing-playbook.md`
- Feature file path: `surface/workspace-detection.md`
