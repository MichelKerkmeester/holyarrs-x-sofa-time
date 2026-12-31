---
title: "Recipe: start work in fork mode"
description: "How work starts in fork mode: the mode, the preflight, the workspace question of sk-git and the branch sofa-time by fast-forward."
trigger_phrases:
  - "start work fork mode"
  - "fork mode first commit"
importance_tier: "normal"
contextType: "general"
version: 1.0.0.0
---

# Recipe: start work in fork mode

Pick the mode, pass the preflight and fast-forward the branch before the first commit.

---

## 1. OVERVIEW

### Purpose

This recipe gives the steps that start Git work in fork mode, so no commit is made before the mode and the settings are known.

### When to Use

- Starting a new task in fork mode on this fork
- Returning to the fork after a pause and before the first commit

---

## 2. THE START STEPS

Run from the root of the repository.

1. Pick the mode: `bash sk-git--holyarrs/scripts/mode.sh . fork`. It prints `MODE: fork`. On `ASK:` say the line and wait for the owner.
2. Run the preflight: `bash sk-git--holyarrs/scripts/preflight.sh . fork`. It prints `OK: preflight fork`. On `STOP:` say the line and wait. Only the owner adds a remote, a signing key or a setting.
3. Ask the workspace question of the general git skill `sk-git`: where the work happens, in this clone or in a worktree. `sk-git` owns worktrees and branch naming. This skill repeats none of it.
4. Work on `sofa-time` and fast-forward it to the remote state: `git fetch origin` and `git merge --ff-only origin/sofa-time`. Never merge and never rebase pushed commits by hand. A repin is the only rewrite, and it has its own recipe.
5. Make small commits as `references/recipes/commit.md` says.
