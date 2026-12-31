---
title: "HOLYARRS surface detection"
description: "The workspace probe reads the surface_detection markers in graph-metadata.json and prints HOLYARRS when the project holds a marked path or file, and null when it holds none."
trigger_phrases:
  - "HOLYARRS surface detection"
  - "holyarrs workspace probe"
  - "detect-workspace-surface.cjs"
version: 1.0.0.0
---

# HOLYARRS surface detection (detect-workspace-surface.cjs)

## 1. OVERVIEW

The workspace probe reads the surface_detection markers in graph-metadata.json and prints HOLYARRS when the project holds a marked path or file, and null when it holds none.

The shared sk-code hub reads this label ahead of its own fallback, so a HolyArrs workspace routes to this surface and another workspace does not.

---

## 2. HOW IT WORKS

### Core Behavior

The probe takes one project directory and reads only its own metadata. A path marker names a folder or file under the project directory, and a file marker names a file directly in it. The markers stand in the surface_detection block of graph-metadata.json: the fork repin script, the structure check folder, the structure graph source, the English message folder, and the two file markers. When any marker hits, the probe prints the label HOLYARRS. When none hits, it prints null. Content markers are declared in the metadata but the probe does not read file text.

### Quality Gates

The probe refuses to run when the caller named no SKILLED_ROOT, because the hub contract names the workspace root there. It exits with a usage error when the argument is not a project directory. It reads no plugin and no file text, so a match needs only the marked paths to exist.

Try it: [MU-002](../../manual-testing-playbook/surface/workspace-detection.md) proves this repository detects as HOLYARRS, and [MU-003](../../manual-testing-playbook/surface/empty-folder-detection.md) proves an empty folder detects as null.

---

## 3. SOURCE FILES

### Implementation

| File | Layer | Role |
|---|---|---|
| [`scripts/detect-workspace-surface.cjs`](../../scripts/detect-workspace-surface.cjs) | Script | Workspace probe that prints the surface label or null |
| [`graph-metadata.json`](../../graph-metadata.json) | Shared | surface_detection block with label, role, path markers, file markers and content markers |
| [`SKILL.md`](../../SKILL.md) | Shared | Contract that names the probe and the detection flow |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [`../../manual-testing-playbook/surface/workspace-detection.md`](../../manual-testing-playbook/surface/workspace-detection.md) | Manual playbook | Scenario MU-002 proves the repository detects as HOLYARRS |
| [`../../manual-testing-playbook/surface/empty-folder-detection.md`](../../manual-testing-playbook/surface/empty-folder-detection.md) | Manual playbook | Scenario MU-003 proves an empty folder detects as null |
| `fork/check-skills.sh` | Test harness | Strict checks of the skill form, the catalog, the playbook and the links |

---

## 4. SOURCE METADATA

- Group: Routing
- Canonical catalog source: `feature-catalog.md`
- Feature file path: `routing/surface-detection.md`

Related references:
- [intent-routing.md](intent-routing.md) - The intent map the surface routes into
- [file-label-probe.md](file-label-probe.md) - The companion probe for file labels
