---
title: "Preflight before work"
description: "Checks the settings of the repository before work starts, reads them only, and stops with one STOP: line when a setting is wrong."
trigger_phrases:
  - "Preflight before work"
  - "check the repository before the first commit"
  - "preflight.sh settings"
importance_tier: normal
contextType: general
version: 1.0.0.0
---

# Preflight before work (preflight.sh)

## 1. OVERVIEW

Checks the settings of the repository before work starts, reads them only, and stops with one STOP: line when a setting is wrong.

The preflight runs after the mode is known and before the first commit. Only the owner adds a remote, a signing key or a push, so the script reads the settings and never sets them.

---

## 2. HOW IT WORKS

`scripts/preflight.sh <repo-dir> <mode>` reads the `upstream` remote and its push url, the `origin` remote when it is set, the signing settings `commit.gpgsign` and `user.signingkey`, the commit address, and in fork mode the ignore state of `specs/`. Pushing to `upstream` must be switched off with the push url `DISABLED`, and `origin` must be our public fork when it is set.

It prints `OK: preflight <mode>` with exit 0 when every reading is right. It prints one `STOP: <reason>` line with exit 1 when a reading is wrong, and the work does not start. The playbook scenario [commit-in-fork-mode.md](../../manual-testing-playbook/fork-mode/commit-in-fork-mode.md) reads `OK: preflight fork` before the first commit.

---

## 3. SOURCE FILES

### Implementation

| File | Layer | Role |
|---|---|---|
| [../../scripts/preflight.sh](../../scripts/preflight.sh) | Script | The stop table over the repository settings |
| [../../scripts/lib.sh](../../scripts/lib.sh) | Shared | Remote url reading and url matching |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [../../tests/test-preflight.sh](../../tests/test-preflight.sh) | Automated test | Every stop of the preflight table fires |
| [../../tests/test-push-check.sh](../../tests/test-push-check.sh) | Automated test | The push gate relays a preflight stop |
| [../../manual-testing-playbook/fork-mode/commit-in-fork-mode.md](../../manual-testing-playbook/fork-mode/commit-in-fork-mode.md) | Manual playbook | Scenario F1 reads OK: preflight fork before work |

---

## 4. SOURCE METADATA

- Group: Mode and preflight
- Canonical catalog source: `feature-catalog.md`
- Feature file path: `mode-and-preflight/preflight-before-work.md`

Related references:
- [mode-detection.md](mode-detection.md) - The mode the preflight is run for
