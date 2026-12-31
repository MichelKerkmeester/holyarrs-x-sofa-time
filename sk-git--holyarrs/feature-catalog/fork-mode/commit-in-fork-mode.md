---
title: "Commit in fork mode"
description: "Makes one small signed commit per step on the branch sofa-time, titled Area: what changes, with a plain body and no trailer."
trigger_phrases:
  - "Commit in fork mode"
  - "signed commit on sofa-time"
  - "fork mode commit recipe"
importance_tier: normal
contextType: general
version: 1.0.0.0
---

# Commit in fork mode

## 1. OVERVIEW

Makes one small signed commit per step on the branch sofa-time, titled Area: what changes, with a plain body and no trailer.

Fork mode is the Git work on our own repository. The recipes and the mode rules hold the way of working, and the preflight proves the settings before the first commit.

---

## 2. HOW IT WORKS

Work starts after `mode.sh` answers `MODE: fork` and `preflight.sh` answers `OK: preflight fork`, on the branch `sofa-time` by fast-forward. Each step is one small commit with a cryptographic signature. The title has the form `Area: what changes`, and the body is plain sentences that say why. No trailer is added, also not the lines a tool adds by itself. The owner runs every push, and the push gate prints the command before that.

The rules stand in `references/mode-fork.md`, and the recipes `references/recipes/start-work.md` and `references/recipes/commit.md` tell the steps. The playbook scenario [commit-in-fork-mode.md](../../manual-testing-playbook/fork-mode/commit-in-fork-mode.md) tries a signed commit on a stand-in fork.

---

## 3. SOURCE FILES

### Implementation

| File | Layer | Role |
|---|---|---|
| [../../references/mode-fork.md](../../references/mode-fork.md) | Shared | The rules of fork mode |
| `references/recipes/start-work.md` | Shared | How work starts in fork mode |
| `references/recipes/commit.md` | Shared | How a commit is made in fork mode |
| `references/recipes/push.md` | Shared | How a push is checked and who runs it |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [../../manual-testing-playbook/fork-mode/commit-in-fork-mode.md](../../manual-testing-playbook/fork-mode/commit-in-fork-mode.md) | Manual playbook | Scenario F1 tries a signed commit on a stand-in fork |
| [../../tests/test-preflight.sh](../../tests/test-preflight.sh) | Automated test | The settings the first commit relies on |

---

## 4. SOURCE METADATA

- Group: Fork mode
- Canonical catalog source: `feature-catalog.md`
- Feature file path: `fork-mode/commit-in-fork-mode.md`

Related references:
- [repin-to-a-new-release.md](repin-to-a-new-release.md) - The move that replays these commits on a new release
