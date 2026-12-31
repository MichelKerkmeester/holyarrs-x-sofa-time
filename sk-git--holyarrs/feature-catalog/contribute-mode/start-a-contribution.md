---
title: "Start a contribution"
description: "Makes the clean work folder for one fix on a contrib branch that starts at upstream/main, outside the repository."
trigger_phrases:
  - "Start a contribution"
  - "clean work folder for one fix"
  - "start-contribution.sh contrib branch"
importance_tier: normal
contextType: general
version: 1.0.0.0
---

# Start a contribution (start-contribution.sh)

## 1. OVERVIEW

Makes the clean work folder for one fix on a contrib branch that starts at upstream/main, outside the repository.

A contribution carries one fix and nothing of our fork. The work folder stands outside the repository, so our tools and specs cannot leak into the branch by accident.

---

## 2. HOW IT WORKS

`scripts/start-contribution.sh <repo-dir> <issue> <slug> <dir>` runs the upstream rules check first. When that check passes, it makes the branch `contrib/<issue>-<slug>` at `upstream/main` in the work folder `<dir>` outside the repository. It prints `OK: start-contribution <branch> <dir>` with exit 0. A changed rule file relays `CHANGED: <path>` with exit 1, and a condition that prevents the start prints `STOP: <reason>` with exit 2. It posts nothing. The playbook scenario [take-over-a-fix.md](../../manual-testing-playbook/contribute-mode/take-over-a-fix.md) tries the start and the first commit on the clean branch.

---

## 3. SOURCE FILES

### Implementation

| File | Layer | Role |
|---|---|---|
| [../../scripts/start-contribution.sh](../../scripts/start-contribution.sh) | Script | The rules check and the clean work folder |
| `references/recipes/take-over-a-fix.md` | Shared | How one fix moves to a clean branch |
| [../../references/mode-contribute.md](../../references/mode-contribute.md) | Shared | The rules of contribute mode |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [../../tests/test-take-over.sh](../../tests/test-take-over.sh) | Automated test | The start, the branch and the work folder |
| [../../tests/test-upstream-rules.sh](../../tests/test-upstream-rules.sh) | Automated test | The rules check the start runs first |
| [../../manual-testing-playbook/contribute-mode/take-over-a-fix.md](../../manual-testing-playbook/contribute-mode/take-over-a-fix.md) | Manual playbook | Scenario C1 tries the start of a contribution |

---

## 4. SOURCE METADATA

- Group: Contribute mode
- Canonical catalog source: `feature-catalog.md`
- Feature file path: `contribute-mode/start-a-contribution.md`

Related references:
- [upstream-rules-check.md](upstream-rules-check.md) - The check that runs before the start
- [contribution-branch-check.md](contribution-branch-check.md) - The check that reads the branch after the fix
