---
title: "Repin and setup reference set"
description: "Three reference files hold the rules for release moves, the backend after a release move, and the private surface setup with its local link."
trigger_phrases:
  - "Repin and setup reference set"
  - "holyarrs repin references"
  - "private surface setup reference"
version: 1.0.0.0
---

# Repin and setup reference set (REPIN and PRIVATE_SURFACE intents)

## 1. OVERVIEW

Three reference files hold the rules for release moves, the backend after a release move, and the private surface setup with its local link.

The REPIN intent loads the two release move files with the release move recipe, and the PRIVATE_SURFACE intent loads the setup file on its own.

---

## 2. HOW IT WORKS

### Core Behavior

Repin and release moves says what the repin script does on the fork branch, what it refuses, how a conflict restores the old state, and how undo works. Backend after a release move holds the backend work that follows a move: the fork migration rule, the snapshots to regenerate and the checks to run. Private surface setup holds how the local skill link is set up, the folder it points at, and the detection metadata and checks that come with it.

### Quality Gates

A real move is a git write that the owner runs on the real fork. An agent works on a disposable clone only and records SKIP with the missing clone named as the blocker when no clone can be made. Nothing is ever pushed. The citation checker fails when a source tag in these files names a missing file or a line beyond the end.

Try it: [HR-004](../../manual-testing-playbook/build-test-repin/routing.md) proves the three files exist and that the REPIN and PRIVATE_SURFACE intent rows name them, and [HR-006](../../manual-testing-playbook/build-test-repin/repin-conflict-abort.md) proves the conflict abort on a disposable clone.

---

## 3. SOURCE FILES

### Implementation

| File | Layer | Role |
|---|---|---|
| [`references/repin-and-release-moves.md`](../../references/repin-and-release-moves.md) | Shared | What the repin script does, refuses and restores |
| [`references/backend-repin-and-release-move.md`](../../references/backend-repin-and-release-move.md) | Shared | Backend work after a release move |
| [`references/private-surface-setup.md`](../../references/private-surface-setup.md) | Shared | Private local link setup, metadata and checks |
| [`ROUTER.md`](../../ROUTER.md) | Shared | REPIN and PRIVATE_SURFACE intent rows |
| `fork/repin.sh` | Script | The release move script the references describe |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [`../../manual-testing-playbook/build-test-repin/routing.md`](../../manual-testing-playbook/build-test-repin/routing.md) | Manual playbook | Scenario HR-004 proves the three files exist and the intent rows name them |
| [`../../manual-testing-playbook/build-test-repin/repin-conflict-abort.md`](../../manual-testing-playbook/build-test-repin/repin-conflict-abort.md) | Manual playbook | Scenario HR-006 proves the conflict abort and the restored state on a disposable clone |
| [`scripts/check-citations.cjs`](../../scripts/check-citations.cjs) | Automated test | Requires a valid source tag in every reference file and fails on banned words and em dashes |

---

## 4. SOURCE METADATA

- Group: Reference Library
- Canonical catalog source: `feature-catalog.md`
- Feature file path: `references/repin-and-setup-references.md`

Related references:
- [build-test-references.md](build-test-references.md) - The build and test rules that run after a move
- [../recipes/release-move-recipe.md](../recipes/release-move-recipe.md) - The copy-ready steps for the move itself
