---
title: "Contribution branch check"
description: "Checks a contribution branch against the rules of contribute mode and prints one FORK line per finding."
trigger_phrases:
  - "Contribution branch check"
  - "is the contrib branch clean"
  - "check-contribution.sh FORK findings"
importance_tier: normal
contextType: general
version: 1.0.0.0
---

# Contribution branch check (check-contribution.sh)

## 1. OVERVIEW

Checks a contribution branch against the rules of contribute mode and prints one FORK line per finding.

The branch must hold one fix and nothing of our fork. The check reads every commit of the branch, so a path of ours cannot hide behind a later commit that removes or renames it.

---

## 2. HOW IT WORKS

`scripts/check-contribution.sh <work-dir> <issue>` reads the paths of every commit on the branch, with the old and the new name of a rename and with removed files, and counts the added lines from the hunk headers of each file patch. It compares what it reads with `assets/fork-paths.txt`, `assets/fork-markers.txt` and `assets/trailers.txt`, and with `--text <file>` it also checks a prepared text. It prints `FORK <rule> <place>` for each finding with exit 1, `OK: check-contribution` with exit 0 on a clean branch, and `STOP: <reason>` with exit 2 when it cannot check. It changes nothing. The playbook scenario [take-over-a-fix.md](../../manual-testing-playbook/contribute-mode/take-over-a-fix.md) reads `OK: check-contribution` on the clean branch.

---

## 3. SOURCE FILES

### Implementation

| File | Layer | Role |
|---|---|---|
| [../../scripts/check-contribution.sh](../../scripts/check-contribution.sh) | Script | The branch reading and the rule comparison |
| [../../assets/fork-paths.txt](../../assets/fork-paths.txt) | Shared | The paths of ours that never go to HolyArrs |
| [../../assets/fork-markers.txt](../../assets/fork-markers.txt) | Shared | The words of ours that never go to HolyArrs |
| [../../assets/trailers.txt](../../assets/trailers.txt) | Shared | The commit trailers a contribution refuses |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [../../tests/test-check-contribution.sh](../../tests/test-check-contribution.sh) | Automated test | Every rule and the clean branch answer |
| [../../tests/test-take-over.sh](../../tests/test-take-over.sh) | Automated test | The check after a taken-over fix |
| [../../manual-testing-playbook/contribute-mode/take-over-a-fix.md](../../manual-testing-playbook/contribute-mode/take-over-a-fix.md) | Manual playbook | Scenario C1 reads OK: check-contribution |

---

## 4. SOURCE METADATA

- Group: Contribute mode
- Canonical catalog source: `feature-catalog.md`
- Feature file path: `contribute-mode/contribution-branch-check.md`

Related references:
- [start-a-contribution.md](start-a-contribution.md) - The start that makes the clean branch
- [text-check-and-seal.md](text-check-and-seal.md) - The check for the texts of the contribution
