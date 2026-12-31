---
title: "Recipe: repin to a new release"
description: "How a repin runs in fork mode: fork/repin.sh replays all our commits, the tool rules are rewritten, the checks run, and the forced push with a lease stays in the hand of the owner."
trigger_phrases:
  - "fork mode repin"
  - "repin forced push"
importance_tier: "normal"
contextType: "general"
version: 1.0.0.0
---

# Recipe: repin to a new release

A repin moves `sofa-time` to a newer HolyArrs release and replays all our commits, the specs included. It rewrites our commits, so the push after it is a forced push that only the owner runs.

---

## 1. OVERVIEW

### Purpose

This recipe gives the steps of a repin, so the move to a new release replays every commit and leaves the forced push with the owner.

### When to Use

- Moving the fork to a newer HolyArrs release when the owner asks
- Rolling back a repin before new commits exist

---

## 2. THE REPIN STEPS

1. Run `bash fork/repin.sh <tag>` from the root of the repository. It fetches the tags of `upstream`, replays our commits onto the release and prints what moved. It pushes nothing. On a conflict it puts everything back and says so.
2. Run `node fork/write-tool-rules.cjs` and commit the changed copies. The repin can change `fork/AGENTS.md`, and the root files follow it.
3. Run the HolyArrs checks of the code from its `AGENTS.md`.
4. Run `bash sk-git--holyarrs/scripts/push-check.sh . sofa-time`. It reads every commit of ours from the new release tag up, so a repin is checked whole.
5. The answer is `FORCED PUSH, only the owner runs this:` with `--force-with-lease=sofa-time:<old id>`. Only the owner runs it.
6. Rollback before the push: `bash fork/repin.sh undo`. After the push: the old id from the lease, pushed back the same way.

After each repin the workflow list is compared again: `bash sk-git--holyarrs/scripts/check-workflows.sh .` stops on a new file until it has a row in `assets/workflows.tsv`.
