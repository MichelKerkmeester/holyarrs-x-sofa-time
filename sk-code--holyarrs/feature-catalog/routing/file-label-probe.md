---
title: "File label regression probe"
description: "The file label probe checks the files named in the fileLabels block of graph-metadata.json and prints one JSON line per file with its labels and its missing list."
trigger_phrases:
  - "File label regression probe"
  - "holyarrs file label probe"
  - "check-file-labels.cjs"
version: 1.0.0.0
---

# File label regression probe (check-file-labels.cjs)

## 1. OVERVIEW

The file label probe checks the files named in the fileLabels block of graph-metadata.json and prints one JSON line per file with its labels and its missing list.

The block guards files whose labels must not drift, and the probe fails when a required label is missing from a named file.

---

## 2. HOW IT WORKS

### Core Behavior

The probe reads the fileLabels list from graph-metadata.json. Each entry names a repository file and the labels it requires. The probe loads the per-file matcher of the shared sk-code quality scripts, decides the surface of the project from the same surface_detection block the workspace probe reads, and prints one JSON line per named file. The line carries the file path, the labels the matcher found, and the missing list. Today the block names app/frontend/package.json with the required label HOLYARRS.

### Quality Gates

The probe refuses to run when the caller named no SKILLED_ROOT, and it stops with a skip when the shared per-file matcher is absent. A named file whose required label is missing lands in the missing list, so the regression shows in the output instead of passing silently.

Try it: [MU-004](../../manual-testing-playbook/surface/file-label-regression.md) proves the label regression holds for app/frontend/package.json.

---

## 3. SOURCE FILES

### Implementation

| File | Layer | Role |
|---|---|---|
| [`scripts/check-file-labels.cjs`](../../scripts/check-file-labels.cjs) | Script | File label regression probe that prints one JSON line per named file |
| [`graph-metadata.json`](../../graph-metadata.json) | Shared | fileLabels block naming the guarded files and their required labels |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [`../../manual-testing-playbook/surface/file-label-regression.md`](../../manual-testing-playbook/surface/file-label-regression.md) | Manual playbook | Scenario MU-004 proves the label regression holds for app/frontend/package.json |
| `fork/check-skills.sh` | Test harness | Strict checks of the skill form, the catalog, the playbook and the links |

---

## 4. SOURCE METADATA

- Group: Routing
- Canonical catalog source: `feature-catalog.md`
- Feature file path: `routing/file-label-probe.md`

Related references:
- [surface-detection.md](surface-detection.md) - The workspace probe that shares the detection metadata
- [intent-routing.md](intent-routing.md) - The intent map the probes feed
