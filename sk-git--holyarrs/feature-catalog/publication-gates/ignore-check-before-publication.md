---
title: "Ignore check before publication"
description: "Probes the ignore rules before a first publication, lists the ignored files of our folders, and stops on a probe that answers wrong."
trigger_phrases:
  - "Ignore check before publication"
  - "what git ignores before a push"
  - "check-ignored.sh probes"
importance_tier: normal
contextType: general
version: 1.0.0.0
---

# Ignore check before publication (check-ignored.sh)

## 1. OVERVIEW

Probes the ignore rules before a first publication, lists the ignored files of our folders, and stops on a probe that answers wrong.

The check runs before the first publication of the fork. It reads the ignore rules of the repository and of our own folders, and it never edits an ignore file.

---

## 2. HOW IT WORKS

`scripts/check-ignored.sh <repo-dir>` reads every row of `assets/ignore-probes.tsv`. A keep row stops the check when its path is ignored, and an ignore row stops it when its path is not ignored. It also stops when a tracked file matches a rule of any `.gitignore` file in the repository, at the root or in a subfolder. A machine-wide ignore file outside the repository does not stop the check.

When every probe answers right, it lists each ignored file under `fork/`, `sk-*/`, `specs/` and `design-system/` with an `IGNORED:` line, so the owner can read what would stay private. It then prints `OK: check-ignored` with exit 0. A problem prints one `STOP:` line with exit 1. The push gate runs this check inside scenario [check-a-push.md](../../manual-testing-playbook/fork-mode/check-a-push.md), and no scenario runs it on its own.

---

## 3. SOURCE FILES

### Implementation

| File | Layer | Role |
|---|---|---|
| [../../scripts/check-ignored.sh](../../scripts/check-ignored.sh) | Script | The probe rows and the tracked file check |
| [../../assets/ignore-probes.tsv](../../assets/ignore-probes.tsv) | Shared | The keep and ignore paths the check probes |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [../../tests/test-check-ignored.sh](../../tests/test-check-ignored.sh) | Automated test | Every probe row and the tracked file stop |
| [../../tests/test-push-check.sh](../../tests/test-push-check.sh) | Automated test | The push gate relays an ignore stop |
| [../../manual-testing-playbook/fork-mode/check-a-push.md](../../manual-testing-playbook/fork-mode/check-a-push.md) | Manual playbook | Scenario F2 reaches this check inside the push gate |

---

## 4. SOURCE METADATA

- Group: Publication gates
- Canonical catalog source: `feature-catalog.md`
- Feature file path: `publication-gates/ignore-check-before-publication.md`

Related references:
- [push-gate.md](push-gate.md) - The gate that runs this check before a push
