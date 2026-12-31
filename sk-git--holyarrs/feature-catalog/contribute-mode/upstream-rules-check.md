---
title: "Upstream rules check"
description: "Compares the pinned rule files of HolyArrs, read fresh from upstream/main, with the lock file, and stops the work on a changed file."
trigger_phrases:
  - "Upstream rules check"
  - "their pinned rule files changed"
  - "check-upstream-rules.sh lock"
importance_tier: normal
contextType: general
version: 1.0.0.0
---

# Upstream rules check (check-upstream-rules.sh)

## 1. OVERVIEW

Compares the pinned rule files of HolyArrs, read fresh from upstream/main, with the lock file, and stops the work on a changed file.

A contribution follows their rules as they are today, not as they were when the lock file was written. The check reads the files fresh and stops the work when one of them changed.

---

## 2. HOW IT WORKS

`scripts/check-upstream-rules.sh <repo-dir>` fetches `upstream` and compares the checksum of each pinned file on `upstream/main` with the rows of `assets/upstream-rules.lock`. A difference prints `CHANGED: <path>` and exits 1, and the work stops until the owner read the change. `--pin` writes the new sums into the lock file and runs only after that read. A condition that prevents the check prints `STOP: <reason>` with exit 2. The playbook scenario [take-over-a-fix.md](../../manual-testing-playbook/contribute-mode/take-over-a-fix.md) reads `OK: check-upstream-rules` before a contribution starts.

---

## 3. SOURCE FILES

### Implementation

| File | Layer | Role |
|---|---|---|
| [../../scripts/check-upstream-rules.sh](../../scripts/check-upstream-rules.sh) | Script | The fresh reading and the checksum comparison |
| [../../assets/upstream-rules.lock](../../assets/upstream-rules.lock) | Shared | The pinned rule files with their sums |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [../../tests/test-upstream-rules.sh](../../tests/test-upstream-rules.sh) | Automated test | The match, the CHANGED: stop and the pin |
| [../../tests/test-take-over.sh](../../tests/test-take-over.sh) | Automated test | The start of a contribution relays a changed rule |
| [../../manual-testing-playbook/contribute-mode/take-over-a-fix.md](../../manual-testing-playbook/contribute-mode/take-over-a-fix.md) | Manual playbook | Scenario C1 reads OK: check-upstream-rules |

---

## 4. SOURCE METADATA

- Group: Contribute mode
- Canonical catalog source: `feature-catalog.md`
- Feature file path: `contribute-mode/upstream-rules-check.md`

Related references:
- [start-a-contribution.md](start-a-contribution.md) - The start that runs this check first
