---
id: HR-006
category: build-test-repin
title: "HR-006 -- Repin conflict and abort"
description: "Proves on a disposable clone that fork/repin.sh aborts on a conflict, restores the old state and prints the conflicted files, and that the builder checks the migration collision rule after a move."
expected_surface: HOLYARRS
expected_intent:
  - REPIN
expected_resources:
  - references/repin-and-release-moves.md
  - references/recipes/move-to-a-newer-release.md
  - assets/checklists/repin-checklist.md
version: 1.2.0.0
---

# HR-006 -- Repin conflict and abort

This scenario proves that `fork/repin.sh` stops on a conflict, puts everything back and names the conflicted files. It runs only on a disposable clone. It also proves the migration collision check a builder runs after a move.

---

## 1. OVERVIEW

The script moves the branch `sofa-time` onto a newer release with `git rebase --onto` [SOURCE: fork/repin.sh:11] [SOURCE: fork/repin.sh:43]. When HolyArrs and the fork changed the same file, the script lists the conflicted files, runs `git rebase --abort` and stops with a `STOP:` line [SOURCE: fork/repin.sh:44-47]. The repository comes from the environment variable `HOLYARRS_FORK` [SOURCE: fork/repin.sh:10], and every command except `undo` fetches tags from a remote named `upstream` first [SOURCE: fork/repin.sh:22]. A real move is a git write that the owner runs [SOURCE: fork/README.md:27]. This scenario never moves the real fork. The owner runs the real move. Nothing is ever pushed [SOURCE: fork/repin.sh:7].

---

## 2. SCENARIO CONTRACT

- Objective: prove the conflict abort, the restored state, the conflicted file list and the migration collision check, on a disposable clone only
- Real user request: `Show me what a release move does when it conflicts, without touching my fork.`
- Prompt: `repin the fork to a newer release and show me what a conflict does`
- Expected execution process: The operator makes a disposable clone, adds an `upstream` remote that points at this repository, makes two conflicting changes to `VERSION` and runs the script with `HOLYARRS_FORK` set to the clone. The script exits non-zero, names `VERSION`, prints a line that starts with `STOP: nothing moved, still on 1.4.26` and leaves the clone exactly as it was. The operator then runs the migration collision check and deletes the clone.
- Expected signals: exit code 1. The conflicted file list names `VERSION`. The `STOP:` line is present. The head is unchanged. The tree is clean. The migration check prints no fork file in the upstream folders.
- Desired user-visible outcome: a builder can see a conflict abort happen safely and can check after a real move that no migration collision is possible.
- Pass/fail: PASS only when every step ran and passed, every signal is present and the clone is deleted. FAIL for a zero exit, a missing file name, a missing `STOP:` line, a changed head, a dirty tree, or a clone left behind. Record SKIP with the reason when no disposable clone can be made or when the fork migration folder is missing. The missing clone or folder is the blocker.

---

## 3. TEST EXECUTION

### Prompt

- Prompt: `repin the fork to a newer release and show me what a conflict does`

### Commands

Run from the repository root unless a step says otherwise. `<tmp>` marks a fresh folder outside the repository. `<path of the repository>` marks the path of this checkout. Replace both before you run a step.

1. Run `SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/detect-workspace-surface.cjs .` and require the output `HOLYARRS`.
2. Run `rg -n 'REPIN' sk-code--holyarrs/sk-code-app/ROUTER.md` and require the `REPIN` row in the intent model [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:47], its signal row [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:93] and its resource map row [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:135].
3. Make the disposable clone and give it a throwaway identity:

   ```bash
   tmp="$(mktemp -d /tmp/holyarrs-repin-test.XXXXXX)"
   git clone -q . "$tmp"
   git -C "$tmp" config user.name "Playbook Test"
   git -C "$tmp" config user.email "playbook@example.invalid"
   ```

4. Add the `upstream` remote in the clone, because the script fetches `upstream` first [SOURCE: fork/repin.sh:22]:

   ```bash
   git -C "$tmp" remote add upstream "<path of the repository>"
   ```

5. Commit a change to `VERSION` on `sofa-time` in the clone and record the head:

   ```bash
   printf '1.4.26-forktest\n' > "$tmp/VERSION"
   git -C "$tmp" add VERSION
   git -C "$tmp" commit -q -m "test: change VERSION on the fork branch"
   before="$(git -C "$tmp" rev-parse HEAD)"
   ```

6. Make the conflicting release tag in the clone:

   ```bash
   git -C "$tmp" checkout -q -b repin-test 1.4.26
   printf '9.9.9\n' > "$tmp/VERSION"
   git -C "$tmp" add VERSION
   git -C "$tmp" commit -q -m "test: change VERSION on the release branch"
   git -C "$tmp" tag 9.9.9
   git -C "$tmp" checkout -q sofa-time
   ```

7. Run the move against the clone only, from inside the clone, and capture both output streams:

   ```bash
   cd "$tmp"
   HOLYARRS_FORK="$tmp" ./fork/repin.sh 9.9.9 2>&1
   echo "exit=$?"
   ```

   Require exit code 1. Require the line `Both HolyArrs and we changed these files:` followed by a line that names `VERSION` [SOURCE: fork/repin.sh:44-46]. Require a line that starts with `STOP: nothing moved, still on 1.4.26` [SOURCE: fork/repin.sh:47]. The script ran `git rebase --abort` on the conflict [SOURCE: fork/repin.sh:45].
8. Prove the clone is exactly as it was:

   ```bash
   git -C "$tmp" rev-parse HEAD
   git -C "$tmp" status --porcelain
   git -C "$tmp" branch --show-current
   ```

   Require the head to equal `$before`, an empty status and the branch `sofa-time`.
9. Run the migration collision check on the clone. Our migration files stand in `migrations/fork/` with their own bookkeeping table, so an upstream number cannot collide with ours [SOURCE: specs/context/decisions/shared-decisions.md:14]. HolyArrs refuses two files with one number [SOURCE: specs/context/decisions/shared-decisions.md:7]. Our own tables use a migration series of their own [SOURCE: fork/README.md:33].

   ```bash
   git -C "$tmp" diff --name-only 1.4.26..sofa-time -- app/backend/internal/core/database/migrations/main app/backend/internal/core/database/migrations/events
   ```

   Require no output: no file of ours stands in the upstream migration folders. The fork's own migration series stands in `app/backend/internal/core/database/migrations/fork/`. When that folder is missing, the fork series test cannot run, so the scenario verdict is SKIP with the missing folder named as the blocker. When the folder exists, run `go test ./app/backend/internal/core/database -run 'TestFork'` from the repository root and require exit 0, so the fork series still runs after the main series.
10. Delete the clone and require it to be gone:

   ```bash
   cd "<path of the repository>"
   rm -rf "$tmp"
   ```

11. Run `for f in references/repin-and-release-moves.md references/recipes/move-to-a-newer-release.md assets/checklists/repin-checklist.md; do test -f "sk-code--holyarrs/$f" || echo "missing: $f"; done` and require no output.

### Expected

The probe prints `HOLYARRS`. The router names the REPIN intent. The script exits 1, names `VERSION`, prints the `STOP:` line and leaves the clone unchanged on `sofa-time` with a clean tree. The migration check prints no fork file in the upstream folders. The clone is deleted. Every expected resource exists.

### Evidence

The probe output, the intent row, the full script output with its exit code, the head before and after, the status output, the migration check output or its SKIP reason, and the resource check output.

### Pass / Fail

- **Pass**: exit code 1, `VERSION` named, the `STOP:` line present, the head unchanged, the tree clean, the branch `sofa-time`, the migration check clean, the fork series test ran and passed, the clone deleted, and every expected resource present.
- **Skip**: the fork migration folder is missing, so the fork series test cannot run. The reason names the missing folder, and the scenario is not PASS.
- **Fail**: exit code 0, no file named, no `STOP:` line, a changed head, a dirty tree, a fork file in an upstream migration folder, a clone left behind, or a missing resource.

### Failure Triage

1. For an exit code of 0, check that the two `VERSION` changes really conflict and that the run happened in the clone with `HOLYARRS_FORK` set to it.
2. For a changed head or a dirty tree, stop and restore the clone by hand. Never run the script again on the real fork.
3. For a missing `upstream` remote error, add the remote as step 4 shows and rerun.
4. For a fork file in an upstream migration folder, move it to `migrations/fork/` with the next free number and tell the owner.

---

## 4. SOURCE FILES

### Playbook Sources

| File | Role |
| --- | --- |
| [manual-testing-playbook.md](../manual-testing-playbook.md) | Root playbook with the run rules |
| [../../references/feature-catalog/feature-catalog.md](../../references/feature-catalog/feature-catalog.md) | Catalog root that lists every ability |
| [Repin and setup reference set](../../references/feature-catalog/features--routing-references-and-checks.md#repin-and-setup-reference-set) | Catalog leaf for the repin and setup references |
| [Release move recipe](../../references/feature-catalog/features--recipes-and-templates.md#release-move-recipe) | Catalog leaf for the release move recipe |
| [Change checklists](../../references/feature-catalog/features--routing-references-and-checks.md#change-checklists) | Catalog leaf for the checklists |

### Implementation And Test Anchors

| File | Role |
| --- | --- |
| `fork/repin.sh` | The release move script with the conflict abort |
| `VERSION` | The file both sides change in the clone to force a conflict |
| `references/repin-and-release-moves.md` | Expected resource: repin and release move rules |
| `references/recipes/move-to-a-newer-release.md` | Expected resource: the release move recipe |
| `assets/checklists/repin-checklist.md` | Expected resource: the repin checklist |
| `specs/context/decisions/shared-decisions.md` | The migration folder decision and the one number rule |
| `fork/README.md` | The migration series rule for the fork's own tables |
| `ROUTER.md` | Intent model, `INTENT_SIGNALS` and `RESOURCE_MAP` rows for REPIN |

---

## 5. SOURCE METADATA

- Group: Build test and repin
- Playbook ID: HR-006
- Canonical root source: `manual-testing-playbook.md`
- Feature file path: `build-test-repin/repin-conflict-abort.md`
