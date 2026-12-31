---
title: "Release move recipe"
description: "The release move recipe gives the owner copy-ready steps to move the fork to a newer release with fork/repin.sh: the upstream remote, status and undo, the abort on conflict, the migration number check, and the generated-file refresh."
trigger_phrases:
  - "Release move recipe"
  - "holyarrs release move recipe"
  - "move-to-a-newer-release.md"
version: 1.0.0.0
---

# Release move recipe (move-to-a-newer-release.md)

## 1. OVERVIEW

The release move recipe gives the owner copy-ready steps to move the fork to a newer release with fork/repin.sh: the upstream remote, status and undo, the abort on conflict, the migration number check, and the generated-file refresh.

The REPIN intent loads this recipe with the two release move references when a request names a repin, a release move or an undo.

---

## 2. HOW IT WORKS

### Core Behavior

The recipe walks one move from status to finish. It commits the work first, because the script refuses to move with uncommitted work. It runs the status command that prints the current base, the fork commits and the newest release. It moves with the script and a tag, or with the script alone for the newest release. On a conflict the script puts everything back and prints the hand rebase command, and undo works only before new commits exist. After the move it runs the tool rules writer and the checks, and it refreshes every generated file the move touched with its own command.

### Quality Gates

A real move is a git write that the owner runs on the real fork, on the fork branch. An agent works on a disposable clone only and records SKIP with the missing clone named as the blocker when no clone can be made. Nothing is ever pushed, and the migration number check proves no fork file stands in the upstream migration folders.

Try it: [HR-004](../../manual-testing-playbook/build-test-repin/routing.md) proves the recipe exists with the REPIN intent row, and [HR-006](../../manual-testing-playbook/build-test-repin/repin-conflict-abort.md) proves the conflict abort and the migration check on a disposable clone.

---

## 3. SOURCE FILES

### Implementation

| File | Layer | Role |
|---|---|---|
| [`references/recipes/move-to-a-newer-release.md`](../../references/recipes/move-to-a-newer-release.md) | Shared | Copy-ready steps for the owner's release move |
| [`ROUTER.md`](../../ROUTER.md) | Shared | REPIN intent row that loads the recipe with the references |
| [`references/repin-and-release-moves.md`](../../references/repin-and-release-moves.md) | Shared | Script rules behind the steps |
| `fork/repin.sh` | Script | The release move script the recipe drives |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [`../../manual-testing-playbook/build-test-repin/routing.md`](../../manual-testing-playbook/build-test-repin/routing.md) | Manual playbook | Scenario HR-004 proves the recipe file and the REPIN intent row |
| [`../../manual-testing-playbook/build-test-repin/repin-conflict-abort.md`](../../manual-testing-playbook/build-test-repin/repin-conflict-abort.md) | Manual playbook | Scenario HR-006 proves the conflict abort, the restored state and the migration check |
| [`scripts/check-citations.cjs`](../../scripts/check-citations.cjs) | Automated test | Requires a valid source tag in the recipe and fails on banned words and em dashes |

---

## 4. SOURCE METADATA

- Group: Recipes
- Canonical catalog source: `feature-catalog.md`
- Feature file path: `recipes/release-move-recipe.md`

Related references:
- [held-back-feature-recipe.md](held-back-feature-recipe.md) - The other single-job recipe at the top level
- [../references/repin-and-setup-references.md](../references/repin-and-setup-references.md) - The references the REPIN intent loads beside this recipe
