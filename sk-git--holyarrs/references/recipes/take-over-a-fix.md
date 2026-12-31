---
title: "Recipe: take over a fix"
description: "Carry one fix from our branch to a clean branch that starts at upstream/main, with one commit and nothing of the fork."
trigger_phrases:
  - "take over a fix"
  - "contribute a fix"
importance_tier: "normal"
contextType: "general"
version: 1.0.0.0
---

# Take over a fix

Open this when a fix on `sofa-time` needs to reach HolyArrs on a clean branch.

---

## 1. OVERVIEW

### Purpose

This recipe gives the steps that carry one fix to a clean contribution branch, so nothing of the fork reaches HolyArrs.

### When to Use

- Carrying a fix from `sofa-time` to a contribution branch
- Checking that a contribution branch holds only the fix and nothing of the fork

---

## 2. CHECK THEIR RULES

```bash
bash sk-git--holyarrs/scripts/check-upstream-rules.sh .
```

A `CHANGED:` line stops the work. Read the change with the owner. Only the owner runs `--pin` after reading it.

---

## 3. MAKE THE WORK FOLDER

```bash
bash sk-git--holyarrs/scripts/start-contribution.sh . <issue> <slug> <dir>
```

`<dir>` is outside the repository. The script runs the rules check again, then makes the branch `contrib/<issue>-<slug>` at `upstream/main` in that folder.

---

## 4. APPLY THE FIX IN THE WORK FOLDER

Run this in the work folder. `<sha>` is the commit of the fix on `sofa-time`.

```bash
git show --format= <sha> -- . ':(exclude)fork' ':(exclude)specs' ':(exclude)design-system' | git apply --3way --index
```

The excludes keep our folders out of the patch. Read the staged diff next.

---

## 5. DROP EVERY OTHER PATH OF OURS

Remove from the staged diff any path that our fork added. The names of our folders and root files stand in `sk-git--holyarrs/assets/fork-paths.txt`. The full list of paths our fork added comes from `git diff --name-only --diff-filter=A <base tag>..sofa-time` in our repository.

A fix that needs our tables, our routes or our screens is not taken over. Stop and tell the owner. The fix stays in our fork.

---

## 6. COMMIT ONCE

```bash
git commit -m "Area: what changes"
```

One fix is one commit. The title is `Area: what changes`. The body is plain sentences without any trailer.

---

## 7. RUN THEIR CHECKS

Run the checks of `docs/dev/testing.md` at `upstream/main` in the work folder. List only the commands that really ran.

---

## 8. CHECK THE BRANCH

```bash
bash sk-git--holyarrs/scripts/check-contribution.sh <dir> <issue>
```

Every `FORK <rule> <place>` line is a finding. Repair it or stop. A clean branch prints `OK: check-contribution`.

---

## 9. CHECK AND SEAL EVERY TEXT

Run `check-text.sh` on the issue text, the pull request text and any reply. Seal each text with `check-text.sh seal <file>`. The owner reads the text and gives the word before anything is posted.
