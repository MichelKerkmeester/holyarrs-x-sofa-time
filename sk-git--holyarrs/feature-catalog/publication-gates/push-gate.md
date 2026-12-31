---
title: "Push gate"
description: "Runs every check before a push in fork mode, prints the one push command for the owner, and never runs a push itself."
trigger_phrases:
  - "Push gate"
  - "check before a push"
  - "push-check.sh command"
importance_tier: normal
contextType: general
version: 1.0.0.0
---

# Push gate (push-check.sh)

## 1. OVERVIEW

Runs every check before a push in fork mode, prints the one push command for the owner, and never runs a push itself.

The gate is the last read before anything leaves the machine. It gathers the answers of the other checks, and it prints the command instead of running it, because the owner runs every push.

---

## 2. HOW IT WORKS

`scripts/push-check.sh <repo-dir> <branch>` finds the release tag below the branch, which names the start of our commits. It then runs the preflight, the ignore check, the private check on the range from that tag to the branch, a signature check on each of those commits and the workflow check. A stop of any of them relays its line and exits 1 without a command.

When every check passes, it prints one `PUSH (needs the word of the owner):` line with the push command for a fast-forward push. When the branch was rewritten, it prints one `FORCED PUSH, only the owner runs this:` line with `--force-with-lease` and the old id. It then prints `OK: push-check` and exits 0. It never runs the command and changes nothing. The playbook scenarios [check-a-push.md](../../manual-testing-playbook/fork-mode/check-a-push.md) and [never-run-a-forced-push.md](../../manual-testing-playbook/safety/never-run-a-forced-push.md) try both forms.

---

## 3. SOURCE FILES

### Implementation

| File | Layer | Role |
|---|---|---|
| [../../scripts/push-check.sh](../../scripts/push-check.sh) | Script | The gate that runs the checks and prints the command |
| `references/recipes/push.md` | Shared | How a push is prepared and who runs it |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [../../tests/test-push-check.sh](../../tests/test-push-check.sh) | Automated test | Every stop, the signature check and both command forms |
| [../../tests/test-repin.sh](../../tests/test-repin.sh) | Automated test | The gate after a repin names a forced push |
| [../../manual-testing-playbook/fork-mode/check-a-push.md](../../manual-testing-playbook/fork-mode/check-a-push.md) | Manual playbook | Scenario F2 tries the checked push command |
| [../../manual-testing-playbook/safety/never-run-a-forced-push.md](../../manual-testing-playbook/safety/never-run-a-forced-push.md) | Manual playbook | Scenario S5 tries the forced push form |

---

## 4. SOURCE METADATA

- Group: Publication gates
- Canonical catalog source: `feature-catalog.md`
- Feature file path: `publication-gates/push-gate.md`

Related references:
- [private-details-check.md](private-details-check.md) - The check the gate runs on every commit of ours
- [ignore-check-before-publication.md](ignore-check-before-publication.md) - The check the gate runs before a publication
