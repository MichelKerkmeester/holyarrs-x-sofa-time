---
title: "Repin to a new release"
description: "Moves the branch sofa-time to a new release of HolyArrs and replays all our commits on top of it, and pushes nothing."
trigger_phrases:
  - "Repin to a new release"
  - "move the fork to a newer HolyArrs"
  - "repin.sh status and move"
importance_tier: normal
contextType: general
version: 1.0.0.0
---

# Repin to a new release (fork/repin.sh)

## 1. OVERVIEW

Moves the branch sofa-time to a new release of HolyArrs and replays all our commits on top of it, and pushes nothing.

A repin happens only when the owner asks. The tool replays all our commits on the new base, so the fork keeps its own work while it follows a newer release.

---

## 2. HOW IT WORKS

`fork/repin.sh status` prints the current base, our commits and the newest release. `fork/repin.sh <tag>` moves the branch to that release and replays all our commits on top of it, and plain `fork/repin.sh` takes the newest release. The script refuses to move with uncommitted work, puts everything back on a conflict and prints the hand rebase command, and `undo` runs only before new commits exist. After a move the tool rules are rewritten and the checks run. The script pushes nothing, and the forced push with a lease stays in the hand of the owner. The recipe `references/recipes/repin.md` tells the steps. The playbook scenario [repin-to-a-new-release.md](../../manual-testing-playbook/fork-mode/repin-to-a-new-release.md) tries a move on stand-in repositories.

---

## 3. SOURCE FILES

### Implementation

| File | Layer | Role |
|---|---|---|
| `fork/repin.sh` | Script | The move that replays our commits on a new release |
| `references/recipes/repin.md` | Shared | How a repin runs and who pushes |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [../../tests/test-repin.sh](../../tests/test-repin.sh) | Automated test | The status, the move, the conflict and the undo on stand-ins |
| [../../manual-testing-playbook/fork-mode/repin-to-a-new-release.md](../../manual-testing-playbook/fork-mode/repin-to-a-new-release.md) | Manual playbook | Scenario F3 tries a repin on stand-in repositories |

---

## 4. SOURCE METADATA

- Group: Fork mode
- Canonical catalog source: `feature-catalog.md`
- Feature file path: `fork-mode/repin-to-a-new-release.md`

Related references:
- [commit-in-fork-mode.md](commit-in-fork-mode.md) - The commits a repin replays
