---
title: "Workflow check"
description: "Stops on a workflow file that has no row in the workflow list, and with --live reads the workflow states with GET calls only."
trigger_phrases:
  - "Workflow check"
  - "workflows stay off"
  - "check-workflows.sh live states"
importance_tier: normal
contextType: general
version: 1.0.0.0
---

# Workflow check (check-workflows.sh)

## 1. OVERVIEW

Stops on a workflow file that has no row in the workflow list, and with --live reads the workflow states with GET calls only.

The workflows of HolyArrs stay off in our fork unless a row says otherwise. The check keeps that list honest, and it reads the live states only when the owner asks for them.

---

## 2. HOW IT WORKS

`scripts/check-workflows.sh <repo-dir>` compares every file under `.github/workflows/` with the rows of `assets/workflows.tsv`. A file without a row prints `STOP: new workflow <file>` with exit 1, and a full match prints `OK: check-workflows` with exit 0. With `--live <owner/repo>` it also reads the workflow states of that repository with GET calls and prints `ON: <file>` for each workflow under `.github/workflows/` that is not `disabled_manually`. It stops when the answer holds no workflows list or one page of a longer one. It reads only, turns nothing off and edits no file. The push gate runs this check inside scenario [check-a-push.md](../../manual-testing-playbook/fork-mode/check-a-push.md), and no scenario runs it on its own.

---

## 3. SOURCE FILES

### Implementation

| File | Layer | Role |
|---|---|---|
| [../../scripts/check-workflows.sh](../../scripts/check-workflows.sh) | Script | The workflow table check and the live reading |
| [../../assets/workflows.tsv](../../assets/workflows.tsv) | Shared | Every workflow file with its wanted state |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [../../tests/test-workflows.sh](../../tests/test-workflows.sh) | Automated test | The table check and the live reading on a stand-in |
| [../../tests/test-push-check.sh](../../tests/test-push-check.sh) | Automated test | The push gate relays a workflow stop |
| [../../manual-testing-playbook/fork-mode/check-a-push.md](../../manual-testing-playbook/fork-mode/check-a-push.md) | Manual playbook | Scenario F2 reaches this check inside the push gate |

---

## 4. SOURCE METADATA

- Group: Publication gates
- Canonical catalog source: `feature-catalog.md`
- Feature file path: `publication-gates/workflow-check.md`

Related references:
- [push-gate.md](push-gate.md) - The gate that runs this check before a push
