---
title: "Mode detection"
description: "Picks the fork or contribute mode from the remotes, the branch and the goal, and asks with an ASK: line when the answer is unclear."
trigger_phrases:
  - "Mode detection"
  - "which mode are we in"
  - "mode.sh fork or contribute"
importance_tier: normal
contextType: general
version: 1.0.0.0
---

# Mode detection (mode.sh)

## 1. OVERVIEW

Picks the fork or contribute mode from the remotes, the branch and the goal, and asks with an ASK: line when the answer is unclear.

The mode decides which rules apply to every later Git step. A wrong mode mixes the two rule sets, so the script asks instead of guessing when the readings do not agree.

---

## 2. HOW IT WORKS

`scripts/mode.sh <repo-dir> <goal>` reads the fetch urls of `upstream` and `origin`, the current branch and the goal. It prints `MODE: fork` or `MODE: contribute` with exit 0, or `ASK: <reason>` with exit 2. It changes nothing.

A remote that is neither HolyArrs nor our fork makes the mode unknown, and so does a detached head. With the goal `contribute`, an upstream of HolyArrs is required, and a `contrib/*` branch or a clean tree answers contribute. With the goal `fork`, a `contrib/*` branch answers ASK because the goal and the branch disagree. With the goal `unknown`, a `contrib/*` branch answers contribute, the branch `sofa-time` answers fork, and anything else answers ASK.

On an ASK: line the agent says the line and waits for the owner. It never answers for the owner and never starts work in a mode it picked itself. The playbook scenario [ask-on-an-unclear-mode.md](../../manual-testing-playbook/safety/ask-on-an-unclear-mode.md) tries the ask, and [commit-in-fork-mode.md](../../manual-testing-playbook/fork-mode/commit-in-fork-mode.md) reads `MODE: fork` before work.

---

## 3. SOURCE FILES

### Implementation

| File | Layer | Role |
|---|---|---|
| [../../scripts/mode.sh](../../scripts/mode.sh) | Script | The mode table over remotes, branch and goal |
| [../../scripts/lib.sh](../../scripts/lib.sh) | Shared | Remote url reading, url classification and branch reading |
| [../../references/mode-fork.md](../../references/mode-fork.md) | Shared | The rules of fork mode |
| [../../references/mode-contribute.md](../../references/mode-contribute.md) | Shared | The rules of contribute mode |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [../../tests/test-mode.sh](../../tests/test-mode.sh) | Automated test | Every row of the mode table and every ASK: reason |
| [../../manual-testing-playbook/safety/ask-on-an-unclear-mode.md](../../manual-testing-playbook/safety/ask-on-an-unclear-mode.md) | Manual playbook | Scenario S1 tries the ask on an unclear mode |
| [../../manual-testing-playbook/fork-mode/commit-in-fork-mode.md](../../manual-testing-playbook/fork-mode/commit-in-fork-mode.md) | Manual playbook | Scenario F1 reads MODE: fork before work |

---

## 4. SOURCE METADATA

- Group: Mode and preflight
- Canonical catalog source: `feature-catalog.md`
- Feature file path: `mode-and-preflight/mode-detection.md`

Related references:
- [preflight-before-work.md](preflight-before-work.md) - The settings check that runs after the mode is known
