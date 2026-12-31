---
title: "Repository settings check"
description: "Reads the settings of the fork with GET calls only and prints DIFF: for each setting that differs from the wanted list."
trigger_phrases:
  - "Repository settings check"
  - "read the repository settings"
  - "check-repo-settings.sh DIFF"
importance_tier: normal
contextType: general
version: 1.0.0.0
---

# Repository settings check (check-repo-settings.sh)

## 1. OVERVIEW

Reads the settings of the fork with GET calls only and prints DIFF: for each setting that differs from the wanted list.

The wanted settings stand in `assets/repo-settings.md` and `assets/ruleset-main-protection.json`. The check compares the live settings with them, and it writes nothing.

---

## 2. HOW IT WORKS

`scripts/check-repo-settings.sh <owner/repo>` reads the settings of one repository with `gh api` GET calls and compares them with the wanted list and the wanted ruleset. It prints `DIFF: <setting>` for each difference and exits 1. It prints `BY HAND: <setting>` for each row the owner confirms by hand, `OK: check-repo-settings` with exit 0 when nothing differs, and `STOP: <reason>` with exit 2 when it cannot read.

No scenario: it reads live repository settings over the network, and no scenario of the playbook reaches a network. The automated test runs it against a stand-in `gh` that answers made-up settings.

---

## 3. SOURCE FILES

### Implementation

| File | Layer | Role |
|---|---|---|
| [../../scripts/check-repo-settings.sh](../../scripts/check-repo-settings.sh) | Script | The GET readings and the comparison |
| [../../assets/repo-settings.md](../../assets/repo-settings.md) | Shared | The wanted repository settings |
| [../../assets/ruleset-main-protection.json](../../assets/ruleset-main-protection.json) | Shared | The wanted ruleset for the main branch |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [../../tests/test-repo-settings.sh](../../tests/test-repo-settings.sh) | Automated test | The readings and the DIFF, BY HAND and OK lines on a stand-in gh |

---

## 4. SOURCE METADATA

- Group: Publication gates
- Canonical catalog source: `feature-catalog.md`
- Feature file path: `publication-gates/repository-settings-check.md`

Related references:
- [workflow-check.md](workflow-check.md) - The other read-only check that names a live state
