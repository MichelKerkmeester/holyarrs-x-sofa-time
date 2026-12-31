---
title: "Checklist: repin"
description: "Short tick list for the owner before and after a release move with fork/repin.sh on the HolyArrs fork: status, clean tree, conflict abort, undo, migration numbers, generated files and citation refresh."
trigger_phrases:
  - "holyarrs repin checklist"
  - "holyarrs release move checklist"
importance_tier: normal
contextType: general
version: 1.0.0.0
---

# Checklist: repin

Tick every box before and after a release move with `fork/repin.sh`. The owner runs the real move on the real fork. An agent works on a disposable clone only and records SKIP when no clone can be made.

---

## 1. OVERVIEW

### Purpose

One list guards a release move from the first status call to the last citation refresh. It separates what happens before the move, during it and after it.

### Usage

Work through the before boxes, run the move, then work through the after boxes. All paths are from the root of the repository.

---

## 2. BEFORE THE MOVE

- [ ] `references/recipes/move-to-a-newer-release.md` and `references/repin-and-release-moves.md` are read.
- [ ] The script moves the branch `sofa-time` [SOURCE: fork/repin.sh:11].
- [ ] `fork/repin.sh status` shows the base, our commits and the newest release [SOURCE: fork/repin.sh:25-28].
- [ ] The tree is clean and the current branch is right, or the script stops [SOURCE: fork/repin.sh:16-19].
- [ ] The script fetches `upstream` first [SOURCE: fork/repin.sh:22].
- [ ] Nothing is ever pushed [SOURCE: fork/repin.sh:7].
- [ ] `HOLYARRS_FORK` points the script at the disposable clone [SOURCE: fork/repin.sh:10].

---

## 3. DURING THE MOVE

- [ ] The target tag exists and is newer than the base [SOURCE: fork/repin.sh:38] [SOURCE: fork/repin.sh:40].
- [ ] The move rebases our commits with `--onto` [SOURCE: fork/repin.sh:43].
- [ ] A conflict stops the move. The script prints the conflicted files and restores the old state with `rebase --abort` [SOURCE: fork/repin.sh:44-47].
- [ ] `undo` goes back to before the last move and refuses when new commits exist [SOURCE: fork/repin.sh:29-34].
- [ ] The before and after refs stand in `refs/repin` [SOURCE: fork/repin.sh:49].

---

## 4. AFTER THE MOVE

- [ ] Our migration files stand in `migrations/fork/` with their own number series, so they cannot collide with upstream numbers [SOURCE: specs/context/decisions/shared-decisions.md:9-14].
- [ ] Every generated file is made again with its command. Never hand-merge. The list stands in `references/generated-files.md`.
- [ ] The HolyArrs checks from `AGENTS.md` run [SOURCE: fork/repin.sh:52].
- [ ] The files this skill cites are reopened. The checklist, template and scenario lines, the citation checker and the changelog are refreshed.
